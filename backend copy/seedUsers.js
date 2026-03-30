require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

async function createTestUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Create Admin
    const adminExists = await User.findOne({ email: 'admin@test.com' });
    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      await User.create({
        name: 'System Admin',
        email: 'admin@test.com',
        password: await bcrypt.hash('admin123', salt),
        role: 'admin'
      });
      console.log("Admin created: admin@test.com / admin123");
    }

    // Create Teacher
    const teacherExists = await User.findOne({ email: 'teacher@test.com' });
    if (!teacherExists) {
      const salt = await bcrypt.genSalt(10);
      await User.create({
        name: 'Class Teacher',
        email: 'teacher@test.com',
        password: await bcrypt.hash('teacher123', salt),
        role: 'teacher'
      });
      console.log("Teacher created: teacher@test.com / teacher123");
    }

    const users = await User.find({}, 'name email role');
    console.log("Current Users:", users);

  } catch (error) {
    console.error("Error:", error);
  } finally {
    mongoose.connection.close();
  }
}

createTestUsers();
