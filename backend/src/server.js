const app = require('./app');
const env = require('./config/env');
const { connectDatabase } = require('./config/database');
const { connectRedis } = require('./config/redis');

const start = async () => {
  try {
    await connectDatabase();
    await connectRedis();

    app.listen(env.port, () => {
      console.log(`[server] Sistem KRS API berjalan di http://localhost:${env.port}`);
      console.log(`[server] Mode: ${env.nodeEnv}`);
      console.log(`[server] Allowed origin (CLIENT_URL): ${env.clientUrl}`);
    });
  } catch (err) {
    console.error('[server] Gagal start:', err.message);
    process.exit(1);
  }
};

start();
