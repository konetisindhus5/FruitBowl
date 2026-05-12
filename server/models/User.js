const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  phone: { type: String },
  role: { type: String, enum: ['user', 'admin', 'dietician'], default: 'user' },
  avatar: { type: String },

  // Health Profile
  healthProfile: {
    age: Number,
    gender: { type: String, enum: ['male', 'female', 'other'] },
    height: Number, // cm
    weight: Number, // kg
    bmi: Number,
    activityLevel: { type: String, enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'] },
    sleepQuality: { type: String, enum: ['poor', 'fair', 'good', 'excellent'] },
    waterIntake: Number, // glasses/day
    dailyCalories: Number,
    healthScore: { type: Number, default: 0 }
  },

  // Health Conditions
  healthConditions: [{
    type: String,
    enum: ['pcos_pcod', 'diabetes', 'thyroid_hypo', 'thyroid_hyper', 'heart_disease',
           'hypertension', 'anaemia', 'gut_issues', 'obesity', 'skin_concerns', 'fatigue', 'none']
  }],

  // Dietary Preferences
  dietaryPreferences: {
    type: { type: String, enum: ['vegetarian', 'vegan', 'eggetarian', 'non_vegetarian'], default: 'vegetarian' },
    dairyFree: { type: Boolean, default: false },
    glutenFree: { type: Boolean, default: false },
    nutAllergy: { type: Boolean, default: false },
    jain: { type: Boolean, default: false },
    favoriteFruits: [String],
    dislikedIngredients: [String],
    sweetness: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    spice: { type: String, enum: ['none', 'mild', 'medium', 'hot'], default: 'none' }
  },

  // Goals
  primaryGoals: [{
    type: String,
    enum: ['weight_loss', 'weight_gain', 'energy', 'hormonal_balance', 'immunity',
           'gut_health', 'muscle_gain', 'better_digestion', 'skin_health', 'general_wellness']
  }],

  // Bowl Preference
  bowlSize: { type: String, enum: ['small', 'medium', 'large'], default: 'medium' },

  // Onboarding
  onboardingCompleted: { type: Boolean, default: false },
  onboardingStep: { type: Number, default: 0 },

  // Wellness Tracking
  wellnessData: [{
    date: { type: Date, default: Date.now },
    weight: Number,
    energyLevel: { type: Number, min: 1, max: 10 },
    mood: { type: Number, min: 1, max: 10 },
    notes: String
  }],

  // Streaks
  streak: { type: Number, default: 0 },
  lastActiveDate: Date,

  // Delivery
  addresses: [{
    label: { type: String, enum: ['home', 'office', 'pg_hostel', 'other'] },
    street: String,
    area: String,
    city: { type: String, default: 'Hyderabad' },
    pincode: String,
    isDefault: { type: Boolean, default: false }
  }],

  // Subscription Reference
  activeSubscription: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' },

  // Medical Reports
  medicalReports: [{
    name: String,
    uploadedAt: { type: Date, default: Date.now },
    aiAnalysis: String
  }],

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true, bufferCommands: false });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Compute BMI
userSchema.methods.computeBMI = function() {
  const { height, weight } = this.healthProfile;
  if (height && weight) {
    return (weight / Math.pow(height / 100, 2)).toFixed(1);
  }
  return null;
};

module.exports = mongoose.model('User', userSchema);
