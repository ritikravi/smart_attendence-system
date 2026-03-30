const axios = require('axios');

async function testBulkAttendance() {
  try {
    // 1. Get token
    const loginRes = await axios.post('http://localhost:5001/api/auth/login', {
      email: 'admin@admin.com',
      password: 'password123'
    });
    const token = loginRes.data.token;
    console.log("Got token.");

    // 2. Fetch students to get a valid ID
    const studentsRes = await axios.get('http://localhost:5001/api/students', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const studentId = studentsRes.data[0]._id;
    console.log("Got studentId:", studentId);

    // 3. Mark bulk attendance
    const payload = {
      date: new Date().toISOString(),
      records: [
        { studentId, status: 'present' }
      ]
    };

    console.log("Sending payload:", JSON.stringify(payload));
    const bulkRes = await axios.post('http://localhost:5001/api/attendance/bulk', payload, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("Success! Response size:", bulkRes.data.length);
  } catch (error) {
    console.error("Test failed!");
    if (error.response) {
      console.error("Status:", error.response.status);
      console.error("Body:", error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

testBulkAttendance();
