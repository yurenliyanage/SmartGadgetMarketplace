/**
 * Global error handling middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err.message);
  console.error(err.stack);

  // Oracle DB errors
  if (err.errorNum) {
    switch (err.errorNum) {
      case 1: // ORA-00001: unique constraint violated
        return res.status(409).json({
          success: false,
          message: 'Duplicate entry: record already exists',
          oraError: err.message,
        });
      case 1400: // ORA-01400: cannot insert NULL
        return res.status(400).json({
          success: false,
          message: 'Required field is missing',
          oraError: err.message,
        });
      case 2291: // ORA-02291: integrity constraint violated - parent key not found
        return res.status(400).json({
          success: false,
          message: 'Referenced record does not exist',
          oraError: err.message,
        });
      case 20001: // Custom app error: insufficient stock
        return res.status(400).json({
          success: false,
          message: 'Insufficient stock',
          oraError: err.message,
        });
      default:
        return res.status(500).json({
          success: false,
          message: 'Database error',
          oraError: err.message,
        });
    }
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
