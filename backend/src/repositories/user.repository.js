const { pool } = require('../config/database');

const SELECT_PUBLIC = `
  SELECT
    u.id, u.username, u.role, u.dosen_id, u.mahasiswa_id,
    u.created_at, u.updated_at,
    d.nama AS dosen_nama,
    m.nama AS mahasiswa_nama
  FROM \`user\` u
  LEFT JOIN \`dosen\` d ON d.id = u.dosen_id
  LEFT JOIN \`mahasiswa\` m ON m.id = u.mahasiswa_id
`;

const findAll = async () => {
  const [rows] = await pool.query(`${SELECT_PUBLIC} ORDER BY u.username ASC`);
  return rows;
};

const findById = async (id) => {
  const [rows] = await pool.query(`${SELECT_PUBLIC} WHERE u.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
};

const findByUsername = async (username) => {
  const [rows] = await pool.query(
    `SELECT u.id, u.username, u.password, u.role, u.dosen_id, u.mahasiswa_id,
            u.created_at, u.updated_at,
            d.nama AS dosen_nama,
            m.nama AS mahasiswa_nama
     FROM \`user\` u
     LEFT JOIN \`dosen\` d ON d.id = u.dosen_id
     LEFT JOIN \`mahasiswa\` m ON m.id = u.mahasiswa_id
     WHERE u.username = ?
     LIMIT 1`,
    [username]
  );
  return rows[0] || null;
};

const create = async ({ username, password, role, dosen_id, mahasiswa_id }) => {
  const [result] = await pool.query(
    'INSERT INTO `user` (username, password, role, dosen_id, mahasiswa_id) VALUES (?, ?, ?, ?, ?)',
    [username, password, role, dosen_id ?? null, mahasiswa_id ?? null]
  );
  return findById(result.insertId);
};

const update = async (id, data) => {
  const fields = [];
  const values = [];
  for (const [key, value] of Object.entries(data)) {
    fields.push(`${key} = ?`);
    values.push(value);
  }
  if (fields.length === 0) return findById(id);
  values.push(id);
  await pool.query(`UPDATE \`user\` SET ${fields.join(', ')} WHERE id = ?`, values);
  return findById(id);
};

const remove = async (id) => {
  const [result] = await pool.query('DELETE FROM `user` WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  findAll,
  findById,
  findByUsername,
  create,
  update,
  remove,
};
