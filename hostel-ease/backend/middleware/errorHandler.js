/**
 * Centralized error handling middleware
 * Standardizes error responses across the application
 */

const ErrorResponse = require('../utils/errorResponse');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  
  // Log error for server-side debugging
  console.error(`Error: ${req.method} ${req.originalUrl}`, {
    error: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : 'Hidden in production',
    body: req.body,
    params: req.params,
    query: req.query,
    requestId: req.id // Assuming request ID middleware is used
  });

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = new ErrorResponse(message, 404, 'RESOURCE_NOT_FOUND');
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `Duplicate value entered for ${field} field`;
    error = new ErrorResponse(message, 409, 'DUPLICATE_ENTRY');
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = new ErrorResponse(message, 400, 'VALIDATION_ERROR');
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = new ErrorResponse('Invalid token', 401, 'INVALID_TOKEN');
  }

  if (err.name === 'TokenExpiredError') {
    error = new ErrorResponse('Token expired', 401, 'TOKEN_EXPIRED');
  }

  // Default response structure
  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Server Error',
    error: error.errorCode || 'SERVER_ERROR',
    data: null,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;