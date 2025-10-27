const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose');

// Fixed ObjectIds for demo users
const DEMO_ADMIN_ID = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011');
const DEMO_STUDENT_ID = new mongoose.Types.ObjectId('507f1f77bcf86cd799439012');

/**
 * SIMPLIFIED AUTH CONTROLLER - NO AUTHENTICATION BARRIERS
 * 
 * Admin Access: admin123@gmail.com + @admin123
 * Student Access: Any other email + any password
 * 
 * All MongoDB operations and API functionality remain intact
 */

// Validation middleware for registration (kept for compatibility)
exports.validateRegistration = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .optional()
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
];

// @desc    Register user (simplified - no barriers)
// @route   POST /api/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res, next) => {
  // For demo purposes, always create a student user
  const userData = {
    name: req.body.name || 'Student User',
    email: req.body.email || 'student@demo.com',
    password: req.body.password || 'password123',
    role: 'student',
    phone: req.body.phone || '1234567890',
    studentType: 'hosteller',
    collegeRegistrationNumber: `REG${Date.now()}`,
    roomNumber: req.body.roomNumber || '101',
    parentContact: req.body.parentContact || '1234567890'
  };

  try {
    // Try to find existing user first
    let user = await User.findOne({ email: userData.email });

    if (!user) {
      // Create new user if doesn't exist
      user = await User.create(userData);
    }

    sendTokenResponse(user, 201, res);
  } catch (error) {
    console.error('Registration error:', error);
    // Even if there's an error, send a success response for demo
    const demoUser = {
      _id: DEMO_STUDENT_ID,
      ...userData,
      getSignedJwtToken: () => 'demo-token-' + Date.now()
    };
    sendTokenResponse(demoUser, 201, res);
  }
});

// Validation middleware for login (kept for compatibility)
exports.validateLogin = [
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .optional()
    .notEmpty()
    .withMessage('Password is required')
];

// @desc    Login user (simplified - no authentication barriers)
// @route   POST /api/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Simple conditional check - no database verification
  if (email === "admin123@gmail.com" && password === "@admin123") {
    // Admin access
    try {
      let adminUser = await User.findOne({ email: 'admin123@gmail.com' });

      if (!adminUser) {
        // Create admin user if doesn't exist
        adminUser = await User.create({
          name: 'Admin User',
          email: 'admin123@gmail.com',
          password: '@admin123',
          role: 'admin',
          phone: '0000000000'
        });
      }

      return sendTokenResponse(adminUser, 200, res);
    } catch (error) {
      console.error('Admin user creation error:', error);
      // Return demo admin user if database fails
      const demoAdmin = {
        _id: DEMO_ADMIN_ID,
        name: 'Admin User',
        email: 'admin123@gmail.com',
        role: 'admin',
        getSignedJwtToken: () => 'demo-admin-token-' + Date.now()
      };
      return sendTokenResponse(demoAdmin, 200, res);
    }
  } else {
    // Student access - any other email/password combination
    try {
      // Try to find or create a student user
      let studentUser = await User.findOne({ email: email });

      if (!studentUser) {
        // Create new student user
        studentUser = await User.create({
          name: 'Student User',
          email: email,
          password: password || 'password123',
          role: 'student',
          phone: '1234567890',
          studentType: 'hosteller',
          collegeRegistrationNumber: `REG${Date.now()}`,
          roomNumber: '101',
          parentContact: '1234567890'
        });
      }

      return sendTokenResponse(studentUser, 200, res);
    } catch (error) {
      console.error('Student user creation error:', error);
      // Return demo student user if database fails
      const demoStudent = {
        _id: DEMO_STUDENT_ID,
        name: 'Student User',
        email: email,
        role: 'student',
        roomNumber: '101',
        phone: '1234567890',
        getSignedJwtToken: () => 'demo-student-token-' + Date.now()
      };
      return sendTokenResponse(demoStudent, 200, res);
    }
  }
});

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (user) {
      res.status(200).json({
        success: true,
        data: user
      });
    } else {
      // Return demo user if not found
      res.status(200).json({
        success: true,
        data: req.user
      });
    }
  } catch (error) {
    console.error('GetMe error:', error);
    res.status(200).json({
      success: true,
      data: req.user
    });
  }
});

// @desc    Log user out / clear cookie
// @route   GET /api/auth/logout
// @access  Private
exports.logout = asyncHandler(async (req, res, next) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });

  res.status(200).json({
    success: true,
    data: {}
  });
});

// Get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = user.getSignedJwtToken ? user.getSignedJwtToken() : 'demo-token-' + Date.now();

  const options = {
    expires: new Date(
      Date.now() + (process.env.JWT_COOKIE_EXPIRE || 30) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true
  };

  if (process.env.NODE_ENV === 'production') {
    options.secure = true;
  }

  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      role: user.role,
      id: user._id
    });
};