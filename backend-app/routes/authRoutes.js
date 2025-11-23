
const express = require('express');
const router = express.Router();
const { login, refresh, verify } = require('../controllers/authController');
const auth = require('../middleware/authMiddleware');

router.post('/login', login);
router.post('/refresh', refresh);
router.post('/verify', auth, verify);

module.exports = router;
