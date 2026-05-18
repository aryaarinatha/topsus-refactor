const Joi = require('joi');

const createDosenSchema = Joi.object({
  nidn: Joi.string().trim().pattern(/^[0-9]{6,20}$/).required().messages({
    'string.pattern.base': 'NIDN hanya boleh berisi angka (6-20 digit)',
    'any.required': 'NIDN wajib diisi',
  }),
  nama: Joi.string().trim().min(3).max(150).required().messages({
    'any.required': 'Nama dosen wajib diisi',
  }),
  email: Joi.string().trim().email().max(150).required().messages({
    'string.email': 'Format email tidak valid',
    'any.required': 'Email wajib diisi',
  }),
  no_hp: Joi.string().trim().pattern(/^[0-9+\-\s]{6,20}$/).allow('', null).messages({
    'string.pattern.base': 'Nomor telepon tidak valid',
  }),
});

const updateDosenSchema = Joi.object({
  nidn: Joi.string().trim().pattern(/^[0-9]{6,20}$/).messages({
    'string.pattern.base': 'NIDN hanya boleh berisi angka (6-20 digit)',
  }),
  nama: Joi.string().trim().min(3).max(150),
  email: Joi.string().trim().email().max(150).messages({
    'string.email': 'Format email tidak valid',
  }),
  no_hp: Joi.string().trim().pattern(/^[0-9+\-\s]{6,20}$/).allow('', null),
}).min(1).messages({
  'object.min': 'Minimal satu kolom harus diisi untuk pembaruan',
});

module.exports = { createDosenSchema, updateDosenSchema };
