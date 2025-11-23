const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Company } = require('../models');

const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    console.log(`Login attempt for: ${username}`);

    const user = await User.findOne({ username });
    if (!user) {
        return res.status(400).json({ message: 'User not found' });
    }

    const validPass = await bcrypt.compare(password, user.passwordHash);
    if (!validPass) {
        return res.status(400).json({ message: 'Invalid password' });
    }

    const token = jwt.sign(
        { id: user._id, companyId: user.companyId }, 
        process.env.JWT_SECRET || 'dev-secret-key-change-this-in-prod', 
        { expiresIn: '7d' }
    );
    
    const company = await Company.findById(user.companyId);
    
    res.json({ 
      token, 
      user: { id: user._id, username: user.username, role: user.role, companyId: user.companyId },
      company
    });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ error: err.message });
  }
};

const verify = async (req, res) => {
  try {
     const user = await User.findById(req.user.id).select('-passwordHash');
     if(!user) return res.status(404).json({message: 'User not found'});
     const company = await Company.findById(user.companyId);
     res.json({ user, company });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { login, verify };
