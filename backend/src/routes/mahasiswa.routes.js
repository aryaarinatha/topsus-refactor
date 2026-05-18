const express = require('express');
const mahasiswaController = require('../controllers/mahasiswa.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');
const { validate } = require('../validations');
const {
  createMahasiswaSchema,
  updateMahasiswaSchema,
} = require('../validations/mahasiswa.validation');

const router = express.Router();

router.use(authMiddleware);

router.get('/', roleMiddleware('tata_usaha', 'dosen', 'mahasiswa'), mahasiswaController.list);
router.get('/:id', roleMiddleware('tata_usaha', 'dosen', 'mahasiswa'), mahasiswaController.detail);

router.post('/', roleMiddleware('tata_usaha'), validate(createMahasiswaSchema), mahasiswaController.create);
router.put('/:id', roleMiddleware('tata_usaha'), validate(updateMahasiswaSchema), mahasiswaController.update);
router.delete('/:id', roleMiddleware('tata_usaha'), mahasiswaController.remove);

module.exports = router;
