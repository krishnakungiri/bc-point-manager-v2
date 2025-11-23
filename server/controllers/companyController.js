const { Company } = require('../models');

const updateCompany = async (req, res) => {
    try {
        const updated = await Company.findByIdAndUpdate(req.user.companyId, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { updateCompany };
