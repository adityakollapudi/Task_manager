const mongoose = require('mongoose');
const User = require('./models/User');
mongoose.connect('mongodb://localhost:27017/taskflow').then(async () => {
  await User.deleteMany();
  await User.create([
    { name: 'Admin User', email: 'admin@example.com', password: 'admin123', role: 'admin' },
    { name: 'John Employee', email: 'employee@example.com', password: 'emp123', role: 'employee' },
    { name: 'Jane Smith', email: 'jane@example.com', password: 'emp123', role: 'employee' },
    { name: 'Super Admin', email: 'super@example.com', password: 'super123', role: 'super_admin' }
  ]);
  console.log('Users seeded!');
  process.exit();
});