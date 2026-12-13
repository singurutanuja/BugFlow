
const express = require("express");
const router = express.Router();

const { getIssueActivity } = require("../controllers/activityController");
const { protect } = require("../middleware/authMiddleware");

/**
 * @swagger
 * tags:
 *   name: Activity
 *   description: Issue activity history APIs
 */

/**
 * @swagger
 * /api/activity/{issueId}:
 *   get:
 *     summary: Get activity history for an issue
 *     tags: [Activity]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Activity history retrieved successfully
 *       404:
 *         description: Issue not found
 */

router.use(protect);

router.get("/:issueId", getIssueActivity);

module.exports = router;
