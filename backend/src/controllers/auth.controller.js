const authService = require('../services/auth.service');
const { success } = require('../utils/response');

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    return success(res, {
      statusCode: 200,
      message: 'Berhasil masuk ke sistem',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
};

const me = async (req, res, next) => {
  try {
    const result = await authService.me(req.user);
    return success(res, {
      statusCode: 200,
      message: 'Data pengguna berhasil diambil',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = { login, me };
