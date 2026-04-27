const Task = require('../models/Task');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { getIO } = require('../config/socket');
const { sendEmail } = require('../services/emailService');

// Create task with notifications & email
exports.createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, assignedToName, priority, deadline } = req.body;
    const task = await Task.create({
      title,
      description,
      assignedTo,
      assignedToName,
      createdBy: req.user.id,
      createdByName: req.user.name,
      priority,
      deadline,
    });

    // Populate assignedTo and createdBy for response
    const populatedTask = await Task.findById(task.id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name');

    // Notify assigned user
    if (assignedTo) {
      const notification = await Notification.create({
        userId: assignedTo,
        message: `New task assigned: ${title}`,
        taskId: task.id,
      });
      getIO().to(assignedTo).emit('new_notification', notification);
      
      // Send email if assigned user exists and has email
      if (populatedTask.assignedTo && populatedTask.assignedTo.email) {
        await sendEmail(
          populatedTask.assignedTo.email,
          'New Task Assigned',
          `You have been assigned a new task: ${title}\nPriority: ${priority}\nDeadline: ${deadline || 'Not set'}\n\nDescription: ${description}`
        );
      }
    }

    // Notify super admins
    const superAdmins = await User.find({ role: 'super_admin' });
    for (let admin of superAdmins) {
      const notif = await Notification.create({
        userId: admin.id,
        message: `New task created: ${title} by ${req.user.name}`,
        taskId: task.id,
      });
      getIO().to(admin.id).emit('new_notification', notif);
    }

    res.status(201).json(populatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get tasks with filters
exports.getTasks = async (req, res) => {
  try {
    const { status, priority, assignedTo, search } = req.query;
    let filter = {};

    if (req.user.role === 'employee') {
      filter.assignedTo = req.user.id;
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update task (with real-time + email on completion)
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const oldStatus = task.status;
    Object.assign(task, req.body);
    if (req.body.status === 'completed' && oldStatus !== 'completed') {
      task.completedAt = new Date();
    }
    await task.save();

    // Populate for response
    const updatedTask = await Task.findById(task.id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name');

    // Notify creator if completed
    if (req.body.status === 'completed' && oldStatus !== 'completed') {
      const creatorNotif = await Notification.create({
        userId: task.createdBy,
        message: `Task "${task.title}" was completed by ${updatedTask.assignedToName || 'assigned user'}`,
        taskId: task.id,
      });
      getIO().to(task.createdBy).emit('new_notification', creatorNotif);

      // Email to creator
      const creator = await User.findById(task.createdBy);
      if (creator?.email) {
        await sendEmail(
          creator.email,
          'Task Completed',
          `Task "${task.title}" has been marked as completed.`
        );
      }
    }

    // Notify new assignee if reassigned
    if (req.body.assignedTo && req.body.assignedTo.toString() !== task.assignedTo?.toString()) {
      const notif = await Notification.create({
        userId: req.body.assignedTo,
        message: `Task reassigned: ${task.title}`,
        taskId: task.id,
      });
      getIO().to(req.body.assignedTo).emit('new_notification', notif);
    }

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};