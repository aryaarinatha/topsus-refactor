const { redisClient } = require('../config/redis');

const DEFAULT_TTL = 60 * 5; // 5 menit

const safeOp = async (op) => {
  try {
    return await op();
  } catch (err) {
    console.error('[cache] Operasi gagal, fallback ke DB:', err.message);
    return null;
  }
};

const get = async (key) => {
  return safeOp(async () => {
    if (!redisClient.isOpen) return null;
    const value = await redisClient.get(key);
    return value ? JSON.parse(value) : null;
  });
};

const set = async (key, value, ttl = DEFAULT_TTL) => {
  return safeOp(async () => {
    if (!redisClient.isOpen) return null;
    await redisClient.set(key, JSON.stringify(value), { EX: ttl });
    return true;
  });
};

const del = async (...keys) => {
  return safeOp(async () => {
    if (!redisClient.isOpen) return null;
    if (keys.length === 0) return 0;
    return redisClient.del(keys);
  });
};

const delPattern = async (pattern) => {
  return safeOp(async () => {
    if (!redisClient.isOpen) return null;
    const keys = [];
    for await (const key of redisClient.scanIterator({ MATCH: pattern, COUNT: 100 })) {
      keys.push(key);
    }
    if (keys.length === 0) return 0;
    return redisClient.del(keys);
  });
};

const remember = async (key, ttl, fetcher) => {
  const cached = await get(key);
  if (cached !== null) {
    return { data: cached, source: 'cache' };
  }
  const fresh = await fetcher();
  if (fresh !== undefined && fresh !== null) {
    await set(key, fresh, ttl);
  }
  return { data: fresh, source: 'db' };
};

const KEYS = {
  dosenList: 'dosen:list',
  dosenDetail: (id) => `dosen:detail:${id}`,
  mahasiswaList: 'mahasiswa:list',
  mahasiswaByDosen: (dosenId) => `mahasiswa:by_dosen:${dosenId}`,
  mahasiswaDetail: (id) => `mahasiswa:detail:${id}`,
  userList: 'user:list',
  userDetail: (id) => `user:detail:${id}`,
};

const invalidateDosen = async (id = null) => {
  const keys = [KEYS.dosenList, KEYS.mahasiswaList];
  if (id) keys.push(KEYS.dosenDetail(id));
  await del(...keys);
  // jika dosen berubah, mahasiswa cache by_dosen juga perlu dibersihkan
  await delPattern('mahasiswa:by_dosen:*');
};

const invalidateMahasiswa = async (id = null, dosenId = null) => {
  const keys = [KEYS.mahasiswaList, KEYS.userList];
  if (id) keys.push(KEYS.mahasiswaDetail(id));
  if (dosenId) keys.push(KEYS.mahasiswaByDosen(dosenId));
  await del(...keys);
  // konservatif: bersihkan semua by_dosen agar tidak tertinggal stale
  await delPattern('mahasiswa:by_dosen:*');
};

const invalidateUser = async (id = null) => {
  const keys = [KEYS.userList];
  if (id) keys.push(KEYS.userDetail(id));
  await del(...keys);
};

module.exports = {
  get,
  set,
  del,
  delPattern,
  remember,
  DEFAULT_TTL,
  KEYS,
  invalidateDosen,
  invalidateMahasiswa,
  invalidateUser,
};
