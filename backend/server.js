
require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');

const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const { apiLimiter } = require('./middleware/rateLimiter');

const {
  errorMiddleware,
  notFound
} = require('./middleware/errorMiddleware');

const app = express();

// Trust Vercel's reverse proxy
app.set('trust proxy', 1);

// Security middleware
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: 'cross-origin'
    }
  })
);

// CORS configuration
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Request parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Request logging without query strings or sensitive headers
morgan.token('safe-path', (req) => req.path);

app.use(
  morgan(':method :safe-path :status :response-time ms')
);

// Initialize database connection
const dbPromise = connectDB();

// Wait for database connection
app.use(async (req, res, next) => {
  try {
    await dbPromise;
    next();
  } catch (error) {
    next(error);
  }
});

// Rate limiter
app.use('/api/v1/emp', apiLimiter);

// API routes
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/emp', employeeRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'COMP3123 Assignment 2 API is running'
  });
});

// Centralized error handling
app.use(notFound);
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

// Local server startup
if (require.main === module) {
  dbPromise
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch(() => {
      console.error('Server startup failed');
      process.exit(1);
    });
}

// Export for Vercel
module.exports = app;
