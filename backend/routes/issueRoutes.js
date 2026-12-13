
const express = require("express");
const router = express.Router();

const {
  createIssue,
  getAllIssues,
  getMyIssues,
  getIssueById,
  assignIssue,
  updateIssueStatus,
  updateIssuePriority
} = require("../controllers/issueController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

/**
 * @swagger
 * tags:
 *   name: Issues
 *   description: Issue management APIs
 */

/**
 * @swagger
 * /api/issues:
 *   post:
 *     summary: Create a new issue
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - project
 *               - issueType
 *               - priority
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               project:
 *                 type: string
 *               assignee:
 *                 type: string
 *               issueType:
 *                 type: string
 *                 enum: [bug, feature, task]
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high, critical]
 *               severity:
 *                 type: string
 *                 enum: [minor, major, critical, blocker]
 *               environment:
 *                 type: string
 *               stepsToReproduce:
 *                 type: string
 *               expectedResult:
 *                 type: string
 *               actualResult:
 *                 type: string
 *     responses:
 *       201:
 *         description: Issue created successfully
 *
 *   get:
 *     summary: Get all issues
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Issues retrieved successfully
 *
 * /api/issues/my-issues:
 *   get:
 *     summary: Get issues assigned to the logged-in developer
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Assigned issues retrieved successfully
 *
 * /api/issues/{id}:
 *   get:
 *     summary: Get issue by ID
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Issue retrieved successfully
 *       404:
 *         description: Issue not found
 *
 * /api/issues/{id}/assign:
 *   patch:
 *     summary: Assign issue to a developer
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - assignee
 *             properties:
 *               assignee:
 *                 type: string
 *     responses:
 *       200:
 *         description: Issue assigned successfully
 *
 * /api/issues/{id}/status:
 *   patch:
 *     summary: Update issue status
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [open, in_progress, in_review, resolved, reopened, closed, rejected]
 *     responses:
 *       200:
 *         description: Issue status updated successfully
 *
 * /api/issues/{id}/priority:
 *   patch:
 *     summary: Update issue priority
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high, critical]
 *     responses:
 *       200:
 *         description: Issue priority updated successfully
 */

// Verify authentication
router.use(protect);
console.log({
  protect: typeof protect,
  authorize: typeof authorize,
  createIssue: typeof createIssue
});
// Admin routes
router.post("/", authorize("admin"), createIssue);
router.get("/", authorize("admin"), getAllIssues);
router.patch("/:id/assign", authorize("admin"), assignIssue);

// Developer route
router.get("/my-issues", authorize("developer"), getMyIssues);

// Admin and Developer routes
router.get("/:id", authorize("admin", "developer"), getIssueById);
router.patch("/:id/status", authorize("admin", "developer"), updateIssueStatus);
router.patch("/:id/priority", authorize("admin", "developer"), updateIssuePriority);

module.exports = router;
