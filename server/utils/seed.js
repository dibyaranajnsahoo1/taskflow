/**
 * Seed Script — creates the first admin user and sample tasks.
 * Run: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User     = require('../models/User');
const Task     = require('../models/Task');
const Activity = require('../models/Activity');

const ADMIN = {
  name:     'Super Admin',
  email:    'admin@taskflow.com',
  password: 'Admin@12345',
  role:     'admin'
};

const SAMPLE_TASKS = [
  { title: 'Design system setup',        priority: 'high',   status: 'completed',   tags: ['design', 'ui'] },
  { title: 'API documentation',          priority: 'medium', status: 'in-progress', tags: ['docs', 'backend'] },
  { title: 'Write unit tests',           priority: 'high',   status: 'pending',     tags: ['testing'] },
  { title: 'Set up CI/CD pipeline',      priority: 'medium', status: 'pending',     tags: ['devops'] },
  { title: 'User onboarding flow',       priority: 'low',    status: 'completed',   tags: ['ux'] },
  { title: 'Database query optimisation',priority: 'high',   status: 'in-progress', tags: ['backend', 'performance'] },
  { title: 'Mobile responsive fixes',    priority: 'medium', status: 'pending',     tags: ['frontend', 'mobile'] },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Create admin
    let admin = await User.findOne({ email: ADMIN.email });
    if (admin) {
      console.log(`⚠️  Admin already exists: ${ADMIN.email}`);
    } else {
      admin = await User.create(ADMIN);
      console.log(`✅ Admin created → email: ${ADMIN.email} | password: ${ADMIN.password}`);

      await Activity.create({
        userId: admin._id, action: 'registered',
        entityType: 'user', description: 'Admin account seeded'
      });
    }

    // Sample tasks for admin
    const existing = await Task.countDocuments({ userId: admin._id });
    if (existing === 0) {
      const tasks = SAMPLE_TASKS.map(t => ({
        ...t,
        userId:  admin._id,
        dueDate: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000)
      }));
      await Task.insertMany(tasks);
      console.log(`✅ ${tasks.length} sample tasks created`);
    } else {
      console.log(`⚠️  Tasks already exist, skipping sample tasks`);
    }

    console.log('\n🎉 Seed complete!');
    console.log('─────────────────────────────────');
    console.log(`  URL:      http://localhost:5000`);
    console.log(`  Email:    ${ADMIN.email}`);
    console.log(`  Password: ${ADMIN.password}`);
    console.log('─────────────────────────────────\n');

  } catch (err) {
    console.error('❌ Seed failed:', err.message);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

seed();
