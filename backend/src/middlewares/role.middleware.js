const { AppError } = require('./error.middleware');

const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Pengguna belum terautentikasi', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Anda tidak memiliki akses ke sumber daya ini', 403));
    }
    return next();
  };
};

module.exports = roleMiddleware;
