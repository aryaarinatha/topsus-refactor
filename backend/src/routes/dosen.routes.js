const express = require('express');
const dosenController = require('../controllers/dosen.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');
const { validate } = require('../validations');
const { createDosenSchema, updateDosenSchema } = require('../validations/dosen.validation');

const router = express.Router();

// Semua endpoint wajib login
router.use(authMiddleware);

// READ - boleh semua role (filter role dilakukan di service)
router.get('/', roleMiddleware('tata_usaha', 'dosen', 'mahasiswa'), dosenController.list);
router.get('/:id', roleMiddleware('tata_usaha', 'dosen', 'mahasiswa'), dosenController.detail);

// WRITE - hanya tata_usaha
router.post('/', roleMiddleware('tata_usaha'), validate(createDosenSchema), dosenController.create);
router.put('/:id', roleMiddleware('tata_usaha'), validate(updateDosenSchema), dosenController.update);
router.delete('/:id', roleMiddleware('tata_usaha'), dosenController.remove);

module.exports = router;
