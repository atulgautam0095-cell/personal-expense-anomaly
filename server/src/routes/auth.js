import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';

const r = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'personal-expense-anomaly-super-secret-key-2026';
const createToken = (u) => jwt.sign({ id: u._id }, JWT_SECRET, { expiresIn: '7d' });

r.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email is already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const u = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
    });

    res.status(201).json({
      success: true,
      token: createToken(u),
      user: { id: u._id, name: u.name, email: u.email, role: u.role },
    });
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ success: false, message: 'Email is already registered' });
    }
    res.status(500).json({ success: false, message: e.message });
  }
});

r.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const u = await User.findOne({ email: cleanEmail });
    if (!u || !(await bcrypt.compare(password, u.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    res.json({
      success: true,
      token: createToken(u),
      user: { id: u._id, name: u.name, email: u.email, role: u.role },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

r.get('/me', auth, (req, res) => {
  res.json({ success: true, user: req.user });
});

export default r;
