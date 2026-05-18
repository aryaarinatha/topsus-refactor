const { failure } = require('../utils/response');

const notFoundHandler = (req, res) => {
  return failure(res, {
    statusCode: 404,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Terjadi kesalahan pada server';
  const errors = err.errors || null;

  if (statusCode >= 500) {
    console.error('[error]', err);
  }

  return failure(res, { statusCode, message, errors });
};

class AppError extends Error {
  constructor(message, statusCode = 400, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

module.exports = { errorHandler, notFoundHandler, AppError };
