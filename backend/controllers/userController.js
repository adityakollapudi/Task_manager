const User = require('../models/User');
const Notification = require('../models/Notification');
const { getIO } = require('../config/socket');

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await User.create({ name, email, password, role });
    const notif = await Notification.create({
      userId: user.id,
      message: `Welcome! Your role is ${role}.`,
    });
    getIO().to(user.id).emit('new_notification', notif);
    res.status(201).json({ ...user.toObject(), password: undefined });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user.role === 'super_admin') return res.status(403).json({ message: 'Cannot delete super admin' });
    await user.deleteOne();
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};