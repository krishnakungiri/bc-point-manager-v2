
const { Transaction, Customer, User, Company } = require('../models');

const getDashboardData = async (req, res) => {
  try {
    const companyId = req.user.companyId;
    
    const [transactions, customers, users, company] = await Promise.all([
      Transaction.find({ companyId }).sort({ date: -1 }),
      Customer.find({ companyId }).sort({ createdAt: -1 }),
      User.find({ companyId }).select('-passwordHash'),
      Company.findById(companyId)
    ]);

    res.json({ transactions, customers, users, company });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getDashboardData };