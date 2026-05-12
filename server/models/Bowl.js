const mongoose = require('mongoose');

const ingredientSchema = new mongoose.Schema({
  name: String,
  amount: Number, // grams
  unit: { type: String, default: 'g' },
  calories: Number,
  protein: Number,
  carbs: Number,
  fiber: Number,
  sugar: Number,
  fat: Number,
  vitamins: mongoose.Schema.Types.Mixed,
  benefits: [String],
  whyThisIngredient: String,
  category: { type: String, enum: ['fruit', 'nut', 'sprout', 'protein', 'seed', 'addon'] }
});

const bowlSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: String,
  description: String,
  type: { type: String, enum: ['signature', 'custom', 'ai_generated'], default: 'signature' },
  targetConditions: [String],
  targetGoals: [String],

  ingredients: [ingredientSchema],

  // Aggregated Nutrition
  nutrition: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fiber: Number,
    sugar: Number,
    fat: Number,
    water: Number, // percentage
    gi: Number, // glycemic index
    healthScore: Number
  },

  // Bowl sizing
  sizes: {
    small: { weight: Number, priceMultiplier: Number },
    medium: { weight: Number, priceMultiplier: Number },
    large: { weight: Number, priceMultiplier: Number }
  },

  basePrice: Number,
  isAvailable: { type: Boolean, default: true },
  isVegan: { type: Boolean, default: false },
  isVegetarian: { type: Boolean, default: true },
  isDairyFree: { type: Boolean, default: true },
  isGlutenFree: { type: Boolean, default: true },

  tags: [String],
  image: String,
  rating: { type: Number, default: 4.5 },
  totalOrders: { type: Number, default: 0 },

  createdAt: { type: Date, default: Date.now }
});

// User Bowl (custom/AI generated)
const userBowlSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  baseBowl: { type: mongoose.Schema.Types.ObjectId, ref: 'Bowl' },
  name: String,
  ingredients: [ingredientSchema],
  nutrition: mongoose.Schema.Types.Mixed,
  aiGenerated: { type: Boolean, default: false },
  aiReasoning: String,
  isFavorite: { type: Boolean, default: false },
  size: { type: String, enum: ['small', 'medium', 'large'], default: 'medium' },
  createdAt: { type: Date, default: Date.now }
});

const Bowl = mongoose.model('Bowl', bowlSchema);
const UserBowl = mongoose.model('UserBowl', userBowlSchema);

module.exports = { Bowl, UserBowl };
