const Joi = require('joi');

const ROLES = ['tata_usaha', 'dosen', 'mahasiswa'];

const createUserSchema = Joi.object({
  username: Joi.string().trim().alphanum().min(3).max(50).required().messages({
    'string.alphanum': 'Username hanya boleh huruf dan angka',
    'any.required': 'Username wajib diisi',
  }),
  password: Joi.string().min(6).max(100).required().messages({
    'string.min': 'Password minimal 6 karakter',
    'any.required': 'Password wajib diisi',
  }),
  role: Joi.string().valid(...ROLES).required().messages({
    'any.only': `Peran harus salah satu dari: ${ROLES.join(', ')}`,
    'any.required': 'Peran wajib diisi',
  }),
  dosen_id: Joi.number().integer().positive().allow(null),
  mahasiswa_id: Joi.number().integer().positive().allow(null),
}).custom((value, helpers) => {
  if (value.role === 'dosen' && !value.dosen_id) {
    return helpers.error('any.custom', { message: 'dosen_id wajib diisi untuk peran dosen' });
  }
  if (value.role === 'mahasiswa' && !value.mahasiswa_id) {
    return helpers.error('any.custom', { message: 'mahasiswa_id wajib diisi untuk peran mahasiswa' });
  }
  if (value.role === 'tata_usaha') {
    value.dosen_id = null;
    value.mahasiswa_id = null;
  }
  if (value.role === 'dosen') value.mahasiswa_id = null;
  if (value.role === 'mahasiswa') value.dosen_id = null;
  return value;
}).messages({
  'any.custom': '{{#message}}',
});

const updateUserSchema = Joi.object({
  username: Joi.string().trim().alphanum().min(3).max(50),
  password: Joi.string().min(6).max(100),
  role: Joi.string().valid(...ROLES),
  dosen_id: Joi.number().integer().positive().allow(null),
  mahasiswa_id: Joi.number().integer().positive().allow(null),
}).min(1).messages({
  'object.min': 'Minimal satu kolom harus diisi untuk pembaruan',
});

module.exports = { createUserSchema, updateUserSchema, ROLES };
