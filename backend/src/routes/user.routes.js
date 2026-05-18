const express = require('express');
const userController = require('../controllers/user.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');
const { validate } = require('../validations');
const { createUserSchema, updateUserSchema } = require('../validations/user.validation');

const router = express.Router();

// Semua endpoint user hanya untuk tata_usaha
router.use(authMiddleware, roleMiddleware('tata_usaha'));

router.get('/', userController.list);
router.get('/:id', userController.detail);
router.post('/', validate(createUserSchema), userController.create);
router.put('/:id', validate(updateUserSchema), userController.update);
router.delete('/:id', userController.remove);

module.exports = router;
