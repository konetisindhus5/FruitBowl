const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');

// Load .env from the server directory regardless of CWD
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Disable global buffering so operations fail fast when DB is down
mongoose.set('bufferCommands', false);

// MongoDB Connection with fast-fail options
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fruityhealth', {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 10000,
  connectTimeoutMS: 10000,
})
  .then(() => {
    console.log('✅ MongoDB Connected');
    module.exports.isDBConnected = true;
  })
  .catch(err => {
    console.log('⚠️  MongoDB connection failed, using mock data mode:', err.message);
    module.exports.isDBConnected = false;
  });

mongoose.connection.on('connected', () => { module.exports.isDBConnected = true; });
mongoose.connection.on('disconnected', () => { module.exports.isDBConnected = false; });

module.exports.isDBConnected = false;

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/bowls', require('./routes/bowls'));
app.use('/api/subscriptions', require('./routes/subscriptions'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/chatbot', require('./routes/chatbot'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/ingredients', require('./routes/ingredients'));

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 FruityHealth Server running on port ${PORT}`);
});
