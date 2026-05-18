const { pool } = require('../config/database');

const SELECT_BASE = `
  SELECT
    m.id, m.nim, m.nama, m.email, m.angkatan, m.prodi,
    m.dosen_id, m.created_at, m.updated_at,
    d.nama AS dosen_nama,
    d.nidn AS dosen_nidn
  FROM \`mahasiswa\` m
  LEFT JOIN \`dosen\` d ON d.id = m.dosen_id
`;

const findAll = async () => {
  const [rows] = await pool.query(`${SELECT_BASE} ORDER BY m.nama ASC`);
  return rows;
};

const findByDosenId = async (dosenId) => {
  const [rows] = await pool.query(
    `${SELECT_BASE} WHERE m.dosen_id = ? ORDER BY m.nama ASC`,
    [dosenId]
  );
  return rows;
};

const findById = async (id) => {
  const [rows] = await pool.query(`${SELECT_BASE} WHERE m.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
};

const findByNim = async (nim) => {
  const [rows] = await pool.query(`${SELECT_BASE} WHERE m.nim = ? LIMIT 1`, [nim]);
  return rows[0] || null;
};

const findByEmail = async (email) => {
  const [rows] = await pool.query(`${SELECT_BASE} WHERE m.email = ? LIMIT 1`, [email]);
  return rows[0] || null;
};

const create = async ({ nim, nama, email, angkatan, prodi, dosen_id }) => {
  const [result] = await pool.query(
    'INSERT INTO `mahasiswa` (nim, nama, email, angkatan, prodi, dosen_id) VALUES (?, ?, ?, ?, ?, ?)',
    [nim, nama, email, angkatan, prodi, dosen_id]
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
  await pool.query(`UPDATE \`mahasiswa\` SET ${fields.join(', ')} WHERE id = ?`, values);
  return findById(id);
};

const remove = async (id) => {
  const [result] = await pool.query('DELETE FROM `mahasiswa` WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  findAll,
  findByDosenId,
  findById,
  findByNim,
  findByEmail,
  create,
  update,
  remove,
};
