const winston = require('winston');

// Error handling middleware
function errorHandler(err, req, res, next) {
  // Log the error
  winston.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Default error response
  const errorResponse = {
    success: false,
    error: 'Internal server error'
  };

  // Handle specific error types
  if (err.name === 'ValidationError') {
    errorResponse.error = 'Validation error';
    errorResponse.details = err.details || err.message;
    return res.status(400).json(errorResponse);
  }

  if (err.name === 'UnauthorizedError') {
    errorResponse.error = 'Unauthorized access';
    return res.status(401).json(errorResponse);
  }

  if (err.name === 'ForbiddenError') {
    errorResponse.error = 'Access forbidden';
    return res.status(403).json(errorResponse);
  }

  if (err.name === 'NotFoundError') {
    errorResponse.error = 'Resource not found';
    return res.status(404).json(errorResponse);
  }

  if (err.name === 'ConflictError') {
    errorResponse.error = 'Resource conflict';
    return res.status(409).json(errorResponse);
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    errorResponse.error = 'File too large';
    errorResponse.details = 'File size exceeds the limit of 10MB';
    return res.status(413).json(errorResponse);
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    errorResponse.error = 'Too many files';
    return res.status(413).json(errorResponse);
  }

  if (err.code === 'LIMIT_FIELD_KEY') {
    errorResponse.error = 'Field name too long';
    return res.status(413).json(errorResponse);
  }

  if (err.code === 'LIMIT_FIELD_VALUE') {
    errorResponse.error = 'Field value too long';
    return res.status(413).json(errorResponse);
  }

  if (err.code === 'LIMIT_FIELD_COUNT') {
    errorResponse.error = 'Too many fields';
    return res.status(413).json(errorResponse);
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    errorResponse.error = 'Unexpected field';
    return res.status(413).json(errorResponse);
  }

  // Database errors
  if (err.code === '23505') { // Unique violation
    errorResponse.error = 'Duplicate entry';
    return res.status(409).json(errorResponse);
  }

  if (err.code === '23503') { // Foreign key violation
    errorResponse.error = 'Referenced resource not found';
    return res.status(400).json(errorResponse);
  }

  if (err.code === '23514') { // Check violation
    errorResponse.error = 'Data validation failed';
    return res.status(400).json(errorResponse);
  }

  // Return 500 for unhandled errors
  res.status(500).json(errorResponse);
}

// Async error wrapper
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = {
  errorHandler,
  asyncHandler
};