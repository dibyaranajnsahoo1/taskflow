const express = require('express');
const router = express.Router();
const {
  getTasks, getTask, createTask, updateTask,
  deleteTask, updateTaskStatus, bulkOperation, getAnalytics
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const { createTaskValidator, updateTaskValidator } = require('../validators/taskValidator');

router.use(protect);

/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: Get all tasks with filters, sorting, pagination
 *     tags: [Tasks]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [pending, in-progress, completed] }
 *       - in: query
 *         name: priority
 *         schema: { type: string, enum: [low, medium, high] }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, default: createdAt }
 *       - in: query
 *         name: sortOrder
 *         schema: { type: string, enum: [asc, desc], default: desc }
 *     responses:
 *       200:
 *         description: List of tasks with pagination
 */
router.get('/', getTasks);
router.get('/analytics', getAnalytics);
router.get('/:id', getTask);
router.post('/', createTaskValidator, createTask);
router.post('/bulk', bulkOperation);
router.put('/:id', updateTaskValidator, updateTask);
router.patch('/:id/status', updateTaskStatus);
router.delete('/:id', deleteTask);

module.exports = router;
