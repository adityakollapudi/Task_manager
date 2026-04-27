const express = require('express');
const { getUserNotifications, markAsRead } = require('../controllers/notificationController');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, getUserNotifications);
router.put('/:id/read', auth, markAsRead);

module.exports = router;