
const express = require('express');
const router = express.Router();
const { addTransaction, updateTransaction, deleteTransaction, getTransactions, bulkDeleteTransactions } = require('../controllers/transactionController');
const auth = require('../middleware/authMiddleware');

router.get('/', auth, getTransactions);
router.post('/', auth, addTransaction);
router.put('/:id', auth, updateTransaction);
router.post('/bulk-delete', auth, bulkDeleteTransactions);
router.delete('/:id', auth, deleteTransaction);

module.exports = router;
