import { Router } from 'express';
import isAuth from '../../middleware/isAuth';
import validate from '../../middleware/validate';
import { upload } from '../../config/multer';
import * as fileController from '../../controller/file.controller';
import {
  fileUploadSchema,
  fileQuerySchema,
  fileParamsSchema,
  updateFileMetadataSchema
} from '../../validations/file.validation';

const fileRouter = Router();

// Apply authentication middleware to all file routes
fileRouter.use(isAuth);

// Upload files (single or multiple)
fileRouter.post(
  '/upload',
  (req, res, next) => {
    upload.array('files', 10)(req, res, (err) => {
      if (err) {
        // Handle multer errors gracefully
        const errorMessage = err.message || 'File upload error';
        return res.status(400).json({
          success: false,
          error: errorMessage
        });
      }
      next();
    });
  },
  validate(fileUploadSchema),
  fileController.uploadFiles
);

// Get all files for the authenticated user with pagination and filtering
fileRouter.get(
  '/',
  validate(fileQuerySchema),
  fileController.getUserFiles
);

// Get file statistics
fileRouter.get(
  '/stats',
  fileController.getFileStats
);

// Get specific file details by ID
fileRouter.get(
  '/:fileId',
  validate(fileParamsSchema),
  fileController.getFileById
);

// Download file by ID
fileRouter.get(
  '/:fileId/download',
  validate(fileParamsSchema),
  fileController.downloadFile
);

// Update file metadata (description, tags)
fileRouter.patch(
  '/:fileId',
  validate(updateFileMetadataSchema),
  fileController.updateFileMetadata
);

// Delete file (soft delete)
fileRouter.delete(
  '/:fileId',
  validate(fileParamsSchema),
  fileController.deleteFile
);

export default fileRouter;