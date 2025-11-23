
const express = require('express');
const router = express.Router();
const { addCustomer, deleteCustomer } = require('../controllers/customerController');
const auth = require('../middleware/authMiddleware');

router.post('/', auth, addCustomer);
router.delete('/:id', auth, deleteCustomer);

module.exports = router;