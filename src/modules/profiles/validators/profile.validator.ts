import Joi from 'joi';

export const createProfileSchema = Joi.object({
  phone: Joi.string()
    .pattern(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/)
    .optional()
    .messages({
      'string.pattern.base': 'Please provide a valid phone number (e.g., +1-555-123-4567)',
    }),
  avatar: Joi.string()
    .uri()
    .pattern(/\.(jpg|jpeg|png|gif|webp)$/i)
    .optional()
    .messages({
      'string.uri': 'Avatar must be a valid URL',
      'string.pattern.base': 'Avatar URL must be an image file (jpg, jpeg, png, gif, or webp)',
    }),
  bio: Joi.string().max(500).optional().messages({
    'string.max': 'Bio cannot exceed 500 characters',
  }),
  socialLinks: Joi.object({
    facebook: Joi.string()
      .uri()
      .pattern(/facebook\.com/)
      .optional()
      .messages({
        'string.uri': 'Facebook must be a valid URL',
        'string.pattern.base': 'Please provide a valid Facebook URL',
      }),
    twitter: Joi.string()
      .uri()
      .pattern(/twitter\.com/)
      .optional()
      .messages({
        'string.uri': 'Twitter must be a valid URL',
        'string.pattern.base': 'Please provide a valid Twitter URL',
      }),
    instagram: Joi.string()
      .uri()
      .pattern(/instagram\.com/)
      .optional()
      .messages({
        'string.uri': 'Instagram must be a valid URL',
        'string.pattern.base': 'Please provide a valid Instagram URL',
      }),
    linkedin: Joi.string()
      .uri()
      .pattern(/linkedin\.com/)
      .optional()
      .messages({
        'string.uri': 'LinkedIn must be a valid URL',
        'string.pattern.base': 'Please provide a valid LinkedIn URL',
      }),
  }).optional(),
  preferences: Joi.object({
    newsletter: Joi.boolean().optional().messages({
      'boolean.base': 'Newsletter preference must be true or false',
    }),
    notifications: Joi.boolean().optional().messages({
      'boolean.base': 'Notifications preference must be true or false',
    }),
    smsNotifications: Joi.boolean().optional().messages({
      'boolean.base': 'SMS notifications preference must be true or false',
    }),
    emailNotifications: Joi.boolean().optional().messages({
      'boolean.base': 'Email notifications preference must be true or false',
    }),
  }).optional(),
  language: Joi.string()
    .valid('en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'ko')
    .optional()
    .messages({
      'any.only':
        'Language must be one of: en, es, fr, de, it, pt, ru, zh, ja, ko',
    }),
  timezone: Joi.string().optional().messages({
    'string.base': 'Timezone must be a valid string',
  }),
});

export const updateProfileSchema = Joi.object({
  phone: Joi.string()
    .pattern(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/)
    .optional()
    .allow('')
    .messages({
      'string.pattern.base': 'Please provide a valid phone number (e.g., +1-555-123-4567)',
    }),
  avatar: Joi.string()
    .uri()
    .pattern(/\.(jpg|jpeg|png|gif|webp)$/i)
    .optional()
    .allow('')
    .messages({
      'string.uri': 'Avatar must be a valid URL',
      'string.pattern.base': 'Avatar URL must be an image file (jpg, jpeg, png, gif, or webp)',
    }),
  bio: Joi.string()
    .max(500)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Bio cannot exceed 500 characters',
    }),
  socialLinks: Joi.object({
    facebook: Joi.string()
      .uri()
      .pattern(/facebook\.com/)
      .optional()
      .allow('')
      .messages({
        'string.uri': 'Facebook must be a valid URL',
        'string.pattern.base': 'Please provide a valid Facebook URL',
      }),
    twitter: Joi.string()
      .uri()
      .pattern(/twitter\.com/)
      .optional()
      .allow('')
      .messages({
        'string.uri': 'Twitter must be a valid URL',
        'string.pattern.base': 'Please provide a valid Twitter URL',
      }),
    instagram: Joi.string()
      .uri()
      .pattern(/instagram\.com/)
      .optional()
      .allow('')
      .messages({
        'string.uri': 'Instagram must be a valid URL',
        'string.pattern.base': 'Please provide a valid Instagram URL',
      }),
    linkedin: Joi.string()
      .uri()
      .pattern(/linkedin\.com/)
      .optional()
      .allow('')
      .messages({
        'string.uri': 'LinkedIn must be a valid URL',
        'string.pattern.base': 'Please provide a valid LinkedIn URL',
      }),
  }).optional(),
  preferences: Joi.object({
    newsletter: Joi.boolean().optional().messages({
      'boolean.base': 'Newsletter preference must be true or false',
    }),
    notifications: Joi.boolean().optional().messages({
      'boolean.base': 'Notifications preference must be true or false',
    }),
    smsNotifications: Joi.boolean().optional().messages({
      'boolean.base': 'SMS notifications preference must be true or false',
    }),
    emailNotifications: Joi.boolean().optional().messages({
      'boolean.base': 'Email notifications preference must be true or false',
    }),
  }).optional(),
  language: Joi.string()
    .valid('en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'ko')
    .optional()
    .messages({
      'any.only':
        'Language must be one of: en, es, fr, de, it, pt, ru, zh, ja, ko',
    }),
  timezone: Joi.string().optional().messages({
    'string.base': 'Timezone must be a valid string',
  }),
});
