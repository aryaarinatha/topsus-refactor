const dosenRepository = require('../repositories/dosen.repository');
const mahasiswaRepository = require('../repositories/mahasiswa.repository');
const cacheService = require('./cache.service');
const { AppError } = require('../middlewares/error.middleware');

const list = async (user) => {
  // Akses dosen role: hanya melihat data diri sendiri
  if (user.role === 'dosen') {
    if (!user.dosen_id) return [];
    const item = await getByIdRaw(user.dosen_id);
    return item ? [item] : [];
  }

  // Akses mahasiswa role: hanya melihat dosen pengampunya
  if (user.role === 'mahasiswa') {
    if (!user.mahasiswa_id) return [];
    const mhs = await mahasiswaRepository.findById(user.mahasiswa_id);
    if (!mhs || !mhs.dosen_id) return [];
    const item = await getByIdRaw(mhs.dosen_id);
    return item ? [item] : [];
  }

  // tata_usaha: list semua dosen
  const { data } = await cacheService.remember(
    cacheService.KEYS.dosenList,
    cacheService.DEFAULT_TTL,
    () => dosenRepository.findAll()
  );
  return data || [];
};

const getByIdRaw = async (id) => {
  const { data } = await cacheService.remember(
    cacheService.KEYS.dosenDetail(id),
    cacheService.DEFAULT_TTL,
    () => dosenRepository.findById(id)
  );
  return data;
};

const getById = async (user, id) => {
  const numericId = Number(id);
  const dosen = await getByIdRaw(numericId);
  if (!dosen) {
    throw new AppError('Dosen tidak ditemukan', 404);
  }

  if (user.role === 'dosen' && dosen.id !== user.dosen_id) {
    throw new AppError('Anda tidak memiliki akses ke data dosen ini', 403);
  }

  if (user.role === 'mahasiswa') {
    if (!user.mahasiswa_id) {
      throw new AppError('Anda tidak memiliki akses ke data dosen ini', 403);
    }
    const mhs = await mahasiswaRepository.findById(user.mahasiswa_id);
    if (!mhs || mhs.dosen_id !== dosen.id) {
      throw new AppError('Anda tidak memiliki akses ke data dosen ini', 403);
    }
  }

  return dosen;
};

const create = async (payload) => {
  const existingNidn = await dosenRepository.findByNidn(payload.nidn);
  if (existingNidn) {
    throw new AppError('NIDN sudah digunakan oleh dosen lain', 409, { nidn: 'NIDN sudah terdaftar' });
  }
  const existingEmail = await dosenRepository.findByEmail(payload.email);
  if (existingEmail) {
    throw new AppError('Email sudah digunakan oleh dosen lain', 409, { email: 'Email sudah terdaftar' });
  }

  const created = await dosenRepository.create(payload);
  await cacheService.invalidateDosen();
  return created;
};

const update = async (id, payload) => {
  const numericId = Number(id);
  const current = await dosenRepository.findById(numericId);
  if (!current) {
    throw new AppError('Dosen tidak ditemukan', 404);
  }

  if (payload.nidn && payload.nidn !== current.nidn) {
    const existingNidn = await dosenRepository.findByNidn(payload.nidn);
    if (existingNidn && existingNidn.id !== numericId) {
      throw new AppError('NIDN sudah digunakan oleh dosen lain', 409, { nidn: 'NIDN sudah terdaftar' });
    }
  }

  if (payload.email && payload.email !== current.email) {
    const existingEmail = await dosenRepository.findByEmail(payload.email);
    if (existingEmail && existingEmail.id !== numericId) {
      throw new AppError('Email sudah digunakan oleh dosen lain', 409, { email: 'Email sudah terdaftar' });
    }
  }

  const updated = await dosenRepository.update(numericId, payload);
  await cacheService.invalidateDosen(numericId);
  return updated;
};

const remove = async (id) => {
  const numericId = Number(id);
  const current = await dosenRepository.findById(numericId);
  if (!current) {
    throw new AppError('Dosen tidak ditemukan', 404);
  }

  const mahasiswaCount = await dosenRepository.countMahasiswaByDosen(numericId);
  if (mahasiswaCount > 0) {
    throw new AppError(
      `Dosen masih memiliki ${mahasiswaCount} mahasiswa bimbingan, pindahkan mahasiswa terlebih dahulu`,
      409
    );
  }

  await dosenRepository.remove(numericId);
  await cacheService.invalidateDosen(numericId);
  return true;
};

module.exports = { list, getById, create, update, remove };
