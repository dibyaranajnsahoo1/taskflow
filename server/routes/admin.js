const express = require('express');
const router  = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getPlatformStats, getAllUsers, getUserById,
  updateUserRole, toggleUserActive, deleteUser, getAllTasks
} = require('../controllers/adminController');

router.use(protect, adminOnly);

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin-only endpoints (role = admin required)
 *
 * /api/admin/stats:
 *   get:
 *     summary: Platform-wide statistics
 *     tags: [Admin]
 *     responses:
 *       200: { description: Stats object }
 *       403: { description: Admin access required }
 *
 * /api/admin/users:
 *   get:
 *     summary: Get all users with task count
 *     tags: [Admin]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: role
 *         schema: { type: string, enum: [user, admin] }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *
 * /api/admin/tasks:
 *   get:
 *     summary: Get all tasks across all users
 *     tags: [Admin]
 */

router.get('/stats',              getPlatformStats);
router.get('/users',              getAllUsers);
router.get('/users/:id',          getUserById);
router.put('/users/:id/role',     updateUserRole);
router.patch('/users/:id/status', toggleUserActive);
router.delete('/users/:id',       deleteUser);
router.get('/tasks',              getAllTasks);

module.exports = router;
