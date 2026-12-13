
const express = require("express");
const router = express.Router();

const {
  addComment,
  getComments
} = require("../controllers/commentController");

const { protect } = require("../middleware/authMiddleware");

/**
 * @swagger
 * tags:
 *   name: Comments
 *   description: Issue comments management APIs
 */

/**
 * @swagger
 * /api/comments/{issueId}:
 *   post:
 *     summary: Add a comment to an issue
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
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
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 example: I have started working on this issue.
 *               parentComment:
 *                 type: string
 *                 nullable: true
 *     responses:
 *       201:
 *         description: Comment added successfully
 *
 *   get:
 *     summary: Get comments for an issue
 *     tags: [Comments]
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
 *         description: Comments retrieved successfully
 */

router.use(protect);

router.post("/:issueId", addComment);
router.get("/:issueId", getComments);

module.exports = router;
