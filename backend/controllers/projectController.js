
const Project = require("../models/Project");
const User = require("../models/User");
const Issue = require("../models/Issue");

// Create project
const createProject = async (req, res) => {
  try {
    const { name, description, projectKey, members, endDate } = req.body;

    if (!name || !projectKey) {
      return res.status(400).json({
        success: false,
        message: "Project name and project key are required."
      });
    }

    const existingProject = await Project.findOne({
      projectKey: projectKey.toUpperCase()
    });

    if (existingProject) {
      return res.status(409).json({
        success: false,
        message: "Project key already exists."
      });
    }

    const developerIds = members || [];

    if (!Array.isArray(developerIds)) {
      return res.status(400).json({
        success: false,
        message: "Members must be an array."
      });
    }

    if (new Set(developerIds.map(String)).size !== developerIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate developer IDs are not allowed."
      });
    }

    if (developerIds.length > 0) {
      const validDevelopers = await User.find({
        _id: { $in: developerIds },
        role: "developer",
        isActive: true
      });

      if (validDevelopers.length !== developerIds.length) {
        return res.status(400).json({
          success: false,
          message: "One or more developer IDs are invalid."
        });
      }
    }

    const project = await Project.create({
      name,
      description,
      projectKey: projectKey.toUpperCase(),
      owner: req.user._id,
      members: developerIds,
      endDate: endDate || null
    });

    res.status(201).json({
      success: true,
      message: "Project created successfully.",
      project
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all projects
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("owner", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      projects
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get project by ID
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("owner", "name email")
      .populate("members", "name email");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found."
      });
    }

    res.status(200).json({
      success: true,
      project
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update project

const updateProject = async (req, res) => {
  try {
    const {
      name,
      description,
      projectKey,
      status,
      endDate,
      members
    } = req.body;

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found."
      });
    }

    if (projectKey) {
      const existing = await Project.findOne({
        projectKey: projectKey.toUpperCase(),
        _id: { $ne: project._id }
      });

      if (existing) {
        return res.status(409).json({
          success: false,
          message: "Project key already exists."
        });
      }

      project.projectKey = projectKey.toUpperCase();
    }

    if (members !== undefined) {
      if (!Array.isArray(members)) {
        return res.status(400).json({
          success: false,
          message: "Members must be an array."
        });
      }

      if (new Set(members.map(String)).size !== members.length) {
        return res.status(400).json({
          success: false,
          message: "Duplicate developer IDs are not allowed."
        });
      }

      const validDevelopers = await User.find({
        _id: { $in: members },
        role: "developer",
        isActive: true
      });

      if (validDevelopers.length !== members.length) {
        return res.status(400).json({
          success: false,
          message: "One or more developer IDs are invalid or inactive."
        });
      }

      project.members = members;
    }

    if (name !== undefined) project.name = name;
    if (description !== undefined) project.description = description;
    if (status !== undefined) project.status = status;
    if (endDate !== undefined) project.endDate = endDate || null;

    await project.save();

    res.status(200).json({
      success: true,
      message: "Project updated successfully.",
      project
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Delete project
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found."
      });
    }

    const hasIssues = await Issue.exists({
      project: project._id
    });

    if (hasIssues) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete a project that has issues."
      });
    }

    await project.deleteOne();

    res.status(200).json({
      success: true,
      message: "Project deleted successfully."
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Export all controllers at the bottom
module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject
};
