const { verifyToken } = require('../utils/jwt');
const { AppError } = require('./error.middleware');

const authMiddleware = (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      throw new AppError('Token tidak ditemukan pada header Authorization', 401);
    }

    const token = header.slice(7).trim();
    if (!token) {
      throw new AppError('Token kosong', 401);
    }

    const payload = verifyToken(token);
    req.user = {
      id: payload.id,
      username: payload.username,
      role: payload.role,
      dosen_id: payload.dosen_id ?? null,
      mahasiswa_id: payload.mahasiswa_id ?? null,
    };

    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Sesi telah berakhir, silakan masuk kembali', 401));
    }
    if (err.name === 'JsonWebTokenError') {
      return next(new AppError('Token tidak valid', 401));
    }
    return next(err);
  }
};

module.exports = authMiddleware;
