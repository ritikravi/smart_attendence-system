const Student = require('../models/Student');

const getStudents = async (req, res) => {
  try {
    const students = await Student.find({});
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addStudent = async (req, res) => {
  const { name, rollNo, class: studentClass, phone } = req.body;

  try {
    const studentExists = await Student.findOne({ rollNo, class: studentClass });

    if (studentExists) {
      return res.status(400).json({ message: 'Student with this Roll No already exists in this class' });
    }

    const uniqueId = `STU-${studentClass}-${rollNo}`.toUpperCase();
    
    // Create User account
    const User = require('../models/User');
    const bcrypt = require('bcryptjs');
    
    const userExists = await User.findOne({ email: `${uniqueId}@student.local` });
    if (userExists) {
      return res.status(400).json({ message: 'User account for this student ID already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const newUser = await User.create({
      name,
      email: `${uniqueId}@student.local`.toLowerCase(),
      password: hashedPassword,
      role: 'student'
    });

    const student = await Student.create({
      name,
      rollNo,
      class: studentClass,
      phone,
      userId: newUser._id,
      uniqueId: uniqueId
    });

    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (student) {
      student.name = req.body.name || student.name;
      student.rollNo = req.body.rollNo || student.rollNo;
      student.class = req.body.class || student.class;
      student.phone = req.body.phone || student.phone;

      const updatedStudent = await student.save();
      res.json(updatedStudent);
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (student) {
      await student.deleteOne();
      res.json({ message: 'Student removed' });
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStudents, addStudent, updateStudent, deleteStudent };
