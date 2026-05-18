import Joi from 'joi';

export const createVendorSchema = Joi.object({
  businessName: Joi.string()
    .trim()
    .max(100)
    .required()
    .messages({
      'string.max': 'Business name cannot exceed 100 characters',
      'any.required': 'Business name is required',
      'string.empty': 'Business name cannot be empty',
    }),
  businessType: Joi.string()
    .valid('individual', 'business', 'corporation')
    .required()
    .messages({
      'any.required': 'Business type is required',
      'any.only': 'Business type must be "individual", "business", or "corporation"',
    }),
  businessEmail: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid business email address',
      'any.required': 'Business email is required',
      'string.empty': 'Business email cannot be empty',
    }),
  businessPhone: Joi.string()
    .pattern(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/)
    .required()
    .messages({
      'string.pattern.base': 'Please provide a valid phone number (e.g., +1-555-123-4567)',
      'any.required': 'Business phone is required',
      'string.empty': 'Business phone cannot be empty',
    }),
  description: Joi.string()
    .max(1000)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Description cannot exceed 1000 characters',
    }),
  logo: Joi.string()
    .uri()
    .pattern(/\.(jpg|jpeg|png|gif|webp)$/i)
    .optional()
    .allow('')
    .messages({
      'string.uri': 'Logo must be a valid URL',
      'string.pattern.base': 'Logo URL must be an image file (jpg, jpeg, png, gif, or webp)',
    }),
  banner: Joi.string()
    .uri()
    .pattern(/\.(jpg|jpeg|png|gif|webp)$/i)
    .optional()
    .allow('')
    .messages({
      'string.uri': 'Banner must be a valid URL',
      'string.pattern.base': 'Banner URL must be an image file (jpg, jpeg, png, gif, or webp)',
    }),
  website: Joi.string()
    .uri()
    .optional()
    .allow('')
    .messages({
      'string.uri': 'Please provide a valid website URL',
    }),
  taxId: Joi.string()
    .trim()
    .max(50)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Tax ID cannot exceed 50 characters',
    }),
  businessRegistration: Joi.string()
    .trim()
    .max(50)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Business registration cannot exceed 50 characters',
    }),
  bankDetails: Joi.object({
    accountName: Joi.string()
      .trim()
      .max(100)
      .required()
      .messages({
        'string.max': 'Account name cannot exceed 100 characters',
        'any.required': 'Account name is required when providing bank details',
        'string.empty': 'Account name cannot be empty',
      }),
    accountNumber: Joi.string()
      .trim()
      .max(50)
      .required()
      .messages({
        'string.max': 'Account number cannot exceed 50 characters',
        'any.required': 'Account number is required when providing bank details',
        'string.empty': 'Account number cannot be empty',
      }),
    bankName: Joi.string()
      .trim()
      .max(100)
      .required()
      .messages({
        'string.max': 'Bank name cannot exceed 100 characters',
        'any.required': 'Bank name is required when providing bank details',
        'string.empty': 'Bank name cannot be empty',
      }),
    ifscCode: Joi.string()
      .trim()
      .max(20)
      .optional()
      .allow('')
      .messages({
        'string.max': 'IFSC code cannot exceed 20 characters',
      }),
  })
    .optional(),
});

export const updateVendorSchema = Joi.object({
  businessName: Joi.string()
    .trim()
    .max(100)
    .optional()
    .messages({
      'string.max': 'Business name cannot exceed 100 characters',
    }),
  businessType: Joi.string()
    .valid('individual', 'business', 'corporation')
    .optional()
    .messages({
      'any.only': 'Business type must be "individual", "business", or "corporation"',
    }),
  businessEmail: Joi.string()
    .email()
    .optional()
    .messages({
      'string.email': 'Please provide a valid business email address',
    }),
  businessPhone: Joi.string()
    .pattern(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/)
    .optional()
    .messages({
      'string.pattern.base': 'Please provide a valid phone number (e.g., +1-555-123-4567)',
    }),
  description: Joi.string()
    .max(1000)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Description cannot exceed 1000 characters',
    }),
  logo: Joi.string()
    .uri()
    .pattern(/\.(jpg|jpeg|png|gif|webp)$/i)
    .optional()
    .allow('')
    .messages({
      'string.uri': 'Logo must be a valid URL',
      'string.pattern.base': 'Logo URL must be an image file (jpg, jpeg, png, gif, or webp)',
    }),
  banner: Joi.string()
    .uri()
    .pattern(/\.(jpg|jpeg|png|gif|webp)$/i)
    .optional()
    .allow('')
    .messages({
      'string.uri': 'Banner must be a valid URL',
      'string.pattern.base': 'Banner URL must be an image file (jpg, jpeg, png, gif, or webp)',
    }),
  website: Joi.string()
    .uri()
    .optional()
    .allow('')
    .messages({
      'string.uri': 'Please provide a valid website URL',
    }),
  taxId: Joi.string()
    .trim()
    .max(50)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Tax ID cannot exceed 50 characters',
    }),
  businessRegistration: Joi.string()
    .trim()
    .max(50)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Business registration cannot exceed 50 characters',
    }),
  bankDetails: Joi.object({
    accountName: Joi.string()
      .trim()
      .max(100)
      .optional()
      .messages({
        'string.max': 'Account name cannot exceed 100 characters',
      }),
    accountNumber: Joi.string()
      .trim()
      .max(50)
      .optional()
      .messages({
        'string.max': 'Account number cannot exceed 50 characters',
      }),
    bankName: Joi.string()
      .trim()
      .max(100)
      .optional()
      .messages({
        'string.max': 'Bank name cannot exceed 100 characters',
      }),
    ifscCode: Joi.string()
      .trim()
      .max(20)
      .optional()
      .allow('')
      .messages({
        'string.max': 'IFSC code cannot exceed 20 characters',
      }),
  })
    .optional(),
});

export const verifyVendorSchema = Joi.object({
  verificationStatus: Joi.string()
    .valid('verified', 'rejected')
    .required()
    .messages({
      'any.required': 'Verification status is required',
      'any.only': 'Verification status must be "verified" or "rejected"',
    }),
  rejectReason: Joi.string()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Reject reason cannot exceed 500 characters',
    }),
});
