
const Comment = require("../models/Comment");
const Issue = require("../models/Issue");
const ActivityLog = require("../models/ActivityLog");
const { createNotification } = require("../utils/notificationService");

// Check whether user can access an issue
const canAccessIssue = (issue, user) => {
  if (user.role === "admin") return true;

  return (
    user.role === "developer" &&
    issue.assignee?.toString() === user._id.toString()
  );
};

// Add comment
const addComment = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty."
      });
    }

    const issue = await Issue.findById(req.params.issueId);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found."
      });
    }

    if (!canAccessIssue(issue, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You cannot comment on this issue."
      });
    }

    const comment = await Comment.create({
      issue: issue._id,
      author: req.user._id,
      content: content.trim()
    });

    await ActivityLog.create({
      issue: issue._id,
      performedBy: req.user._id,
      action: "commented",
      description: "Added a comment."
    });

    // Notify the other party
    const recipient =
      req.user._id.toString() === issue.reporter.toString()
        ? issue.assignee
        : issue.reporter;

    if (
      recipient &&
      recipient.toString() !== req.user._id.toString()
    ) {
      await createNotification({
        recipient,
        sender: req.user._id,
        issue: issue._id,
        type: "new_comment",
        message: `New comment added to issue ${issue.issueKey}.`
      });
    }

    res.status(201).json({
      success: true,
      message: "Comment added successfully.",
      comment
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get issue comments
const getComments = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.issueId);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found."
      });
    }

    if (!canAccessIssue(issue, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You cannot view these comments."
      });
    }

    const comments = await Comment.find({
      issue: issue._id
    })
      .populate("author", "name email role")
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: comments.length,
      comments
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  addComment,
  getComments
};
