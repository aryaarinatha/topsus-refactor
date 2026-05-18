const userService = require('../services/user.service');
const { success } = require('../utils/response');

const list = async (req, res, next) => {
  try {
    const data = await userService.list();
    return success(res, { message: 'Daftar pengguna berhasil diambil', data });
  } catch (err) {
    return next(err);
  }
};

const detail = async (req, res, next) => {
  try {
    const data = await userService.getById(req.params.id);
    return success(res, { message: 'Detail pengguna berhasil diambil', data });
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const data = await userService.create(req.body);
    return success(res, { statusCode: 201, message: 'Pengguna berhasil ditambahkan', data });
  } catch (err) {
    return next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const data = await userService.update(req.params.id, req.body);
    return success(res, { message: 'Pengguna berhasil diperbarui', data });
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await userService.remove(req.params.id, req.user);
    return success(res, { message: 'Pengguna berhasil dihapus' });
  } catch (err) {
    return next(err);
  }
};

module.exports = { list, detail, create, update, remove };
