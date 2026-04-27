const express = require('express');
const { getTaskCompletionReport } = require('../controllers/reportController');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/completion', auth, getTaskCompletionReport);

module.exports = router;