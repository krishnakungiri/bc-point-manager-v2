
const bcrypt = require('bcryptjs');
const { User, Company } = require('../models');

const seedDefaultData = async () => {
  try {
    // Check if admin exists
    const adminExists = await User.findOne({ username: 'admin' });

    if (!adminExists) {
      console.log('Admin user not found. Initiating seed...');
      
      // Find or Create Company
      let company = await Company.findOne();
      if (!company) {
        console.log('No company found. Creating default company.');
        company = new Company({
          name: 'My BC Point',
          themeColor: '#3b82f6',
          address: '123 Main St, Default City',
          licenseNo: 'BC-DEFAULT-001'
        });
        await company.save();
      }

      // Create Admin User
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin', salt);

      const adminUser = new User({
        username: 'admin',
        passwordHash: hashedPassword,
        companyId: company._id,
        role: 'admin',
        securityQuestion: 'default',
        securityAnswer: 'default'
      });
      await adminUser.save();
      console.log('SUCCESS: Default Admin User Created.');
      console.log('Credentials -> Username: admin | Password: admin');
    } else {
      console.log('System Check: Admin user already exists.');
    }
  } catch (error) {
    console.error('Seeding error:', error);
  }
};

module.exports = seedDefaultData;