const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { auth } = require('../middleware/auth');
const BowlRecommendationEngine = require('../controllers/recommendationEngine');
const { mockUsers } = require('./auth');

let User;
try { User = require('../models/User'); } catch(e) {}

const isConnected = () => mongoose.connection.readyState === 1;

// Helper to find user (DB or mock)
const findUser = async (id) => {
  if (User && isConnected()) {
    try { return await User.findById(id); } catch(e) {}
  }
  return mockUsers.find(u => u.id === id || u._id?.toString() === id);
};

const saveUser = async (user) => {
  if (User && isConnected() && user.save) return user.save();
  const idx = mockUsers.findIndex(u => u.id === user.id);
  if (idx >= 0) mockUsers[idx] = user;
  return user;
};

// @route PUT /api/users/onboarding
router.put('/onboarding', auth, async (req, res) => {
  try {
    const { step, data } = req.body;
    let user = await findUser(req.user.id);
    if (!user) {
      // Create mock user entry if not found
      user = { id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role, onboardingCompleted: false, onboardingStep: 0, healthProfile: {}, healthConditions: [], dietaryPreferences: { type: 'vegetarian' }, primaryGoals: [], bowlSize: 'medium' };
      mockUsers.push(user);
    }

    // Update based on step
    switch(step) {
      case 1: // Basic Profile
        user.healthProfile = { ...user.healthProfile, ...data };
        if (data.height && data.weight) {
          user.healthProfile.bmi = parseFloat((data.weight / Math.pow(data.height / 100, 2)).toFixed(1));
          const bmr = data.gender === 'male' 
            ? 88.362 + (13.397 * data.weight) + (4.799 * data.height) - (5.677 * data.age)
            : 447.593 + (9.247 * data.weight) + (3.098 * data.height) - (4.330 * data.age);
          const multipliers = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9 };
          user.healthProfile.dailyCalories = Math.round(bmr * (multipliers[data.activityLevel] || 1.375));
        }
        break;
      case 2: // Health Conditions
        user.healthConditions = data.conditions || [];
        break;
      case 3: // Dietary Preferences
        user.dietaryPreferences = { ...user.dietaryPreferences, ...data };
        break;
      case 4: // Goals
        user.primaryGoals = data.goals || [];
        break;
      case 5: // Bowl Size
        user.bowlSize = data.bowlSize || 'medium';
        user.onboardingCompleted = true;
        break;
    }

    user.onboardingStep = Math.max(user.onboardingStep || 0, step);
    await saveUser(user);

    // Generate AI profile on completion
    let aiProfile = null;
    if (step === 5) {
      aiProfile = BowlRecommendationEngine.generateRecommendation(user);
    }

    res.json({ success: true, user: { ...user, password: undefined }, aiProfile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route GET /api/users/profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await findUser(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const { password, ...safeUser } = user.toObject ? user.toObject() : user;
    res.json({ success: true, user: safeUser });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route PUT /api/users/profile
router.put('/profile', auth, async (req, res) => {
  try {
    let user = await findUser(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    const allowedFields = ['name', 'phone', 'healthProfile', 'dietaryPreferences', 'primaryGoals', 'bowlSize', 'addresses'];
    allowedFields.forEach(f => { if (req.body[f] !== undefined) user[f] = req.body[f]; });
    await saveUser(user);
    
    const { password, ...safeUser } = user.toObject ? user.toObject() : user;
    res.json({ success: true, user: safeUser });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route POST /api/users/wellness
router.post('/wellness', auth, async (req, res) => {
  try {
    let user = await findUser(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    if (!user.wellnessData) user.wellnessData = [];
    user.wellnessData.push({ ...req.body, date: new Date() });
    
    // Update streak
    const today = new Date().toDateString();
    const lastActive = user.lastActiveDate ? new Date(user.lastActiveDate).toDateString() : null;
    if (lastActive !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      user.streak = lastActive === yesterday ? (user.streak || 0) + 1 : 1;
      user.lastActiveDate = new Date();
    }

    await saveUser(user);
    res.json({ success: true, streak: user.streak });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route GET /api/users/ai-profile
router.get('/ai-profile', auth, async (req, res) => {
  try {
    const user = await findUser(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const aiProfile = BowlRecommendationEngine.generateRecommendation(user);
    res.json({ success: true, aiProfile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route GET /api/users/dashboard
router.get('/dashboard', auth, async (req, res) => {
  try {
    const user = await findUser(req.user.id);
    const userData = user ? (user.toObject ? user.toObject() : user) : {};
    
    // Mock dashboard data
    const dashboardData = {
      healthScore: userData.healthProfile?.healthScore || 78,
      streak: userData.streak || 3,
      todaysBowl: {
        name: 'Hyderabadi Health Bowl',
        nutrition: { calories: 312, protein: 8.2, fiber: 15.5 },
        deliveryStatus: 'out_for_delivery',
        eta: '8:45 AM'
      },
      weeklyNutrition: {
        avgCalories: 340,
        avgProtein: 12.4,
        avgFiber: 14.2,
        waterIntake: 7.2
      },
      recentOrders: [],
      aiSuggestion: 'Based on your activity today, we recommend adding extra chia seeds to your bowl for additional Omega-3 support.',
      upcomingDelivery: { date: new Date(Date.now() + 86400000), slot: '7-9 AM' }
    };

    res.json({ success: true, dashboard: dashboardData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
