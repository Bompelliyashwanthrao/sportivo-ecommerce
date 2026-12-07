const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

dotenv.config();

const app = express();
let isDbConnected = false;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || '*',
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint (also tells frontend whether MongoDB Atlas is configured)
app.get('/api/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.json({
    status: 'ok',
    service: 'SPORTIVO API',
    dbConnected: dbReady,
    message: dbReady
      ? 'Connected to MongoDB.'
      : 'MongoDB credentials are not configured. Set MONGO_URI in backend/.env.',
  });
});

// Guard database-backed API routes when MongoDB is not configured yet
app.use('/api', (req, res, next) => {
  if (req.path === '/health') return next();
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      dbConnected: false,
      message:
        'MongoDB is not configured. Add MONGO_URI to backend/.env and run "npm run seed", or use Frontend Demo Mode.',
    });
  }
  next();
});

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/kits', require('./routes/kitRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    brand: 'SPORTIVO',
    tagline: 'GEAR UP. GAME ON.',
    dbConnected: isDbConnected && mongoose.connection.readyState === 1,
    docs: '/api/health',
  });
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error('[SPORTIVO Error]', err.stack || err.message);
  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;

connectDB().then((connected) => {
  isDbConnected = connected;
  app.listen(PORT, () => {
    console.log(`[SPORTIVO Server] Running on http://localhost:${PORT}`);
  });
});
