const express = require('express');
const router = express.Router();
const { updateCompany } = require('../controllers/companyController');
const auth = require('../middleware/authMiddleware');

router.put('/', auth, updateCompany);

module.exports = router;
