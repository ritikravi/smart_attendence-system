const Schedule = require('../models/Schedule');

const addSchedule = async (req, res) => {
  const { subject, className, teacher, time, room, dayOfWeek } = req.body;

  try {
    const schedule = await Schedule.create({
      subject,
      className,
      teacher,
      time,
      room,
      dayOfWeek,
    });
    res.status(201).json(schedule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSchedules = async (req, res) => {
  try {
    const schedules = await Schedule.find().sort({ time: 1 });
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteSchedule = async (req, res) => {
  try {
    await Schedule.findByIdAndDelete(req.params.id);
    res.json({ message: 'Schedule removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addSchedule, getSchedules, deleteSchedule };
