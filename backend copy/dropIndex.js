require('dotenv').config();
const mongoose = require('mongoose');
const Student = require('./models/Student');

async function dropIndex() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");
    await Student.collection.dropIndex('rollNo_1');
    console.log("Successfully dropped rollNo_1 index!");
  } catch (error) {
    if (error.codeName === 'IndexNotFound') {
      console.log("Index already dropped or doesn't exist.");
    } else {
      console.error("Error dropping index:", error);
    }
  } finally {
    mongoose.connection.close();
  }
}

dropIndex();
