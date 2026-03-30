require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Student = require('./models/Student');
const bcrypt = require('bcryptjs');

async function seedStudent() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const email = 'stu-10-1@student.local';
    const userExists = await User.findOne({ email });

    if (!userExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('password123', salt);
      
      const newUser = await User.create({
        name: 'Test Student',
        email,
        password: hashedPassword,
        role: 'student'
      });
      
      await Student.create({
        name: 'Test Student',
        rollNo: '1',
        class: '10',
        phone: '1234567890',
        userId: newUser._id,
        uniqueId: 'STU-10-1'
      });
      console.log("Student created: STU-10-1 / password123 (email: stu-10-1@student.local)");
    } else {
      console.log("Student already exists");
    }

  } catch (error) {
    console.error("Error:", error);
  } finally {
    mongoose.connection.close();
  }
}

seedStudent();
