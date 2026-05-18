const mahasiswaService = require('../services/mahasiswa.service');
const { success } = require('../utils/response');

const list = async (req, res, next) => {
  try {
    const data = await mahasiswaService.list(req.user);
    return success(res, { message: 'Daftar mahasiswa berhasil diambil', data });
  } catch (err) {
    return next(err);
  }
};

const detail = async (req, res, next) => {
  try {
    const data = await mahasiswaService.getById(req.user, req.params.id);
    return success(res, { message: 'Detail mahasiswa berhasil diambil', data });
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const data = await mahasiswaService.create(req.body);
    return success(res, { statusCode: 201, message: 'Mahasiswa berhasil ditambahkan', data });
  } catch (err) {
    return next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const data = await mahasiswaService.update(req.params.id, req.body);
    return success(res, { message: 'Mahasiswa berhasil diperbarui', data });
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await mahasiswaService.remove(req.params.id);
    return success(res, { message: 'Mahasiswa berhasil dihapus' });
  } catch (err) {
    return next(err);
  }
};

module.exports = { list, detail, create, update, remove };
