const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { auth } = require('../middleware/auth');
const { SIGNATURE_BOWLS, INGREDIENTS, SUBSCRIPTION_PLANS } = require('../data/masterData');
const BowlRecommendationEngine = require('../controllers/recommendationEngine');
const { mockUsers } = require('./auth');

let User;
try { User = require('../models/User'); } catch(e) {}

const isConnected = () => mongoose.connection.readyState === 1;

const findUserForRoute = async (id) => {
  if (User && isConnected()) {
    try { return await User.findById(id); } catch(e) {}
  }
  return mockUsers.find(u => u.id === id || u._id?.toString() === id);
};

// ========== BOWLS ROUTES ==========
// @route GET /api/bowls
router.get('/', (req, res) => {
  const { condition, goal, vegan, vegetarian } = req.query;
  let bowls = [...SIGNATURE_BOWLS];
  if (condition) bowls = bowls.filter(b => b.targetConditions.includes(condition));
  if (goal) bowls = bowls.filter(b => b.targetGoals.includes(goal));
  if (vegan === 'true') bowls = bowls.filter(b => b.isVegan);
  if (vegetarian === 'true') bowls = bowls.filter(b => b.isVegetarian);
  res.json({ success: true, bowls });
});

router.get('/signature/:slug', (req, res) => {
  const bowl = SIGNATURE_BOWLS.find(b => b.slug === req.params.slug);
  if (!bowl) return res.status(404).json({ success: false, message: 'Bowl not found' });
  res.json({ success: true, bowl });
});

router.post('/ai-generate', auth, async (req, res) => {
  const user = (await findUserForRoute(req.user.id)) || req.user;
  const recommendation = BowlRecommendationEngine.generateRecommendation(user);
  res.json({ success: true, recommendation });
});

router.post('/calculate-nutrition', (req, res) => {
  const { ingredients, size } = req.body;
  const nutrition = BowlRecommendationEngine.calculateNutrition(ingredients || [], size);
  res.json({ success: true, nutrition });
});

router.get('/ingredients', (req, res) => {
  const all = [];
  Object.entries(INGREDIENTS).forEach(([cat, items]) => {
    Object.entries(items).forEach(([key, item]) => {
      all.push({ key, ...item, categoryGroup: cat });
    });
  });
  res.json({ success: true, ingredients: all });
});

module.exports.bowlsRouter = router;

// ========== SUBSCRIPTIONS ROUTES ==========
const subRouter = express.Router();
const mockSubscriptions = [];

subRouter.get('/plans', (req, res) => {
  res.json({ success: true, plans: SUBSCRIPTION_PLANS });
});

subRouter.post('/create', auth, (req, res) => {
  const { plan, bowlSize, deliveryAddress, deliverySlot, deliveryDays } = req.body;
  if (!SUBSCRIPTION_PLANS[plan]) return res.status(400).json({ success: false, message: 'Invalid plan' });
  
  const planData = SUBSCRIPTION_PLANS[plan];
  const sub = {
    id: 'sub_' + Date.now(),
    user: req.user.id,
    plan,
    status: 'active',
    planDetails: { ...planData, remainingDeliveries: planData.totalDeliveries, swapsUsed: 0 },
    bowlSize: bowlSize || 'medium',
    deliveryAddress,
    deliverySlot: deliverySlot || '7-9am',
    deliveryDays: deliveryDays || ['mon', 'tue', 'wed', 'thu', 'fri'],
    billing: { amount: planData.price, currency: 'INR', nextBillingDate: new Date(Date.now() + 30 * 86400000) },
    startDate: new Date(),
    createdAt: new Date()
  };
  mockSubscriptions.push(sub);
  res.json({ success: true, subscription: sub });
});

subRouter.get('/my', auth, (req, res) => {
  const subs = mockSubscriptions.filter(s => s.user === req.user.id);
  res.json({ success: true, subscriptions: subs, active: subs.find(s => s.status === 'active') });
});

subRouter.put('/:id/pause', auth, (req, res) => {
  const sub = mockSubscriptions.find(s => s.id === req.params.id && s.user === req.user.id);
  if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });
  sub.status = 'paused'; sub.pausedAt = new Date();
  res.json({ success: true, subscription: sub });
});

subRouter.put('/:id/resume', auth, (req, res) => {
  const sub = mockSubscriptions.find(s => s.id === req.params.id && s.user === req.user.id);
  if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });
  sub.status = 'active'; sub.pausedAt = null;
  res.json({ success: true, subscription: sub });
});

subRouter.put('/:id/cancel', auth, (req, res) => {
  const sub = mockSubscriptions.find(s => s.id === req.params.id && s.user === req.user.id);
  if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });
  sub.status = 'cancelled'; sub.cancelledAt = new Date();
  res.json({ success: true, subscription: sub });
});

module.exports.subscriptionsRouter = subRouter;

// ========== ORDERS ROUTES ==========
const ordersRouter = express.Router();
const mockOrders = [
  { id: 'ord_001', orderNumber: 'FH001234', user: 'demo_user', bowl: { name: 'Hyderabadi Health Bowl', size: 'medium' }, status: 'delivered', scheduledDate: new Date(Date.now() - 2 * 86400000), payment: { amount: 95, status: 'paid' }, nutrition: { calories: 312, protein: 8.2, fiber: 15.5 }, rating: 5 },
  { id: 'ord_002', orderNumber: 'FH001235', user: 'demo_user', bowl: { name: 'Diabetic-Safe Bowl', size: 'medium' }, status: 'delivered', scheduledDate: new Date(Date.now() - 86400000), payment: { amount: 145, status: 'paid' }, nutrition: { calories: 406, protein: 16.6, fiber: 13.8 }, rating: 4 },
  { id: 'ord_003', orderNumber: 'FH001236', user: 'demo_user', bowl: { name: 'Power Protein Bowl', size: 'large' }, status: 'out_for_delivery', scheduledDate: new Date(), payment: { amount: 223, status: 'paid' }, nutrition: { calories: 514, protein: 21.7, fiber: 17.1 } }
];

