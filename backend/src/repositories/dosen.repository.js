const { pool } = require('../config/database');

const SELECT_BASE = `
  SELECT id, nidn, nama, email, no_hp, created_at, updated_at
  FROM \`dosen\`
`;

const findAll = async () => {
  const [rows] = await pool.query(`${SELECT_BASE} ORDER BY nama ASC`);
  return rows;
};

const findById = async (id) => {
  const [rows] = await pool.query(`${SELECT_BASE} WHERE id = ? LIMIT 1`, [id]);
  return rows[0] || null;
};

const findByNidn = async (nidn) => {
  const [rows] = await pool.query(`${SELECT_BASE} WHERE nidn = ? LIMIT 1`, [nidn]);
  return rows[0] || null;
};

const findByEmail = async (email) => {
  const [rows] = await pool.query(`${SELECT_BASE} WHERE email = ? LIMIT 1`, [email]);
  return rows[0] || null;
};

const create = async ({ nidn, nama, email, no_hp }) => {
  const [result] = await pool.query(
    'INSERT INTO `dosen` (nidn, nama, email, no_hp) VALUES (?, ?, ?, ?)',
    [nidn, nama, email, no_hp || null]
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
  await pool.query(`UPDATE \`dosen\` SET ${fields.join(', ')} WHERE id = ?`, values);
  return findById(id);
};

const remove = async (id) => {
  const [result] = await pool.query('DELETE FROM `dosen` WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

const countMahasiswaByDosen = async (dosenId) => {
  const [rows] = await pool.query(
    'SELECT COUNT(*) AS total FROM `mahasiswa` WHERE dosen_id = ?',
    [dosenId]
  );
  return rows[0].total;
};

module.exports = {
  findAll,
  findById,
  findByNidn,
  findByEmail,
  create,
  update,
  remove,
  countMahasiswaByDosen,
};
