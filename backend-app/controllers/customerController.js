
const { Customer } = require('../models');

const addCustomer = async (req, res) => {
  try {
    const cust = new Customer({ ...req.body, companyId: req.user.companyId });
    await cust.save();
    res.json(cust);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteCustomer = async (req, res) => {
    try {
      await Customer.deleteOne({ _id: req.params.id, companyId: req.user.companyId });
      res.json({ message: 'Deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
};

module.exports = { addCustomer, deleteCustomer };