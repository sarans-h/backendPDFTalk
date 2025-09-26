import Joi from 'joi';

// Schema for creating a new space
export const createSpaceSchema = {
  body: Joi.object().keys({
    name: Joi.string()
      .trim()
      .min(1)
      .max(100)
      .required()
      .messages({
        'string.empty': 'Space name is required',
        'string.min': 'Space name must be at least 1 character long',
        'string.max': 'Space name cannot exceed 100 characters',
        'any.required': 'Space name is required'
      }),
    description: Joi.string()
      .trim()
      .max(500)
      .optional()
      .allow('')
      .messages({
        'string.max': 'Description cannot exceed 500 characters'
      }),
    color: Joi.string()
      .pattern(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
      .optional()
      .messages({
        'string.pattern.base': 'Color must be a valid hex color (e.g., #4F46E5)'
      }),
    icon: Joi.string()
      .trim()
      .max(50)
      .optional()
      .messages({
        'string.max': 'Icon name cannot exceed 50 characters'
      })
  })
};

// Schema for updating space
export const updateSpaceSchema = {
  body: Joi.object().keys({
    name: Joi.string()
      .trim()
      .min(1)
      .max(100)
      .optional()
      .messages({
        'string.empty': 'Space name cannot be empty',
        'string.min': 'Space name must be at least 1 character long',
        'string.max': 'Space name cannot exceed 100 characters'
      }),
    description: Joi.string()
      .trim()
      .max(500)
      .optional()
      .allow('')
      .messages({
        'string.max': 'Description cannot exceed 500 characters'
      }),
    color: Joi.string()
      .pattern(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
      .optional()
      .messages({
        'string.pattern.base': 'Color must be a valid hex color (e.g., #4F46E5)'
      }),
    icon: Joi.string()
      .trim()
      .max(50)
      .optional()
      .messages({
        'string.max': 'Icon name cannot exceed 50 characters'
      })
  }).min(1),
  params: Joi.object().keys({
    spaceId: Joi.string()
      .hex()
      .length(24)
      .required()
      .messages({
        'string.hex': 'Invalid space ID format',
        'any.required': 'Space ID is required'
      })
  })
};

// Schema for space query parameters
export const spaceQuerySchema = {
  query: Joi.object().keys({
    page: Joi.string()
      .pattern(/^\d+$/)
      .optional()
      .messages({
        'string.pattern.base': 'Page must be a positive number'
      }),
    limit: Joi.string()
      .pattern(/^\d+$/)
      .optional()
      .messages({
        'string.pattern.base': 'Limit must be a positive number'
      }),
    search: Joi.string()
      .trim()
      .max(100)
      .optional()
      .messages({
        'string.max': 'Search query cannot exceed 100 characters'
      }),
    sortBy: Joi.string()
      .valid('name', 'createdAt', 'updatedAt')
      .optional()
      .messages({
        'any.only': 'Sort by must be one of: name, createdAt, updatedAt'
      }),
    sortOrder: Joi.string()
      .valid('asc', 'desc')
      .optional()
      .messages({
        'any.only': 'Sort order must be either asc or desc'
      })
  })
};

// Schema for space params (space ID)
export const spaceParamsSchema = {
  params: Joi.object().keys({
    spaceId: Joi.string()
      .hex()
      .length(24)
      .required()
      .messages({
        'string.hex': 'Invalid space ID format',
        'any.required': 'Space ID is required'
      })
  })
};

// Schema for space files query
export const spaceFilesQuerySchema = {
  params: Joi.object().keys({
    spaceId: Joi.string()
      .hex()
      .length(24)
      .required()
      .messages({
        'string.hex': 'Invalid space ID format',
        'any.required': 'Space ID is required'
      })
  }),
  query: Joi.object().keys({
    page: Joi.string()
      .pattern(/^\d+$/)
      .optional()
      .messages({
        'string.pattern.base': 'Page must be a positive number'
      }),
    limit: Joi.string()
      .pattern(/^\d+$/)
      .optional()
      .messages({
        'string.pattern.base': 'Limit must be a positive number'
      }),
    fileType: Joi.string()
      .valid('pdf', 'doc', 'docx')
      .optional()
      .messages({
        'any.only': 'File type must be one of: pdf, doc, docx'
      })
  })
};