ordersRouter.get('/my', auth, (req, res) => {
  // Show demo orders to any user for demo purposes, plus their own orders
  const isDemoUser = req.user.id === 'demo_user' || req.user.email === 'demo@fruityhealth.in';
  const orders = mockOrders.filter(o => o.user === req.user.id || (isDemoUser && o.user === 'demo_user')).sort((a, b) => new Date(b.scheduledDate) - new Date(a.scheduledDate));
  res.json({ success: true, orders });
});

ordersRouter.post('/create', auth, (req, res) => {
  const { bowl, deliveryAddress, deliverySlot, scheduledDate, payment } = req.body;
  const order = {
    id: 'ord_' + Date.now(),
    orderNumber: 'FH' + Date.now().toString().slice(-6),
    user: req.user.id,
    bowl,
    status: 'scheduled',
    scheduledDate: scheduledDate || new Date(Date.now() + 86400000),
    deliveryAddress,
    deliverySlot,
    payment: { ...payment, status: 'paid', transactionId: 'MOCK_' + Date.now() },
    trackingTimeline: [{ status: 'scheduled', message: 'Order confirmed! Your bowl is scheduled.', timestamp: new Date() }],
    createdAt: new Date()
  };
  mockOrders.push(order);
  res.json({ success: true, order });
});

ordersRouter.put('/:id/rate', auth, (req, res) => {
  const order = mockOrders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  order.rating = req.body.rating;
  order.review = req.body.review;
  res.json({ success: true, order });
});

module.exports.ordersRouter = ordersRouter;

// ========== CHATBOT ROUTES ==========
const chatbotRouter = express.Router();

chatbotRouter.post('/ask', auth, async (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ success: false, message: 'Query required' });

  const user = (await findUserForRoute(req.user.id)) || req.user;
  const response = BowlRecommendationEngine.answerQuery(query, user);

  res.json({ success: true, response, timestamp: new Date() });
});

module.exports.chatbotRouter = chatbotRouter;

// ========== ADMIN ROUTES ==========
const adminRouter = express.Router();

adminRouter.get('/stats', (req, res) => {
  res.json({
    success: true,
    stats: {
      totalUsers: 247 + mockUsers.length,
      activeSubscriptions: 189,
      todayOrders: 143,
      mrr: 472611,
      revenueThisMonth: 534200,
      churnRate: 4.2,
      avgHealthScore: 84.6,
      deliverySuccessRate: 97.3,
      popularConditions: [
        { condition: 'pcos_pcod', count: 67 }, { condition: 'diabetes', count: 45 },
        { condition: 'obesity', count: 38 }, { condition: 'thyroid_hypo', count: 29 },
        { condition: 'heart_disease', count: 22 }
      ],
      popularBowls: [
        { name: 'Hyderabadi Health Bowl', orders: 892 },
        { name: 'Diabetic-Safe Bowl', orders: 654 },
        { name: 'Weight Loss Detox Bowl', orders: 521 },
        { name: 'Power Protein Bowl', orders: 487 }
      ],
      weeklyRevenue: [42000, 51000, 48000, 63000, 57000, 44000, 71000],
      subscriptionBreakdown: { trial_weekly: 67, monthly: 148, corporate: 12 }
    }
  });
});

adminRouter.get('/users', (req, res) => {
  const mockAdminUsers = [
    { id: '1', name: 'Priya Sharma', email: 'priya@example.com', conditions: ['pcos_pcod'], plan: 'monthly', status: 'active', joinedAt: new Date(Date.now() - 30 * 86400000) },
    { id: '2', name: 'Ravi Kumar', email: 'ravi@example.com', conditions: ['diabetes'], plan: 'monthly', status: 'active', joinedAt: new Date(Date.now() - 15 * 86400000) },
    { id: '3', name: 'Anita Reddy', email: 'anita@example.com', conditions: ['thyroid_hypo'], plan: 'trial_weekly', status: 'active', joinedAt: new Date(Date.now() - 5 * 86400000) },
    { id: '4', name: 'Tech Corp', email: 'hr@techcorp.in', conditions: [], plan: 'corporate', status: 'active', joinedAt: new Date(Date.now() - 60 * 86400000) }
  ];
  res.json({ success: true, users: [...mockAdminUsers, ...mockUsers.map(u => ({ ...u, password: undefined }))] });
});

adminRouter.get('/orders', (req, res) => {
  res.json({ success: true, orders: mockOrders.slice(0, 10) });
});

module.exports.adminRouter = adminRouter;

// ========== INGREDIENTS ROUTE ==========
const ingredientsRouter = express.Router();
ingredientsRouter.get('/', (req, res) => {
  const all = [];
  Object.entries(INGREDIENTS).forEach(([cat, items]) => {
    Object.entries(items).forEach(([key, item]) => {
      all.push({ key, ...item, categoryGroup: cat });
    });
  });
  res.json({ success: true, ingredients: all });
});

module.exports.ingredientsRouter = ingredientsRouter;
