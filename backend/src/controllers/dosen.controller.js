const dosenService = require('../services/dosen.service');
const { success } = require('../utils/response');

const list = async (req, res, next) => {
  try {
    const data = await dosenService.list(req.user);
    return success(res, { message: 'Daftar dosen berhasil diambil', data });
  } catch (err) {
    return next(err);
  }
};

const detail = async (req, res, next) => {
  try {
    const data = await dosenService.getById(req.user, req.params.id);
    return success(res, { message: 'Detail dosen berhasil diambil', data });
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const data = await dosenService.create(req.body);
    return success(res, { statusCode: 201, message: 'Dosen berhasil ditambahkan', data });
  } catch (err) {
    return next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const data = await dosenService.update(req.params.id, req.body);
    return success(res, { message: 'Dosen berhasil diperbarui', data });
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await dosenService.remove(req.params.id);
    return success(res, { message: 'Dosen berhasil dihapus' });
  } catch (err) {
    return next(err);
  }
};

module.exports = { list, detail, create, update, remove };
