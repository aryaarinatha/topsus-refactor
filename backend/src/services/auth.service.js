const userRepository = require('../repositories/user.repository');
const dosenRepository = require('../repositories/dosen.repository');
const mahasiswaRepository = require('../repositories/mahasiswa.repository');
const { comparePassword } = require('../utils/password');
const { signToken } = require('../utils/jwt');
const { AppError } = require('../middlewares/error.middleware');

const resolveDisplayName = (user) => {
  if (user.role === 'dosen') return user.dosen_nama || user.username;
  if (user.role === 'mahasiswa') return user.mahasiswa_nama || user.username;
  if (user.role === 'tata_usaha') return 'Tata Usaha';
  return user.username;
};

const login = async ({ username, password }) => {
  const user = await userRepository.findByUsername(username);
  if (!user) {
    throw new AppError('Username atau password salah', 401);
  }

  const valid = await comparePassword(password, user.password);
  if (!valid) {
    throw new AppError('Username atau password salah', 401);
  }

  const nama = resolveDisplayName(user);

  const token = signToken({
    id: user.id,
    username: user.username,
    role: user.role,
    dosen_id: user.dosen_id,
    mahasiswa_id: user.mahasiswa_id,
  });

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      nama,
      role: user.role,
      dosen_id: user.dosen_id,
      mahasiswa_id: user.mahasiswa_id,
    },
  };
};

const me = async (userPayload) => {
  const user = await userRepository.findById(userPayload.id);
  if (!user) {
    throw new AppError('Pengguna tidak ditemukan', 404);
  }

  let profile = null;
  if (user.role === 'dosen' && user.dosen_id) {
    profile = await dosenRepository.findById(user.dosen_id);
  } else if (user.role === 'mahasiswa' && user.mahasiswa_id) {
    profile = await mahasiswaRepository.findById(user.mahasiswa_id);
  }

  const nama = resolveDisplayName(user);

  return { ...user, nama, profile };
};

module.exports = { login, me };
