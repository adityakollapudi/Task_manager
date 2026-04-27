const Task = require('../models/Task');
const User = require('../models/User');

exports.getTaskCompletionReport = async (req, res) => {
  try {
    const totalTasks = await Task.countDocuments();
    const completedTasks = await Task.countDocuments({ status: 'completed' });
    const pendingTasks = totalTasks - completedTasks;
    const completionRate = totalTasks === 0 ? 0 : (completedTasks / totalTasks) * 100;

    // Tasks by priority
    const priorityStats = await Task.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 }, completed: { $sum: { $cond: ['$status', 1, 0] } } } }
    ]);

    // User activity
    const userActivity = await Task.aggregate([
      { $group: { _id: '$assignedTo', total: { $sum: 1 }, completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { name: '$user.name', email: '$user.email', total: 1, completed: 1, rate: { $multiply: [{ $divide: ['$completed', '$total'] }, 100] } } }
    ]);

    res.json({
      totalTasks,
      completedTasks,
      pendingTasks,
      completionRate: completionRate.toFixed(2),
      priorityStats,
      userActivity,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};