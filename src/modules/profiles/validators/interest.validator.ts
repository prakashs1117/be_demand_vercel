import Joi from 'joi';

export const createInterestSchema = Joi.object({
  interests: Joi.array()
    .items(Joi.string().trim().max(50))
    .optional()
    .messages({
      'array.base': 'Interests must be an array',
      'string.max': 'Each interest cannot exceed 50 characters',
    }),
  tags: Joi.array()
    .items(Joi.string().trim().max(30))
    .optional()
    .messages({
      'array.base': 'Tags must be an array',
      'string.max': 'Each tag cannot exceed 30 characters',
    }),
  categories: Joi.array()
    .items(
      Joi.string().valid(
        'electronics',
        'clothing',
        'home',
        'sports',
        'books',
        'toys',
        'beauty',
        'food',
        'automotive',
        'furniture',
        'other'
      )
    )
    .optional()
    .messages({
      'array.base': 'Categories must be an array',
      'any.only':
        'Categories must be one of: electronics, clothing, home, sports, books, toys, beauty, food, automotive, furniture, other',
    }),
  preferences: Joi.object({
    minPrice: Joi.number()
      .min(0)
      .optional()
      .messages({
        'number.min': 'Minimum price must be at least 0',
        'number.base': 'Minimum price must be a valid number',
      }),
    maxPrice: Joi.number()
      .min(0)
      .optional()
      .messages({
        'number.min': 'Maximum price must be at least 0',
        'number.base': 'Maximum price must be a valid number',
      }),
    brands: Joi.array()
      .items(Joi.string().trim().max(100))
      .optional()
      .messages({
        'array.base': 'Brands must be an array',
        'string.max': 'Each brand name cannot exceed 100 characters',
      }),
  })
    .optional()
    .custom((value, helpers) => {
      if (value && value.minPrice && value.maxPrice && value.maxPrice < value.minPrice) {
        return helpers.error('any.invalid');
      }
      return value;
    })
    .messages({
      'any.invalid': 'Maximum price must be greater than or equal to minimum price',
    }),
});

export const updateInterestSchema = Joi.object({
  interests: Joi.array()
    .items(Joi.string().trim().max(50))
    .optional()
    .messages({
      'array.base': 'Interests must be an array',
      'string.max': 'Each interest cannot exceed 50 characters',
    }),
  tags: Joi.array()
    .items(Joi.string().trim().max(30))
    .optional()
    .messages({
      'array.base': 'Tags must be an array',
      'string.max': 'Each tag cannot exceed 30 characters',
    }),
  categories: Joi.array()
    .items(
      Joi.string().valid(
        'electronics',
        'clothing',
        'home',
        'sports',
        'books',
        'toys',
        'beauty',
        'food',
        'automotive',
        'furniture',
        'other'
      )
    )
    .optional()
    .messages({
      'array.base': 'Categories must be an array',
      'any.only':
        'Categories must be one of: electronics, clothing, home, sports, books, toys, beauty, food, automotive, furniture, other',
    }),
  preferences: Joi.object({
    minPrice: Joi.number()
      .min(0)
      .optional()
      .messages({
        'number.min': 'Minimum price must be at least 0',
        'number.base': 'Minimum price must be a valid number',
      }),
    maxPrice: Joi.number()
      .min(0)
      .optional()
      .messages({
        'number.min': 'Maximum price must be at least 0',
        'number.base': 'Maximum price must be a valid number',
      }),
    brands: Joi.array()
      .items(Joi.string().trim().max(100))
      .optional()
      .messages({
        'array.base': 'Brands must be an array',
        'string.max': 'Each brand name cannot exceed 100 characters',
      }),
  })
    .optional()
    .custom((value, helpers) => {
      if (value && value.minPrice && value.maxPrice && value.maxPrice < value.minPrice) {
        return helpers.error('any.invalid');
      }
      return value;
    })
    .messages({
      'any.invalid': 'Maximum price must be greater than or equal to minimum price',
    }),
});
