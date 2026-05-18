import Joi from 'joi';

export const createAddressSchema = Joi.object({
  type: Joi.string()
    .valid('shipping', 'billing')
    .required()
    .messages({
      'any.required': 'Address type is required',
      'any.only': 'Address type must be either "shipping" or "billing"',
    }),
  fullName: Joi.string()
    .trim()
    .max(100)
    .required()
    .messages({
      'string.max': 'Full name cannot exceed 100 characters',
      'any.required': 'Full name is required',
      'string.empty': 'Full name cannot be empty',
    }),
  phone: Joi.string()
    .pattern(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/)
    .required()
    .messages({
      'string.pattern.base': 'Please provide a valid phone number (e.g., +1-555-123-4567)',
      'any.required': 'Phone number is required',
      'string.empty': 'Phone number cannot be empty',
    }),
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
      'string.empty': 'Email cannot be empty',
    }),
  addressLine1: Joi.string()
    .trim()
    .max(100)
    .required()
    .messages({
      'string.max': 'Address line 1 cannot exceed 100 characters',
      'any.required': 'Address line 1 is required',
      'string.empty': 'Address line 1 cannot be empty',
    }),
  addressLine2: Joi.string()
    .trim()
    .max(100)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Address line 2 cannot exceed 100 characters',
    }),
  city: Joi.string()
    .trim()
    .max(50)
    .required()
    .messages({
      'string.max': 'City cannot exceed 50 characters',
      'any.required': 'City is required',
      'string.empty': 'City cannot be empty',
    }),
  state: Joi.string()
    .trim()
    .max(50)
    .required()
    .messages({
      'string.max': 'State/Province cannot exceed 50 characters',
      'any.required': 'State/Province is required',
      'string.empty': 'State/Province cannot be empty',
    }),
  postalCode: Joi.string()
    .trim()
    .max(20)
    .required()
    .messages({
      'string.max': 'Postal code cannot exceed 20 characters',
      'any.required': 'Postal code is required',
      'string.empty': 'Postal code cannot be empty',
    }),
  country: Joi.string()
    .trim()
    .max(50)
    .required()
    .messages({
      'string.max': 'Country cannot exceed 50 characters',
      'any.required': 'Country is required',
      'string.empty': 'Country cannot be empty',
    }),
  isDefault: Joi.boolean().optional().messages({
    'boolean.base': 'isDefault must be true or false',
  }),
});

export const updateAddressSchema = Joi.object({
  type: Joi.string()
    .valid('shipping', 'billing')
    .optional()
    .messages({
      'any.only': 'Address type must be either "shipping" or "billing"',
    }),
  fullName: Joi.string()
    .trim()
    .max(100)
    .optional()
    .messages({
      'string.max': 'Full name cannot exceed 100 characters',
    }),
  phone: Joi.string()
    .pattern(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/)
    .optional()
    .messages({
      'string.pattern.base': 'Please provide a valid phone number (e.g., +1-555-123-4567)',
    }),
  email: Joi.string()
    .email()
    .optional()
    .messages({
      'string.email': 'Please provide a valid email address',
    }),
  addressLine1: Joi.string()
    .trim()
    .max(100)
    .optional()
    .messages({
      'string.max': 'Address line 1 cannot exceed 100 characters',
    }),
  addressLine2: Joi.string()
    .trim()
    .max(100)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Address line 2 cannot exceed 100 characters',
    }),
  city: Joi.string()
    .trim()
    .max(50)
    .optional()
    .messages({
      'string.max': 'City cannot exceed 50 characters',
    }),
  state: Joi.string()
    .trim()
    .max(50)
    .optional()
    .messages({
      'string.max': 'State/Province cannot exceed 50 characters',
    }),
  postalCode: Joi.string()
    .trim()
    .max(20)
    .optional()
    .messages({
      'string.max': 'Postal code cannot exceed 20 characters',
    }),
  country: Joi.string()
    .trim()
    .max(50)
    .optional()
    .messages({
      'string.max': 'Country cannot exceed 50 characters',
    }),
  isDefault: Joi.boolean().optional().messages({
    'boolean.base': 'isDefault must be true or false',
  }),
});
