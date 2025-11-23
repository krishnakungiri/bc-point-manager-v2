const express = require('express');
const router = express.Router();
const { registerUser, updateProfile } = require('../controllers/userController');
const auth = require('../middleware/authMiddleware');

router.post('/', auth, registerUser);
router.put('/profile', auth, updateProfile);

module.exports = router;
