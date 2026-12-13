
const Issue = require("../models/Issue");
const User = require("../models/User");

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    // Developer dashboard
    if (req.user.role === "developer") {
      const developerId = req.user._id;

      const totalAssigned = await Issue.countDocuments({
        assignee: developerId
      });

      const openIssues = await Issue.countDocuments({
        assignee: developerId,
        status: "open"
      });

      const inProgressIssues = await Issue.countDocuments({
        assignee: developerId,
        status: "in_progress"
      });

      const resolvedIssues = await Issue.countDocuments({
        assignee: developerId,
        status: "resolved"
      });

      const myIssues = await Issue.find({
        assignee: developerId
      })
        .populate("project", "name projectKey")
        .sort({ updatedAt: -1 })
        .limit(5);

      return res.status(200).json({
        success: true,
        dashboard: {
          totalAssigned,
          openIssues,
          inProgressIssues,
          resolvedIssues,
          recentIssues: myIssues
        }
      });
    }

    // Admin dashboard
    const totalIssues = await Issue.countDocuments();
    const totalDevelopers = await User.countDocuments({
      role: "developer",
      isActive: true
    });

    const totalProjects = await require("../models/Project")
      .countDocuments();

    const statusStats = await Issue.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    const priorityStats = await Issue.aggregate([
      {
        $group: {
          _id: "$priority",
          count: { $sum: 1 }
        }
      }
    ]);

    const recentIssues = await Issue.find()
      .populate("project", "name projectKey")
      .populate("assignee", "name email")
      .sort({ createdAt: -1 })
      .limit(5);

    const developerPerformance = await Issue.aggregate([
      {
        $match: {
          assignee: { $ne: null }
        }
      },
      {
        $group: {
          _id: "$assignee",
          totalAssigned: { $sum: 1 },
          resolved: {
            $sum: {
              $cond: [{ $eq: ["$status", "resolved"] }, 1, 0]
            }
          },
          inProgress: {
            $sum: {
              $cond: [{ $eq: ["$status", "in_progress"] }, 1, 0]
            }
          }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "developer"
        }
      },
      {
        $unwind: "$developer"
      },
      {
        $project: {
          name: "$developer.name",
          email: "$developer.email",
          totalAssigned: 1,
          resolved: 1,
          inProgress: 1
        }
      }
    ]);

    res.status(200).json({
      success: true,
      dashboard: {
        totalIssues,
        totalDevelopers,
        totalProjects,
        statusStats,
        priorityStats,
        recentIssues,
        developerPerformance
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { getDashboardStats };
