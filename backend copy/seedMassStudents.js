require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Student = require('./models/Student');
const bcrypt = require('bcryptjs');

async function seedMassStudents() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for mass seeding...");

    const classes = ['8', '9', '10'];
    const sections = ['A', 'B'];
    const studentsPerSection = 20;

    const salt = await bcrypt.genSalt(10);
    const defaultPassword = await bcrypt.hash('password123', salt);

    let counter = 1; // Used for unique IDs and Roll Nos
    let newUsersAdded = 0;

    for (const className of classes) {
      for (const section of sections) {
        console.log(`Generating data for Class ${className}, Section ${section}...`);
        
        for (let i = 1; i <= studentsPerSection; i++) {
          const uniqueId = `STU-${className}${section}-${i}`;
          const email = `stu${uniqueId.toLowerCase()}@student.local`;
          
          const existingUser = await User.findOne({ email });

          if (!existingUser) {
            // Create user authentication profile
            const newUser = await User.create({
              name: `Student ${i} (${className}-${section})`,
              email: email,
              password: defaultPassword,
              role: 'student'
            });

            // Create connected Student profile
            await Student.create({
              name: `Student ${i} (${className}-${section})`,
              rollNo: `${i}`,
              class: `${className}-${section}`, // Combining class & section
              phone: '555-0100' + String(counter).padStart(3, '0'),
              userId: newUser._id,
              uniqueId: uniqueId
            });

            newUsersAdded++;
            counter++;
          }
        }
      }
    }

    console.log(`\n✅ Mass Seeding Complete.`);
    console.log(`Successfully added ${newUsersAdded} new students to the database.`);

  } catch (error) {
    console.error("Error Mass Seeding:", error);
  } finally {
    mongoose.connection.close();
  }
}

seedMassStudents();
