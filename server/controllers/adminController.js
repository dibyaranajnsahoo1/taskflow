const User     = require('../models/User');
const Task     = require('../models/Task');
const Activity = require('../models/Activity');

// ── GET /api/admin/stats ───────────────────────────────────────────────────────
const getPlatformStats = async (req, res, next) => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalUsers, totalTasks, totalAdmins,
      tasksByStatus, tasksByPriority,
      newUsersThisWeek, newTasksThisWeek,
      recentUsers
    ] = await Promise.all([
      User.countDocuments(),
      Task.countDocuments(),
      User.countDocuments({ role: 'admin' }),
      Task.aggregate([{ $group: { _id: '$status',   count: { $sum: 1 } } }]),
      Task.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
      User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      Task.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      User.find().sort({ createdAt: -1 }).limit(5)
           .select('name email role avatar createdAt isActive')
    ]);

    res.json({
      success: true,
      data: {
        totalUsers, totalTasks, totalAdmins,
        normalUsers: totalUsers - totalAdmins,
        tasksByStatus, tasksByPriority,
        newUsersThisWeek, newTasksThisWeek,
        recentUsers
      }
    });
  } catch (err) { next(err); }
};

// ── GET /api/admin/users ───────────────────────────────────────────────────────
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 15, search, role } = req.query;
    const query = {};
    if (role)   query.role = role;
    if (search) query.$or = [
      { name:  new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') }
    ];

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(query).select('-password -refreshToken')
          .sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(query)
    ]);

    // Attach task count per user
    const userIds = users.map(u => u._id);
    const taskCounts = await Task.aggregate([
      { $match: { userId: { $in: userIds } } },
      { $group: { _id: '$userId', count: { $sum: 1 } } }
    ]);
    const countMap = Object.fromEntries(taskCounts.map(t => [t._id.toString(), t.count]));

    const enriched = users.map(u => ({
      ...u.toJSON(),
      taskCount: countMap[u._id.toString()] || 0
    }));

    res.json({
      success: true,
      data: {
        users: enriched,
        pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)), limit: Number(limit) }
      }
    });
  } catch (err) { next(err); }
};

// ── GET /api/admin/users/:id ───────────────────────────────────────────────────
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password -refreshToken');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const [taskStats, recentTasks] = await Promise.all([
      Task.aggregate([
        { $match: { userId: user._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Task.find({ userId: user._id }).sort({ createdAt: -1 }).limit(5)
          .select('title status priority createdAt')
    ]);

    res.json({ success: true, data: { user, taskStats, recentTasks } });
  } catch (err) { next(err); }
};

// ── PUT /api/admin/users/:id/role ─────────────────────────────────────────────
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role))
      return res.status(400).json({ success: false, message: 'Role must be "user" or "admin"' });

    if (req.params.id === String(req.user._id))
      return res.status(400).json({ success: false, message: 'You cannot change your own role' });

    const user = await User.findByIdAndUpdate(
      req.params.id, { role }, { new: true }
    ).select('-password -refreshToken');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    await Activity.create({
      userId: req.user._id, action: 'updated', entityType: 'user',
      entityId: user._id,
      description: `Admin changed ${user.name}'s role to "${role}"`
    });

    res.json({ success: true, message: `${user.name} is now ${role}`, data: { user } });
  } catch (err) { next(err); }
};

// ── PATCH /api/admin/users/:id/status ─────────────────────────────────────────
const toggleUserActive = async (req, res, next) => {
  try {
    if (req.params.id === String(req.user._id))
      return res.status(400).json({ success: false, message: 'Cannot deactivate yourself' });

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: `${user.name} is now ${user.isActive ? 'active' : 'deactivated'}`,
      data: { isActive: user.isActive }
    });
  } catch (err) { next(err); }
};

// ── DELETE /api/admin/users/:id ───────────────────────────────────────────────
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === String(req.user._id))
      return res.status(400).json({ success: false, message: 'You cannot delete yourself' });

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Cascade delete all related data
    await Promise.all([
      Task.deleteMany({ userId: req.params.id }),
      Activity.deleteMany({ userId: req.params.id })
    ]);

    res.json({ success: true, message: `${user.name} and all their data deleted` });
  } catch (err) { next(err); }
};

// ── GET /api/admin/tasks ──────────────────────────────────────────────────────
const getAllTasks = async (req, res, next) => {
  try {
    const { page = 1, limit = 15, status, priority } = req.query;
    const query = {};
    if (status)   query.status   = status;
    if (priority) query.priority = priority;

    const skip = (Number(page) - 1) * Number(limit);
    const [tasks, total] = await Promise.all([
      Task.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit))
          .populate('userId', 'name email avatar'),
      Task.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        tasks,
        pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }
      }
    });
  } catch (err) { next(err); }
};

module.exports = {
  getPlatformStats, getAllUsers, getUserById,
  updateUserRole, toggleUserActive, deleteUser, getAllTasks
};
