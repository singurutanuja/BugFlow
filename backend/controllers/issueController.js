const Issue = require("../models/Issue");
const Project = require("../models/Project");
const User = require("../models/User");
const crypto = require("crypto");
const { createNotification } = require("../utils/notificationService");
const ActivityLog = require("../models/ActivityLog");

// Admin: Create a new issue
const createIssue = async (req, res) => {
  try {
    const {
      title,
      description,
      project,
      assignee,
      issueType,
      priority,
      severity,
      environment,
      stepsToReproduce,
      expectedResult,
      actualResult,
      dueDate
    } = req.body;

    if (!title || !description || !project) {
      return res.status(400).json({
        success: false,
        message: "Title, description and project are required"
      });
    }

    const projectExists = await Project.findOne({
      _id: project,
      status: "active"
    });

    if (!projectExists) {
      return res.status(404).json({
        success: false,
        message: "Active project not found"
      });
    }

    let assignedDeveloper = null;

    if (assignee) {
      assignedDeveloper = await User.findOne({
        _id: assignee,
        role: "developer",
        isActive: true
      });

      if (
        !assignedDeveloper ||
        !projectExists.members.some(
          member => member.toString() === assignee
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid developer or developer is not a project member"
        });
      }
    }

    const issueKey = `BUG-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    const issue = await Issue.create({
      issueKey,
      title,
      description,
      project,
      reporter: req.user._id,
      assignee: assignedDeveloper?._id || null,
      issueType,
      priority,
      severity,
      environment,
      stepsToReproduce,
      expectedResult,
      actualResult,
      dueDate
    });

    await ActivityLog.create({
      issue: issue._id,
      performedBy: req.user._id,
      action: "created",
      description: `Created issue ${issue.issueKey}`
    });

    if (assignedDeveloper) {
      await createNotification({
        recipient: assignedDeveloper._id,
        sender: req.user._id,
        issue: issue._id,
        type: "issue_assigned",
        message: `You have been assigned ${issue.issueKey}`
      });
    }

    res.status(201).json({
      success: true,
      message: "Issue created successfully",
      issue
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Admin: Get all issues with search, filters and pagination
const getAllIssues = async (req, res) => {
  try {
    const {
      search,
      status,
      priority,
      issueType,
      project,
      assignee,
      sortBy = "createdAt",
      order = "desc",
      page = 1,
      limit = 10
    } = req.query;

    const allowedSortFields = [
      "createdAt",
      "updatedAt",
      "priority",
      "dueDate",
      "title"
    ];

    const sortField = allowedSortFields.includes(sortBy)
      ? sortBy
      : "createdAt";

    const sortOrder = order === "asc" ? 1 : -1;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {};

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (issueType) filter.issueType = issueType;
    if (project) filter.project = project;
    if (assignee) filter.assignee = assignee;

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { issueKey: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } }
      ];
    }

    const totalIssues = await Issue.countDocuments(filter);

    const issues = await Issue.find(filter)
      .populate("project", "name projectKey")
      .populate("reporter", "name email")
      .populate("assignee", "name email")
      .sort({ [sortField]: sortOrder })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize);

    res.status(200).json({
      success: true,
      pagination: {
        totalIssues,
        currentPage,
        totalPages: Math.ceil(totalIssues / pageSize),
        pageSize
      },
      issues
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Developer: Get assigned issues with search and filters
const getMyIssues = async (req, res) => {
  try {
    const {
      search,
      status,
      priority,
      issueType,
      sortBy = "createdAt",
      order = "desc",
      page = 1,
      limit = 10
    } = req.query;

    const allowedSortFields = [
      "createdAt",
      "updatedAt",
      "priority",
      "dueDate",
      "title"
    ];

    const sortField = allowedSortFields.includes(sortBy)
      ? sortBy
      : "createdAt";

    const sortOrder = order === "asc" ? 1 : -1;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {
      assignee: req.user._id
    };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (issueType) filter.issueType = issueType;

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { issueKey: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } }
      ];
    }

    const totalIssues = await Issue.countDocuments(filter);

    const issues = await Issue.find(filter)
      .populate("project", "name projectKey")
      .populate("reporter", "name")
      .sort({ [sortField]: sortOrder })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize);

    res.status(200).json({
      success: true,
      pagination: {
        totalIssues,
        currentPage,
        totalPages: Math.ceil(totalIssues / pageSize),
        pageSize
      },
      issues
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
// Admin and assigned Developer: Get issue details
const getIssueById = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate("project", "name projectKey")
      .populate("reporter", "name email")
      .populate("assignee", "name email");

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found"
      });
    }

    if (
      req.user.role === "developer" &&
      (!issue.assignee ||
        issue.assignee._id.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this issue"
      });
    }

    res.status(200).json({
      success: true,
      issue
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Admin: Assign issue to a developer
const assignIssue = async (req, res) => {
  try {
    const { assignee } = req.body;

    if (!assignee) {
      return res.status(400).json({
        success: false,
        message: "Developer ID is required"
      });
    }

    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found"
      });
    }

    const developer = await User.findOne({
      _id: assignee,
      role: "developer",
      isActive: true
    });

    if (!developer) {
      return res.status(404).json({
        success: false,
        message: "Active developer not found"
      });
    }

    const project = await Project.findById(issue.project);

    if (
      !project ||
      !project.members.some(
        member => member.toString() === assignee
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Developer is not a member of this project"
      });
    }

    const previousAssignee = issue.assignee;

    issue.assignee = developer._id;
    await issue.save();

    if (previousAssignee?.toString() !== developer._id.toString()) {
      await ActivityLog.create({
        issue: issue._id,
        performedBy: req.user._id,
        action: "assigned",
        field: "assignee",
        oldValue: previousAssignee?.toString() || "Unassigned",
        newValue: developer.name,
        description: `Assigned ${issue.issueKey} to ${developer.name}`
      });

      await createNotification({
        recipient: developer._id,
        sender: req.user._id,
        issue: issue._id,
        type: "issue_assigned",
        message: `You have been assigned ${issue.issueKey}`
      });
    }

    res.status(200).json({
      success: true,
      message: "Issue assigned successfully",
      issue
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Admin and assigned Developer: Update issue status
const updateIssueStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "open",
      "in_progress",
      "in_review",
      "resolved",
      "reopened",
      "closed",
      "rejected"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue status"
      });
    }

    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found"
      });
    }

    if (
      req.user.role === "developer" &&
      issue.assignee?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only update your assigned issues"
      });
    }

    const oldStatus = issue.status;
    issue.status = status;

    if (status === "resolved") {
      issue.resolvedAt = new Date();
    } else if (oldStatus === "resolved") {
      issue.resolvedAt = null;
    }

    await issue.save();

    if (oldStatus !== status) {
      await ActivityLog.create({
        issue: issue._id,
        performedBy: req.user._id,
        action: "status_changed",
        field: "status",
        oldValue: oldStatus,
        newValue: status,
        description: `Changed status from ${oldStatus} to ${status}`
      });
    }

    const recipient =
      req.user.role === "admin" ? issue.assignee : issue.reporter;

    if (oldStatus !== status && recipient) {
      await createNotification({
        recipient,
        sender: req.user._id,
        issue: issue._id,
        type: status === "resolved" ? "issue_resolved" : "status_changed",
        message: `${issue.issueKey} status changed from ${oldStatus} to ${status}`
      });
    }

    res.status(200).json({
      success: true,
      message: "Issue status updated successfully",
      issue
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Admin and assigned Developer: Update issue priority
const updateIssuePriority = async (req, res) => {
  try {
    const { priority } = req.body;

    const allowedPriorities = [
      "low",
      "medium",
      "high",
      "critical"
    ];

    if (!allowedPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue priority"
      });
    }

    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found"
      });
    }

    if (
      req.user.role === "developer" &&
      issue.assignee?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only update your assigned issues"
      });
    }

    const oldPriority = issue.priority;
    issue.priority = priority;

    await issue.save();

    if (oldPriority !== priority) {
      await ActivityLog.create({
        issue: issue._id,
        performedBy: req.user._id,
        action: "priority_changed",
        field: "priority",
        oldValue: oldPriority,
        newValue: priority,
        description: `Changed priority from ${oldPriority} to ${priority}`
      });
    }

    const recipient =
      req.user.role === "admin" ? issue.assignee : issue.reporter;

    if (oldPriority !== priority && recipient) {
      await createNotification({
        recipient,
        sender: req.user._id,
        issue: issue._id,
        type: "issue_updated",
        message: `${issue.issueKey} priority changed from ${oldPriority} to ${priority}`
      });
    }

    res.status(200).json({
      success: true,
      message: "Issue priority updated successfully",
      issue
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Export all controller functions
module.exports = {
  createIssue,
  getAllIssues,
  getMyIssues,
  getIssueById,
  assignIssue,
  updateIssueStatus,
  updateIssuePriority
};