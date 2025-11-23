
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Company } = require('../models');

const ACCESS_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-this-in-prod';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-key';

const generateTokens = (user) => {
    const accessToken = jwt.sign(
        { id: user._id, companyId: user.companyId, role: user.role },
        ACCESS_SECRET,
        { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
        { id: user._id },
        REFRESH_SECRET,
        { expiresIn: '1d' }
    );
    return { accessToken, refreshToken };
};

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

    const tokens = generateTokens(user);
    
    const company = await Company.findById(user.companyId);
    
    res.json({ 
      ...tokens, 
      user: { id: user._id, username: user.username, role: user.role, companyId: user.companyId },
      company
    });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ error: err.message });
  }
};

const refresh = async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ message: 'No refresh token provided' });

    try {
        const decoded = jwt.verify(refreshToken, REFRESH_SECRET);
        
        const user = await User.findById(decoded.id);
        if (!user) return res.status(403).json({ message: 'User not found' });

        const accessToken = jwt.sign(
            { id: user._id, companyId: user.companyId, role: user.role },
            ACCESS_SECRET,
            { expiresIn: '15m' }
        );

        res.json({ accessToken });
    } catch (err) {
        console.error('Refresh Token Error:', err.message);
        res.status(403).json({ message: 'Invalid refresh token' });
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

module.exports = { login, refresh, verify };
