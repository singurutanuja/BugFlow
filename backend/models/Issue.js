
const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema(
  {
    issueKey: {
      type: String,
      unique: true,
      index: true
    },

    title: {
      type: String,
      required: [true, "Issue title is required"],
      trim: true,
      minlength: 5,
      maxlength: 150
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true
    },

    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    assignee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    issueType: {
      type: String,
      enum: ["bug", "feature", "task"],
      default: "bug"
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium"
    },

    severity: {
      type: String,
      enum: ["minor", "major", "critical", "blocker"],
      default: "minor"
    },

    status: {
      type: String,
      enum: [
        "open",
        "in_progress",
        "in_review",
        "resolved",
        "reopened",
        "closed",
        "rejected"
      ],
      default: "open"
    },

    environment: {
      type: String,
      trim: true
    },

    stepsToReproduce: {
      type: String,
      trim: true
    },

    expectedResult: {
      type: String,
      trim: true
    },

    actualResult: {
      type: String,
      trim: true
    },

    dueDate: {
      type: Date,
      default: null
    },

    attachments: [
      {
        type: String
      }
    ],

    resolvedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

issueSchema.index({ project: 1, status: 1 });
issueSchema.index({ assignee: 1, status: 1 });
issueSchema.index({ priority: 1 });

module.exports = mongoose.model("Issue", issueSchema);
