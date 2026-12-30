import dns from 'node:dns';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Expense from './models/Expense.js';
import Income from './models/Income.js';
import Budget from './models/Budget.js';
import Goal from './models/Goal.js';
import Notification from './models/Notification.js';

// Ensure reliable SRV lookup on Windows
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // Ignore if not supported in environment
}

// Setup Mongoose connection lifecycle event handlers
mongoose.connection.on('connected', () => {
  console.log('MongoDB connected successfully');
});

mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

let mongodInstance = null;

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (uri) {
    try {
      console.log('Attempting connection to MongoDB URI...');
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log('MongoDB Atlas connected successfully');
      return mongoose.connection;
    } catch (err) {
      console.warn('MongoDB Atlas connection failed:', err.message);
      console.log('Falling back to local MongoMemoryServer for development...');
    }
  }

  try {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    mongodInstance = await MongoMemoryServer.create();
    const memoryUri = mongodInstance.getUri();
    await mongoose.connect(memoryUri);
    console.log('MongoDB Memory Server connected at', memoryUri);
    await seedDatabase();
    return mongoose.connection;
  } catch (memErr) {
    console.error('Fatal: Failed to connect to any MongoDB instance:', memErr.message);
    process.exit(1);
  }
}

export async function closeDB() {
  try {
    await mongoose.disconnect();
    if (mongodInstance) {
      await mongodInstance.stop();
      mongodInstance = null;
    }
    console.log('MongoDB connection closed.');
  } catch (err) {
    console.error('Error closing MongoDB connection:', err.message);
  }
}

/**
 * Dedicated seed function invoked explicitly via `npm run seed`.
 * Does NOT run during normal server startup.
 */
export async function seedDatabase() {
  console.log('Initializing database seed for connected MongoDB...');

  let u = await User.findOne({ email: 'admin@example.com' });
  if (!u) {
    u = await User.create({
      name: 'Demo Admin',
      email: 'admin@example.com',
      password: await bcrypt.hash('Admin@123', 12),
      role: 'admin',
    });
    console.log('Created default admin user: admin@example.com');
  }

  // Clear existing demo records for this admin user
  await Expense.deleteMany({ user: u._id });
  await Income.deleteMany({ user: u._id });
  await Budget.deleteMany({ user: u._id });
  await Goal.deleteMany({ user: u._id });
  await Notification.deleteMany({ user: u._id });

  const cats = ['Food', 'Shopping', 'Transportation', 'Entertainment', 'Bills', 'Healthcare', 'Education', 'Travel'];
  for (let i = 0; i < 45; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i * 2);
    const isOutlier = i === 17 || i === 31;
    const amount = Math.round((250 + Math.random() * 1800) * (isOutlier ? 3.8 : 1));
    const cat = cats[i % cats.length];
    await Expense.create({
      user: u._id,
      category: cat,
      amount,
      date: d,
      description: ['Groceries', 'Cab ride', 'Streaming', 'Electricity', 'Lunch', 'Online purchase'][i % 6],
      paymentMethod: ['UPI', 'Card', 'Cash'][i % 3],
      isAnomaly: isOutlier,
      anomalyScore: isOutlier ? 0.88 : 0.08,
      anomalyExplanation: isOutlier
        ? `₹${amount.toLocaleString()} is unusually higher than the normal historical average of ₹850 for ${cat}.`
        : `₹${amount.toLocaleString()} is within normal spending range for ${cat}.`,
      anomalyReason: isOutlier
        ? `This ${cat} expense is significantly higher than your typical average.`
        : `This ${cat} expense is within your normal spending range.`,
      anomalyFactors: isOutlier
        ? [
            `Amount is ${(amount / 850).toFixed(1)}x higher than typical ${cat} transactions`,
            'Significantly above recent category spending pattern',
          ]
        : [],
    });
  }

  for (let i = 0; i < 4; i++) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    await Income.create({
      user: u._id,
      amount: 55000 + i * 2000,
      source: i % 2 ? 'Salary' : 'Freelance',
      date: d,
    });
  }

  const now = new Date();
  await Budget.create({
    user: u._id,
    category: 'Overall',
    amount: 45000,
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    threshold: 80,
  });

  await Goal.create({
    user: u._id,
    name: 'Emergency Fund',
    targetAmount: 150000,
    currentAmount: 62000,
    targetDate: new Date(now.getFullYear() + 1, 11, 31),
  });

  await Notification.create({
    user: u._id,
    message: 'Welcome to SpendWise! Your financial anomaly detection system is active.',
    type: 'info',
    read: false,
  });

  console.log('Seeded demo account and sample records in MongoDB successfully.');
}
