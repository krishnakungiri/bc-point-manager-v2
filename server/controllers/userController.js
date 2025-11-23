const bcrypt = require('bcryptjs');
const { User } = require('../models');

const registerUser = async (req, res) => {
    try {
        const { username, password, role, securityQuestion, securityAnswer } = req.body;
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        const newUser = new User({
            username,
            passwordHash: hashedPassword,
            companyId: req.user.companyId,
            role: role || 'staff',
            securityQuestion,
            securityAnswer
        });
        await newUser.save();
        res.json({ id: newUser._id, username: newUser.username, role: newUser.role, companyId: newUser.companyId });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { password } = req.body;
        const updates = {};
        
        if (password) {
            const salt = await bcrypt.genSalt(10);
            updates.passwordHash = await bcrypt.hash(password, salt);
        }
        
        await User.findByIdAndUpdate(req.user.id, updates);
        res.json({ message: 'Profile updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { registerUser, updateProfile };
