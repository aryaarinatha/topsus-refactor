const Joi = require('joi');

const currentYear = new Date().getFullYear();

const createMahasiswaSchema = Joi.object({
  nim: Joi.string().trim().pattern(/^[0-9]{6,20}$/).required().messages({
    'string.pattern.base': 'NIM hanya boleh berisi angka (6-20 digit)',
    'any.required': 'NIM wajib diisi',
  }),
  nama: Joi.string().trim().min(3).max(150).required().messages({
    'any.required': 'Nama mahasiswa wajib diisi',
  }),
  email: Joi.string().trim().email().max(150).required().messages({
    'string.email': 'Format email tidak valid',
    'any.required': 'Email wajib diisi',
  }),
  angkatan: Joi.number().integer().min(1990).max(currentYear + 1).required().messages({
    'any.required': 'Angkatan wajib diisi',
    'number.base': 'Angkatan harus berupa angka tahun',
  }),
  prodi: Joi.string().trim().min(2).max(100).required().messages({
    'any.required': 'Program studi wajib diisi',
  }),
  dosen_id: Joi.number().integer().positive().required().messages({
    'any.required': 'Dosen pembimbing akademik wajib dipilih',
    'number.base': 'Dosen pembimbing akademik tidak valid',
  }),
});

const updateMahasiswaSchema = Joi.object({
  nim: Joi.string().trim().pattern(/^[0-9]{6,20}$/),
  nama: Joi.string().trim().min(3).max(150),
  email: Joi.string().trim().email().max(150),
  angkatan: Joi.number().integer().min(1990).max(currentYear + 1),
  prodi: Joi.string().trim().min(2).max(100),
  dosen_id: Joi.number().integer().positive(),
}).min(1).messages({
  'object.min': 'Minimal satu kolom harus diisi untuk pembaruan',
});

module.exports = { createMahasiswaSchema, updateMahasiswaSchema };
