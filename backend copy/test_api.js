const axios = require('axios');

async function testApi() {
  try {
    const loginRes = await axios.post('http://127.0.0.1:5001/api/auth/login', {
      email: 'admin@test.com',
      password: 'admin123'
    });
    console.log('Login success:', loginRes.data.role);

    const token = loginRes.data.token;
    const config = { headers: { Authorization: `Bearer ${token}` } };

    console.log('Fetching dashboard...');
    const boardRes = await axios.get('http://127.0.0.1:5001/api/dashboard', config);
    console.log('Dashboard Data:', boardRes.data);
    
    console.log('Fetching schedules...');
    const scheduleRes = await axios.get('http://127.0.0.1:5001/api/schedule', config);
    console.log('Schedules count:', scheduleRes.data.length);

  } catch (err) {
    console.error('API Error:', err.response ? err.response.data : err.message);
  }
}

testApi();
