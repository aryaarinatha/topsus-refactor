const express = require('express');
const authRoutes = require('./auth.routes');
const dosenRoutes = require('./dosen.routes');
const mahasiswaRoutes = require('./mahasiswa.routes');
const userRoutes = require('./user.routes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'API Sistem KRS aktif', data: { uptime: process.uptime() } });
});

router.use('/auth', authRoutes);
router.use('/dosen', dosenRoutes);
router.use('/mahasiswa', mahasiswaRoutes);
router.use('/users', userRoutes);

module.exports = router;
