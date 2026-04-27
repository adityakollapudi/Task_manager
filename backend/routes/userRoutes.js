const express = require('express');
const { getUsers, createUser, deleteUser } = require('../controllers/userController');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, getUsers);
router.post('/', auth, createUser);
router.delete('/:id', auth, deleteUser);

module.exports = router;