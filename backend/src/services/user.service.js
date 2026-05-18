const userRepository = require('../repositories/user.repository');
const dosenRepository = require('../repositories/dosen.repository');
const mahasiswaRepository = require('../repositories/mahasiswa.repository');
const cacheService = require('./cache.service');
const { hashPassword } = require('../utils/password');
const { AppError } = require('../middlewares/error.middleware');

const list = async () => {
  const { data } = await cacheService.remember(
    cacheService.KEYS.userList,
    cacheService.DEFAULT_TTL,
    () => userRepository.findAll()
  );
  return data || [];
};

const getById = async (id) => {
  const numericId = Number(id);
  const { data } = await cacheService.remember(
    cacheService.KEYS.userDetail(numericId),
    cacheService.DEFAULT_TTL,
    () => userRepository.findById(numericId)
  );
  if (!data) {
    throw new AppError('Pengguna tidak ditemukan', 404);
  }
  return data;
};

const ensureRoleReferenceValid = async (role, dosenId, mahasiswaId) => {
  if (role === 'dosen') {
    if (!dosenId) {
      throw new AppError('dosen_id wajib diisi untuk peran dosen', 422, { dosen_id: 'Wajib diisi' });
    }
    const dosen = await dosenRepository.findById(dosenId);
    if (!dosen) {
      throw new AppError('Dosen tidak ditemukan', 422, { dosen_id: 'Dosen tidak valid' });
    }
  }
  if (role === 'mahasiswa') {
    if (!mahasiswaId) {
      throw new AppError('mahasiswa_id wajib diisi untuk peran mahasiswa', 422, { mahasiswa_id: 'Wajib diisi' });
    }
    const mhs = await mahasiswaRepository.findById(mahasiswaId);
    if (!mhs) {
      throw new AppError('Mahasiswa tidak ditemukan', 422, { mahasiswa_id: 'Mahasiswa tidak valid' });
    }
  }
};

const create = async (payload) => {
  const existing = await userRepository.findByUsername(payload.username);
  if (existing) {
    throw new AppError('Username sudah digunakan', 409, { username: 'Username sudah terdaftar' });
  }

  await ensureRoleReferenceValid(payload.role, payload.dosen_id, payload.mahasiswa_id);

  const hashed = await hashPassword(payload.password);
  const created = await userRepository.create({
    username: payload.username,
    password: hashed,
    role: payload.role,
    dosen_id: payload.dosen_id ?? null,
    mahasiswa_id: payload.mahasiswa_id ?? null,
  });

  await cacheService.invalidateUser();
  return created;
};

const update = async (id, payload) => {
  const numericId = Number(id);
  const current = await userRepository.findById(numericId);
  if (!current) {
    throw new AppError('Pengguna tidak ditemukan', 404);
  }

  if (payload.username && payload.username !== current.username) {
    const existing = await userRepository.findByUsername(payload.username);
    if (existing && existing.id !== numericId) {
      throw new AppError('Username sudah digunakan', 409, { username: 'Username sudah terdaftar' });
    }
  }

  const nextRole = payload.role || current.role;
  const nextDosenId = payload.dosen_id !== undefined ? payload.dosen_id : current.dosen_id;
  const nextMahasiswaId = payload.mahasiswa_id !== undefined ? payload.mahasiswa_id : current.mahasiswa_id;

  // Konsistensi role <-> referensi
  if (nextRole === 'tata_usaha') {
    payload.dosen_id = null;
    payload.mahasiswa_id = null;
  } else if (nextRole === 'dosen') {
    payload.mahasiswa_id = null;
    await ensureRoleReferenceValid('dosen', nextDosenId, null);
  } else if (nextRole === 'mahasiswa') {
    payload.dosen_id = null;
    await ensureRoleReferenceValid('mahasiswa', null, nextMahasiswaId);
  }

  if (payload.password) {
    payload.password = await hashPassword(payload.password);
  }

  const updated = await userRepository.update(numericId, payload);
  await cacheService.invalidateUser(numericId);
  return updated;
};

const remove = async (id, currentUser) => {
  const numericId = Number(id);
  if (currentUser && currentUser.id === numericId) {
    throw new AppError('Anda tidak dapat menghapus akun Anda sendiri', 400);
  }

  const current = await userRepository.findById(numericId);
  if (!current) {
    throw new AppError('Pengguna tidak ditemukan', 404);
  }

  await userRepository.remove(numericId);
  await cacheService.invalidateUser(numericId);
  return true;
};

module.exports = { list, getById, create, update, remove };
