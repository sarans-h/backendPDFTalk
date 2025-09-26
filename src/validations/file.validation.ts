import Joi from 'joi';

export const fileUploadSchema = {
  body: Joi.object().keys({
    description: Joi.string().max(500).optional(),
    tags: Joi.alternatives().try(
      Joi.array().items(Joi.string().trim().max(50)),
      Joi.string().trim().max(50)
    ).optional(),
    spaceId: Joi.string().hex().length(24).optional()
  })
};

export const fileQuerySchema = {
  query: Joi.object().keys({
    page: Joi.string().pattern(/^\d+$/).optional(),
    limit: Joi.string().pattern(/^\d+$/).optional(),
    fileType: Joi.string().valid('pdf', 'doc', 'docx').optional(),
    sortBy: Joi.string().valid('uploadedAt', 'originalName', 'fileSize').optional(),
    sortOrder: Joi.string().valid('asc', 'desc').optional(),
    spaceId: Joi.string().hex().length(24).optional(),
    view: Joi.string().valid('all', 'space', 'unorganized').optional()
  })
};

export const fileParamsSchema = {
  params: Joi.object().keys({
    fileId: Joi.string().hex().length(24).required()
  })
};

export const updateFileMetadataSchema = {
  body: Joi.object().keys({
    description: Joi.string().max(500).optional(),
    tags: Joi.alternatives().try(
      Joi.array().items(Joi.string().trim().max(50)),
      Joi.string().trim().max(50)
    ).optional()
  }).min(1), // At least one field must be provided
  params: Joi.object().keys({
    fileId: Joi.string().hex().length(24).required()
  })
};