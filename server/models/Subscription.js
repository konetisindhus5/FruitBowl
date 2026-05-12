const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan: {
    type: String,
    enum: ['trial_weekly', 'monthly', 'corporate'],
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'paused', 'cancelled', 'expired', 'pending'],
    default: 'pending'
  },

  // Plan Details
  planDetails: {
    name: String,
    price: Number,
    deliveriesPerWeek: Number,
    totalDeliveries: Number,
    remainingDeliveries: Number,
    swapsAllowed: { type: Number, default: -1 }, // -1 = unlimited
    swapsUsed: { type: Number, default: 0 },
    features: [String]
  },

  // Bowl Config
  defaultBowl: { type: mongoose.Schema.Types.ObjectId, ref: 'Bowl' },
  bowlSize: { type: String, enum: ['small', 'medium', 'large'], default: 'medium' },
  extraProtein: { type: Boolean, default: false },

  // Delivery
  deliveryAddress: mongoose.Schema.Types.Mixed,
  deliverySlot: { type: String, enum: ['7-9am', '9-11am'] },
  deliveryDays: [{ type: String, enum: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] }],

  // Billing
  billing: {
    amount: Number,
    currency: { type: String, default: 'INR' },
    nextBillingDate: Date,
    lastBillingDate: Date,
    transactionId: String
  },

  // Trial specific
  isTrialUsed: { type: Boolean, default: false },
  trialStartDate: Date,
  trialEndDate: Date,

  // Dates
  startDate: Date,
  endDate: Date,
  pausedAt: Date,
  pausedUntil: Date,
  cancelledAt: Date,
  cancellationReason: String,

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subscription: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' },
  orderNumber: { type: String, unique: true },

  bowl: {
    bowlId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bowl' },
    name: String,
    size: String,
    ingredients: mongoose.Schema.Types.Mixed,
    nutrition: mongoose.Schema.Types.Mixed,
    customizations: [String]
  },

  status: {
    type: String,
    enum: ['scheduled', 'preparing', 'out_for_delivery', 'delivered', 'cancelled', 'failed'],
    default: 'scheduled'
  },

  deliveryAddress: mongoose.Schema.Types.Mixed,
  deliverySlot: String,
  scheduledDate: Date,
  deliveredAt: Date,

  // Payment
  payment: {
    method: { type: String, default: 'mock' },
    amount: Number,
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'paid' },
    transactionId: String
  },

  // Tracking
  trackingTimeline: [{
    status: String,
    message: String,
    timestamp: { type: Date, default: Date.now }
  }],

  rating: { type: Number, min: 1, max: 5 },
  review: String,

  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Auto-generate order number
orderSchema.pre('save', function(next) {
  if (!this.orderNumber) {
    this.orderNumber = 'FH' + Date.now() + Math.random().toString(36).substr(2, 4).toUpperCase();
  }
  next();
});

const Subscription = mongoose.model('Subscription', subscriptionSchema);
const Order = mongoose.model('Order', orderSchema);

module.exports = { Subscription, Order };
