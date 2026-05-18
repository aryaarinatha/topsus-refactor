const mysql = require('mysql2/promise');
const env = require('./env');

const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.name,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  namedPlaceholders: false,
  dateStrings: true,
});

const connectDatabase = async () => {
  const connection = await pool.getConnection();
  await connection.ping();
  connection.release();
  console.log(`[database] Terhubung ke MySQL "${env.db.name}" di ${env.db.host}:${env.db.port}`);
};

module.exports = { pool, connectDatabase };
