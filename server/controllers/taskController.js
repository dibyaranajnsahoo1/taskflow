const Task = require('../models/Task');
const Activity = require('../models/Activity');
const { validationResult } = require('express-validator');

// @desc    Get all tasks for current user
// @route   GET /api/tasks
const getTasks = async (req, res, next) => {
  try {
    const {
      status, priority, search, tags,
      sortBy = 'createdAt', sortOrder = 'desc',
      page = 1, limit = 10,
      startDate, endDate
    } = req.query;

    const query = { userId: req.user._id };

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (tags) query.tags = { $in: tags.split(',') };
    if (startDate || endDate) {
      query.dueDate = {};
      if (startDate) query.dueDate.$gte = new Date(startDate);
      if (endDate) query.dueDate.$lte = new Date(endDate);
    }
    if (search) {
      query.$text = { $search: search };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const sortOptions = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [tasks, total] = await Promise.all([
      Task.find(query).sort(sortOptions).skip(skip).limit(Number(limit)),
      Task.countDocuments(query)
    ]);

    // Stats
    const [stats] = await Task.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] } }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        tasks,
        pagination: {
          total,
          page: Number(page),
          pages: Math.ceil(total / Number(limit)),
          limit: Number(limit)
        },
        stats: stats || { total: 0, completed: 0, pending: 0, inProgress: 0 }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, data: { task } });
  } catch (error) {
    next(error);
  }
};

// @desc    Create task
// @route   POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { title, description, status, priority, dueDate, tags } = req.body;

    const task = await Task.create({
      title, description, status, priority, dueDate,
      tags: tags || [],
      userId: req.user._id
    });

    await Activity.create({
      userId: req.user._id,
      action: 'created',
      entityType: 'task',
      entityId: task._id,
      description: `Created task: "${task.title}"`
    });

    res.status(201).json({ success: true, message: 'Task created', data: { task } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const oldStatus = task.status;
    const { title, description, status, priority, dueDate, tags, order } = req.body;

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (tags !== undefined) task.tags = tags;
    if (order !== undefined) task.order = order;

    await task.save();

    const action = status && status !== oldStatus ? 'status_changed' : 'updated';
    await Activity.create({
      userId: req.user._id,
      action,
      entityType: 'task',
      entityId: task._id,
      description: action === 'status_changed'
        ? `Changed "${task.title}" status from ${oldStatus} to ${status}`
        : `Updated task: "${task.title}"`,
      metadata: { oldStatus, newStatus: status }
    });

    res.json({ success: true, message: 'Task updated', data: { task } });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    await Activity.create({
      userId: req.user._id,
      action: 'deleted',
      entityType: 'task',
      entityId: task._id,
      description: `Deleted task: "${task.title}"`
    });

    res.json({ success: true, message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task status
// @route   PATCH /api/tasks/:id/status
const updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['pending', 'in-progress', 'completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const oldStatus = task.status;
    task.status = status;
    await task.save();

    await Activity.create({
      userId: req.user._id,
      action: 'status_changed',
      entityType: 'task',
      entityId: task._id,
      description: `Changed "${task.title}" from ${oldStatus} to ${status}`,
      metadata: { oldStatus, newStatus: status }
    });

    res.json({ success: true, message: 'Status updated', data: { task } });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk operations
// @route   POST /api/tasks/bulk
const bulkOperation = async (req, res, next) => {
  try {
    const { action, taskIds, status } = req.body;
    if (!taskIds?.length) {
      return res.status(400).json({ success: false, message: 'No task IDs provided' });
    }

    const filter = { _id: { $in: taskIds }, userId: req.user._id };

    if (action === 'delete') {
      await Task.deleteMany(filter);
      res.json({ success: true, message: `${taskIds.length} task(s) deleted` });
    } else if (action === 'status' && status) {
      await Task.updateMany(filter, { status, ...(status === 'completed' ? { completedAt: new Date() } : {}) });
      res.json({ success: true, message: `${taskIds.length} task(s) updated to ${status}` });
    } else {
      res.status(400).json({ success: false, message: 'Invalid bulk action' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get task analytics
// @route   GET /api/tasks/analytics
const getAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [statusStats, priorityStats, weeklyData, recentActivity] = await Promise.all([
      Task.aggregate([
        { $match: { userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Task.aggregate([
        { $match: { userId } },
        { $group: { _id: '$priority', count: { $sum: 1 } } }
      ]),
      Task.aggregate([
        { $match: { userId, createdAt: { $gte: sevenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            created: { $sum: 1 },
            completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      Task.find({ userId }).sort({ updatedAt: -1 }).limit(5).select('title status priority updatedAt')
    ]);

    res.json({
      success: true,
      data: { statusStats, priorityStats, weeklyData, recentActivity }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks, getTask, createTask, updateTask,
  deleteTask, updateTaskStatus, bulkOperation, getAnalytics
};
