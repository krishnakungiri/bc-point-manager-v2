
const mongoose = require('mongoose');

// User Schema
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  companyId: { type: String, required: true },
  role: { type: String, enum: ['admin', 'staff'], default: 'staff' },
  securityQuestion: String,
  securityAnswer: String
}, { timestamps: true });

// Company Schema
const CompanySchema = new mongoose.Schema({
  name: { type: String, required: true },
  themeColor: { type: String, default: '#3b82f6' },
  address: String,
  licenseNo: String
}, { timestamps: true });

// Customer Schema
const CustomerSchema = new mongoose.Schema({
  companyId: { type: String, required: true },
  name: { type: String, required: true },
  mobile: String,
  address: String,
  aadhaar: String,
  pan: String,
  photoUrl: String
}, { timestamps: true });

// Transaction Schema
const TransactionSchema = new mongoose.Schema({
  companyId: { type: String, required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  customerName: { type: String, required: true },
  type: { type: String, enum: ['CASH_IN', 'CASH_OUT'], required: true },
  category: { type: String, enum: ['DMT', 'AEPS', 'GENERAL'], default: 'GENERAL' },
  mode: { type: String, enum: ['CASH', 'BANK'], default: 'CASH' },
  amount: { type: Number, required: true },
  commission: { type: Number, default: 0 },
  balanceAfter: Number,
  description: String,
  remarks: String,
  date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = {
  User: mongoose.model('User', UserSchema),
  Company: mongoose.model('Company', CompanySchema),
  Customer: mongoose.model('Customer', CustomerSchema),
  Transaction: mongoose.model('Transaction', TransactionSchema)
};
