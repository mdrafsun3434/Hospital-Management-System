require('dotenv').config();
const connectDB = require('./config/db');
const { User, Department } = require('./models');
(async () => {
  await connectDB();
  if (!(await User.findOne({ email: 'admin@hospital.com' })))
    await User.create({ name: 'Admin', email: 'admin@hospital.com', password: 'admin123', role: 'admin' });
  for (const name of ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics'])
    await Department.updateOne({ name }, { name }, { upsert: true });
  console.log('Seeded. Login: admin@hospital.com / admin123');
  process.exit();
})();
