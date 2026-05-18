const { AppError } = require('../middlewares/error.middleware');

const validate = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[source], {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });

  if (error) {
    const errors = {};
    for (const detail of error.details) {
      const key = detail.path.join('.') || 'value';
      if (!errors[key]) errors[key] = detail.message;
    }
    return next(new AppError('Validasi input gagal', 422, errors));
  }

  req[source] = value;
  return next();
};

module.exports = { validate };
