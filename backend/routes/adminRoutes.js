
const express = require("express");
const router = express.Router();

const {
  createDeveloper,
  getDevelopers,
  getDeveloperById,
  updateDeveloper,
  toggleDeveloperStatus,
  deleteDeveloper
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

/**
 * @swagger
 * tags:
 *   name: Admin - Developers
 *   description: Admin developer management
 */

/**
 * @swagger
 * /api/admin/developers:
 *   post:
 *     summary: Create a developer
 *     tags: [Admin - Developers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Developer
 *               email:
 *                 type: string
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 example: Developer@123
 *     responses:
 *       201:
 *         description: Developer created
 */
router.post("/developers", protect, authorize("admin"), createDeveloper);

/**
 * @swagger
 * /api/admin/developers:
 *   get:
 *     summary: Get all developers
 *     tags: [Admin - Developers]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Developers retrieved successfully
 */
router.get("/developers", protect, authorize("admin"), getDevelopers);

/**
 * @swagger
 * /api/admin/developers/{id}:
 *   get:
 *     summary: Get developer by ID
 *     tags: [Admin - Developers]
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
 *         description: Developer retrieved successfully
 */
router.get("/developers/:id", protect, authorize("admin"), getDeveloperById);

/**
 * @swagger
 * /api/admin/developers/{id}:
 *   put:
 *     summary: Update developer details
 *     tags: [Admin - Developers]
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
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Developer updated successfully
 */
router.put("/developers/:id", protect, authorize("admin"), updateDeveloper);

/**
 * @swagger
 * /api/admin/developers/{id}/status:
 *   patch:
 *     summary: Activate or deactivate developer
 *     tags: [Admin - Developers]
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
 *         description: Developer status updated
 */
router.patch(
  "/developers/:id/status",
  protect,
  authorize("admin"),
  toggleDeveloperStatus
);

/**
 * @swagger
 * /api/admin/developers/{id}:
 *   delete:
 *     summary: Delete developer
 *     tags: [Admin - Developers]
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
 *         description: Developer deleted successfully
 */
router.delete("/developers/:id", protect, authorize("admin"), deleteDeveloper);

module.exports = router;
