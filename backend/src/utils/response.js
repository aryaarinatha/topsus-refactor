const success = (res, { statusCode = 200, message = 'Berhasil', data = null } = {}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

const failure = (res, { statusCode = 400, message = 'Terjadi kesalahan', errors = null } = {}) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

module.exports = { success, failure };
