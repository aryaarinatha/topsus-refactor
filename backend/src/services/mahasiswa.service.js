const mahasiswaRepository = require('../repositories/mahasiswa.repository');
const dosenRepository = require('../repositories/dosen.repository');
const cacheService = require('./cache.service');
const { AppError } = require('../middlewares/error.middleware');

const list = async (user) => {
  if (user.role === 'mahasiswa') {
    if (!user.mahasiswa_id) return [];
    const item = await getByIdRaw(user.mahasiswa_id);
    return item ? [item] : [];
  }

  if (user.role === 'dosen') {
    if (!user.dosen_id) return [];
    const { data } = await cacheService.remember(
      cacheService.KEYS.mahasiswaByDosen(user.dosen_id),
      cacheService.DEFAULT_TTL,
      () => mahasiswaRepository.findByDosenId(user.dosen_id)
    );
    return data || [];
  }

  // tata_usaha
  const { data } = await cacheService.remember(
    cacheService.KEYS.mahasiswaList,
    cacheService.DEFAULT_TTL,
    () => mahasiswaRepository.findAll()
  );
  return data || [];
};

const getByIdRaw = async (id) => {
  const { data } = await cacheService.remember(
    cacheService.KEYS.mahasiswaDetail(id),
    cacheService.DEFAULT_TTL,
    () => mahasiswaRepository.findById(id)
  );
  return data;
};

const getById = async (user, id) => {
  const numericId = Number(id);
  const mhs = await getByIdRaw(numericId);
  if (!mhs) {
    throw new AppError('Mahasiswa tidak ditemukan', 404);
  }

  if (user.role === 'mahasiswa' && mhs.id !== user.mahasiswa_id) {
    throw new AppError('Anda tidak memiliki akses ke data mahasiswa ini', 403);
  }

  if (user.role === 'dosen' && mhs.dosen_id !== user.dosen_id) {
    throw new AppError('Anda tidak memiliki akses ke data mahasiswa ini', 403);
  }

  return mhs;
};

const ensureDosenExists = async (dosenId) => {
  const dosen = await dosenRepository.findById(dosenId);
  if (!dosen) {
    throw new AppError('Dosen pembimbing akademik tidak ditemukan', 422, { dosen_id: 'Dosen pembimbing akademik tidak valid' });
  }
};

const create = async (payload) => {
  await ensureDosenExists(payload.dosen_id);

  const existingNim = await mahasiswaRepository.findByNim(payload.nim);
  if (existingNim) {
    throw new AppError('NIM sudah digunakan oleh mahasiswa lain', 409, { nim: 'NIM sudah terdaftar' });
  }
  const existingEmail = await mahasiswaRepository.findByEmail(payload.email);
  if (existingEmail) {
    throw new AppError('Email sudah digunakan oleh mahasiswa lain', 409, { email: 'Email sudah terdaftar' });
  }

  const created = await mahasiswaRepository.create(payload);
  await cacheService.invalidateMahasiswa(null, payload.dosen_id);
  return created;
};

const update = async (id, payload) => {
  const numericId = Number(id);
  const current = await mahasiswaRepository.findById(numericId);
  if (!current) {
    throw new AppError('Mahasiswa tidak ditemukan', 404);
  }

  if (payload.dosen_id && payload.dosen_id !== current.dosen_id) {
    await ensureDosenExists(payload.dosen_id);
  }

  if (payload.nim && payload.nim !== current.nim) {
    const existingNim = await mahasiswaRepository.findByNim(payload.nim);
    if (existingNim && existingNim.id !== numericId) {
      throw new AppError('NIM sudah digunakan oleh mahasiswa lain', 409, { nim: 'NIM sudah terdaftar' });
    }
  }

  if (payload.email && payload.email !== current.email) {
    const existingEmail = await mahasiswaRepository.findByEmail(payload.email);
    if (existingEmail && existingEmail.id !== numericId) {
      throw new AppError('Email sudah digunakan oleh mahasiswa lain', 409, { email: 'Email sudah terdaftar' });
    }
  }

  const updated = await mahasiswaRepository.update(numericId, payload);
  await cacheService.invalidateMahasiswa(numericId, updated.dosen_id);
  return updated;
};

const remove = async (id) => {
  const numericId = Number(id);
  const current = await mahasiswaRepository.findById(numericId);
  if (!current) {
    throw new AppError('Mahasiswa tidak ditemukan', 404);
  }

  await mahasiswaRepository.remove(numericId);
  await cacheService.invalidateMahasiswa(numericId, current.dosen_id);
  return true;
};

module.exports = { list, getById, create, update, remove };
