const { createClient } = require('redis');
const env = require('./env');

const redisClient = createClient({ url: env.redis.url });

redisClient.on('error', (err) => {
  console.error('[redis] Error:', err.message);
});

redisClient.on('connect', () => {
  console.log(`[redis] Terhubung ke ${env.redis.url}`);
});

const connectRedis = async () => {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
};

module.exports = { redisClient, connectRedis };
