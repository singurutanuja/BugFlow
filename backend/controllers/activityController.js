
const ActivityLog = require("../models/ActivityLog");
const Issue = require("../models/Issue");

// Get issue activity history
const getIssueActivity = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.issueId);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found."
      });
    }

    // Developers can only view activity for assigned issues
    if (
      req.user.role === "developer" &&
      issue.assignee?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot view this issue's activity."
      });
    }

    const activities = await ActivityLog.find({
      issue: issue._id
    })
      .populate("performedBy", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: activities.length,
      activities
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { getIssueActivity };
