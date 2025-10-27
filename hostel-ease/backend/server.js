require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');

// Import routes
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const attendanceRoutes = require('./routes/attendance');
const mealRoutes = require('./routes/meals');
const leaveRoutes = require('./routes/leave');
const announcementRoutes = require('./routes/announcements');
const foodWastageRoutes = require('./routes/foodwastage');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const walletRoutes = require('./routes/wallet');
const foodMenuRoutes = require('./routes/foodMenu');
const feedbackRoutes = require('./routes/feedback');
const chatRoutes = require('./routes/chat');
const predictionRoutes = require('./routes/predictions');
const exportRoutes = require('./routes/export');
const aiRoutes = require('./routes/ai');

// Import middleware
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Trust proxy - Required for rate limiting behind reverse proxy
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000, // 15 minutes
  max: process.env.RATE_LIMIT_MAX_REQUESTS || 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Data sanitization against XSS
app.use(xss());

// Prevent parameter pollution
app.use(hpp());

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Enhanced database connection with retry logic and connection pooling
const connectDB = async (retryCount = 5) => {
  try {
    // For Render deployment - use RENDER_EXTERNAL_URL as an indicator we're on Render
    const isRenderEnvironment = process.env.RENDER_EXTERNAL_URL ? true : false;
    
    // Use MONGODB_URI for Render (their standard env var name)
    // Fall back to MONGO_URI for Railway
    // Finally fall back to localhost for development
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/hostel-ease';
    
    console.log(`Connecting to MongoDB at: ${mongoUri.replace(/mongodb:\/\/([^:]+):([^@]+)@/, 'mongodb://****:****@')}`);
    
    const conn = await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: parseInt(process.env.MONGO_SERVER_SELECTION_TIMEOUT) || 30000, // Timeout after 30 seconds
      socketTimeoutMS: parseInt(process.env.MONGO_SOCKET_TIMEOUT) || 45000, // Close sockets after 45 seconds of inactivity
      family: 4, // Use IPv4, skip trying IPv6
      maxPoolSize: 10, // Maintain up to 10 socket connections
      minPoolSize: 3, // Maintain at least 3 socket connections
      connectTimeoutMS: parseInt(process.env.MONGO_CONNECT_TIMEOUT) || 30000, // Give up initial connection after 30 seconds
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    
    // Set up connection error handlers
    mongoose.connection.on('error', err => {
      console.error('MongoDB connection error:', err);
      setTimeout(() => connectDB(1), 5000); // Reconnect after 5 seconds on error
    });
    
    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected. Attempting to reconnect...');
      setTimeout(() => connectDB(1), 5000); // Reconnect after 5 seconds
    });
    
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error (attempt ${6 - retryCount}/5):`, error);
    
    if (retryCount > 0) {
      console.log(`Retrying connection in 5 seconds... (${retryCount} attempts left)`);
      await new Promise(resolve => setTimeout(resolve, 5000));
      return connectDB(retryCount - 1);
    } else {
      console.error('Failed to connect to MongoDB after multiple attempts');
      // Don't exit the process, let the application handle the error
      throw new Error('Database connection failed after multiple attempts');
    }
  }
};

// Connect to database with error handling
connectDB().catch(err => {
  console.error('Could not connect to database:', err.message);
  // Set a flag that can be checked by health endpoints
  app.locals.dbConnectionFailed = true;
});

// Add request ID middleware for tracking requests
app.use((req, res, next) => {
  req.id = Date.now().toString(36) + Math.random().toString(36).substr(2);
  next();
});

// Define routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/meals', mealRoutes);
app.use('/api/leave', leaveRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/foodwastage', foodWastageRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/foodmenu', foodMenuRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/ai', aiRoutes);

// Error handling middleware (must be after routes)
app.use(errorHandler);

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  // Set static folder
  const path = require('path');
  app.use(express.static(path.join(__dirname, '../frontend/build')));

  app.get('*', (req, res, next) => {
    // Skip API routes
    if (req.originalUrl.startsWith('/api')) return next();
    res.sendFile(path.resolve(__dirname, '../frontend/build', 'index.html'));
  });
} else {
  // Basic route for testing in development
  app.get('/', (req, res) => {
    res.send('HostelEase API is running...');
  });
}

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Global error handling middleware
app.use((err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  console.error(err);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = { message, statusCode: 400 };
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = { message, statusCode: 400 };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Initialize Socket.IO for real-time chat
const { initializeSocket } = require('./config/socket');
initializeSocket(server);
console.log('Socket.IO initialized for real-time communication');

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.log(`Error: ${err.message}`);
  process.exit(1);
});
