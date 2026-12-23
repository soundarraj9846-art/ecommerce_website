/**
 * Express 404 handler for unknown API endpoints.
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Centralized error handler so controllers stay clean and never leak stack traces.
 */
function errorHandler(err, req, res, _next) {
  console.error('[Error]', err.message);

  // Handle common MySQL errors with beginner-friendly messages
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'A record with this unique value already exists.',
    });
  }

  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({
      success: false,
      message:
        'This item cannot be deleted because it is referenced by existing orders. Consider setting its stock to 0 instead.',
    });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.statusCode ? err.message : 'Something went wrong on the server.',
  });
}

module.exports = { notFoundHandler, errorHandler };
