const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { auth } = require('../middleware/auth');

let User;
try { User = require('../models/User'); } catch(e) {}

// In-memory mock store for development/fallback
const mockUsers = [];

const isConnected = () => mongoose.connection.readyState === 1;

const generateToken = (user) => jwt.sign(
  { id: user._id || user.id, email: user.email, role: user.role || 'user', name: user.name },
  process.env.JWT_SECRET || 'fruityhealth_secret',
  { expiresIn: '30d' }
);

// Hardcoded demo accounts — always work regardless of DB state
const DEMO_ACCOUNTS = {
  'demo@fruityhealth.in': {
    password: 'demo123',
    user: { id: 'demo_user', name: 'Demo User', email: 'demo@fruityhealth.in', role: 'user', onboardingCompleted: true }
  },
  'admin@fruityhealth.in': {
    password: 'admin123',
    user: { id: 'admin_user', name: 'Admin', email: 'admin@fruityhealth.in', role: 'admin', onboardingCompleted: true }
  }
};

// @route POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields required' });
    }

    if (User && isConnected()) {
      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ success: false, message: 'Email already registered' });
      const user = new User({ name, email, password, phone });
      await user.save();
      const token = generateToken(user);
      return res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role, onboardingCompleted: user.onboardingCompleted } });
    }

    // Mock fallback
    const existing = mockUsers.find(u => u.email === email);
    if (existing) return res.status(400).json({ success: false, message: 'Email already registered' });
    const hashedPwd = await bcrypt.hash(password, 12);
    const newUser = { id: Date.now().toString(), name, email, password: hashedPwd, phone, role: 'user', onboardingCompleted: false, healthProfile: {}, healthConditions: [], dietaryPreferences: { type: 'vegetarian' }, primaryGoals: [], bowlSize: 'medium' };
    mockUsers.push(newUser);
    const token = generateToken(newUser);
    res.json({ success: true, token, user: { id: newUser.id, name, email, role: 'user', onboardingCompleted: false } });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' });

    // Always check demo accounts first — never hit the DB for these
    const demoAccount = DEMO_ACCOUNTS[email.toLowerCase()];
    if (demoAccount && password === demoAccount.password) {
      return res.json({ success: true, token: generateToken(demoAccount.user), user: demoAccount.user });
    }

    // Try DB only when connected
    if (User && isConnected()) {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }
      const token = generateToken(user);
      return res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role, onboardingCompleted: user.onboardingCompleted } });
    }

    // Mock fallback
    const user = mockUsers.find(u => u.email === email.toLowerCase());
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = generateToken(user);
    res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email, role: user.role, onboardingCompleted: user.onboardingCompleted } });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route GET /api/auth/me
router.get('/me', auth, async (req, res) => {
  try {
    // Return synthetic user for demo accounts
    const demoAccount = DEMO_ACCOUNTS[req.user.email];
    if (demoAccount) {
      return res.json({ success: true, user: demoAccount.user });
    }

    if (User && isConnected()) {
      const user = await User.findById(req.user.id).select('-password');
      if (user) return res.json({ success: true, user });
    }

    const mockUser = mockUsers.find(u => u.id === req.user.id);
    if (!mockUser) return res.status(404).json({ success: false, message: 'User not found' });
    const { password, ...safeUser } = mockUser;
    res.json({ success: true, user: safeUser });
  } catch (err) {
    console.error('Me error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
module.exports.mockUsers = mockUsers;
