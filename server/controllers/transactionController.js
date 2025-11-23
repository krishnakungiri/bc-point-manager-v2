
const { Transaction } = require('../models');

const addTransaction = async (req, res) => {
  try {
    const tx = new Transaction({ ...req.body, companyId: req.user.companyId });
    await tx.save();
    res.json(tx);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateTransaction = async (req, res) => {
  try {
    const updatedTx = await Transaction.findOneAndUpdate(
      { _id: req.params.id, companyId: req.user.companyId },
      req.body,
      { new: true }
    );
    if (!updatedTx) return res.status(404).json({ message: 'Transaction not found' });
    res.json(updatedTx);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteTransaction = async (req, res) => {
  try {
    await Transaction.deleteOne({ _id: req.params.id, companyId: req.user.companyId });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getTransactions = async (req, res) => {
    try {
        const { page = 1, limit = 10, category, search } = req.query;
        const query = { companyId: req.user.companyId };
        
        if (category) query.category = category;
        if (search) {
             query.$or = [
                 { customerName: { $regex: search, $options: 'i' } },
                 { description: { $regex: search, $options: 'i' } }
             ];
        }

        const count = await Transaction.countDocuments(query);
        const transactions = await Transaction.find(query)
            .sort({ date: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        res.json({
            transactions,
            totalPages: Math.ceil(count / limit),
            currentPage: Number(page),
            totalTransactions: count
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const bulkDeleteTransactions = async (req, res) => {
    try {
        const { ids } = req.body;
        if (!ids || !Array.isArray(ids)) {
            return res.status(400).json({ message: 'Invalid IDs' });
        }
        await Transaction.deleteMany({ 
            _id: { $in: ids }, 
            companyId: req.user.companyId 
        });
        res.json({ message: 'Deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { addTransaction, updateTransaction, deleteTransaction, getTransactions, bulkDeleteTransactions };
