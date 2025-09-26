import type { Response } from 'express';
import httpStatus from 'http-status';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { File, type IFile } from '../models';
import type { TypedRequest } from '../types/types';
import logger from '../middleware/logger';
import { ALLOWED_FILE_TYPES } from '../config/multer';

// Interface for file upload request body
interface FileUploadRequestBody {
  description?: string;
  tags?: string[] | string;
  spaceId?: string; // Optional space ID for organizing files
}

// Interface for file query parameters
interface FileQueryParams {
  page?: string;
  limit?: string;
  fileType?: 'pdf' | 'doc' | 'docx';
  sortBy?: 'uploadedAt' | 'originalName' | 'fileSize';
  sortOrder?: 'asc' | 'desc';
  spaceId?: string; // Filter by space ID
  view?: 'all' | 'space' | 'unorganized'; // View type: all files, space-specific, or unorganized
}

/**
 * Upload single or multiple files
 * @param req - Request with files and optional metadata
 * @param res - Response object
 */
export const uploadFiles = async (
  req: TypedRequest<FileUploadRequestBody>,
  res: Response
) => {
  try {
    const userId = req.payload?.userId;
    if (!userId) {
      return res.status(httpStatus.UNAUTHORIZED).json({
        error: 'User not authenticated'
      });
    }

    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res.status(httpStatus.BAD_REQUEST).json({
        error: 'No files uploaded'
      });
    }

    const { description, tags, spaceId } = req.body;
    const uploadedFiles: IFile[] = [];

    // Verify space exists if spaceId is provided
    if (spaceId) {
      const { Space } = await import('../models');
      const space = await Space.findOne({
        _id: spaceId,
        ownerId: userId,
        isActive: true
      });
      
      if (!space) {
        return res.status(httpStatus.BAD_REQUEST).json({
          error: 'Invalid space ID or space not found'
        });
      }
    }

    // Process each uploaded file
    for (const file of files) {
      const fileType = ALLOWED_FILE_TYPES[file.mimetype as keyof typeof ALLOWED_FILE_TYPES];
      
      // Move file from temp directory to user-specific directory
      const uploadsDir = path.join(process.cwd(), 'uploads');
      const userDir = path.join(uploadsDir, userId);
      
      // Create user directory if it doesn't exist
      if (!fs.existsSync(userDir)) {
        fs.mkdirSync(userDir, { recursive: true });
      }
      
      const newFilePath = path.join(userDir, file.filename);
      
      // Move file from temp to user directory
      fs.renameSync(file.path, newFilePath);
      
      const fileDocument = await File.create({
        originalName: file.originalname,
        fileName: file.filename,
        filePath: newFilePath,
        fileSize: file.size,
        mimeType: file.mimetype,
        fileType,
        uploadedBy: userId,
        spaceId: spaceId || undefined,
        description: description || '',
        tags: Array.isArray(tags) ? tags : (tags ? (tags as string).split(',').map((tag: string) => tag.trim()) : [])
      });

      uploadedFiles.push(fileDocument);
      logger.info(`File uploaded: ${file.originalname} by user ${userId}${spaceId ? ` to space ${spaceId}` : ''}`);
    }

    // If files were uploaded to a space, get space information
    let spaceInfo: { id: string; name: string; color: string; icon: string } | null = null;
    if (spaceId) {
      const { Space } = await import('../models');
      const space = await Space.findById(spaceId);
      if (space) {
        spaceInfo = {
          id: space._id.toString(),
          name: space.name,
          color: space.color || '#6B7280',
          icon: space.icon || 'folder'
        };
      }
    }

    res.status(httpStatus.CREATED).json({
      message: `${uploadedFiles.length} file(s) uploaded successfully`,
      files: uploadedFiles.map(file => ({
        id: file._id,
        originalName: file.originalName,
        fileName: file.fileName,
        fileSize: file.fileSize,
        fileType: file.fileType,
        uploadedAt: file.uploadedAt,
        description: file.description,
        tags: file.tags,
        ...(spaceInfo && { space: spaceInfo })
      }))
    });

  } catch (error) {
    logger.error('File upload error:', error);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'File upload failed'
    });
  }
};

/**
 * Get all files for the authenticated user
 * @param req - Request with query parameters for pagination and filtering
 * @param res - Response object
 */
export const getUserFiles = async (
  req: TypedRequest<Record<string, unknown>, FileQueryParams>,
  res: Response
) => {
  try {
    const userId = req.payload?.userId;
    if (!userId) {
      return res.status(httpStatus.UNAUTHORIZED).json({
        error: 'User not authenticated'
      });
    }

    const {
      page = '1',
      limit = '10',
      fileType,
      sortBy = 'uploadedAt',
      sortOrder = 'desc',
      spaceId,
      view = 'all'
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10))); // Max 50 files per page
    const skip = (pageNum - 1) * limitNum;

    // Build filter query
    const filter: any = {
      uploadedBy: userId,
      isActive: true
    };

    if (fileType) {
      filter.fileType = fileType;
    }

    // Handle view types
    if (view === 'space' && spaceId) {
      // Space-specific view
      filter.spaceId = spaceId;
      
      // Verify space exists and belongs to user
      const { Space } = await import('../models');
      const space = await Space.findOne({
        _id: spaceId,
        ownerId: userId,
        isActive: true
      });
      
      if (!space) {
        return res.status(httpStatus.BAD_REQUEST).json({
          error: 'Invalid space ID or space not found'
        });
      }
    } else if (view === 'space' && !spaceId) {
      // Show only files that belong to any space
      filter.spaceId = { $exists: true, $ne: null };
    } else if (view === 'unorganized') {
      // Show only files that don't belong to any space
      filter.$or = [
        { spaceId: { $exists: false } },
        { spaceId: null }
      ];
    } else if (view === 'all') {
      // Show all files (default behavior)
      // No additional filter needed
    }

    // Build sort query
    const sortQuery: any = {};
    sortQuery[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query with pagination and populate space info
    const [files, totalFiles] = await Promise.all([
      File.find(filter)
        .sort(sortQuery)
        .skip(skip)
        .limit(limitNum)
        .populate('spaceId', 'name color icon')
        .select('-filePath'), // Don't expose file path for security
      File.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(totalFiles / limitNum);

    res.status(httpStatus.OK).json({
      files: files.map(file => {
        const fileData: any = {
          id: file._id,
          originalName: file.originalName,
          fileName: file.fileName,
          fileSize: file.fileSize,
          fileType: file.fileType,
          mimeType: file.mimeType,
          uploadedAt: file.uploadedAt,
          tags: file.tags
        };

        // Only include space property if file has a space
        if (file.spaceId) {
          fileData.space = {
            id: (file.spaceId as any)?._id,
            name: (file.spaceId as any)?.name,
            color: (file.spaceId as any)?.color,
            icon: (file.spaceId as any)?.icon
          };
        }

        return fileData;
      }),
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalFiles,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1
      }
    });

  } catch (error) {
    logger.error('Get user files error:', error);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Failed to retrieve files'
    });
  }
};

/**
 * Get file details by ID
 * @param req - Request with file ID parameter
 * @param res - Response object
 */
export const getFileById = async (req: TypedRequest, res: Response) => {
  try {
    const userId = req.payload?.userId;
    const { fileId } = req.params;

    if (!userId) {
      return res.status(httpStatus.UNAUTHORIZED).json({
        error: 'User not authenticated'
      });
    }

    const file = await File.findOne({
      _id: fileId,
      uploadedBy: userId,
      isActive: true
    }).select('-filePath');

    if (!file) {
      return res.status(httpStatus.NOT_FOUND).json({
        error: 'File not found'
      });
    }

    res.status(httpStatus.OK).json({
      file: {
        id: file._id,
        originalName: file.originalName,
        fileName: file.fileName,
        fileSize: file.fileSize,
        fileType: file.fileType,
        mimeType: file.mimeType,
        uploadedAt: file.uploadedAt,
        description: file.description,
        tags: file.tags
      }
    });

  } catch (error) {
    logger.error('Get file by ID error:', error);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Failed to retrieve file'
    });
  }
};

/**
 * Download file by ID
 * @param req - Request with file ID parameter
 * @param res - Response object
 */
export const downloadFile = async (req: TypedRequest, res: Response) => {
  try {
    const userId = req.payload?.userId;
    const { fileId } = req.params;

    if (!userId) {
      return res.status(httpStatus.UNAUTHORIZED).json({
        error: 'User not authenticated'
      });
    }

    const file = await File.findOne({
      _id: fileId,
      uploadedBy: userId,
      isActive: true
    });

    if (!file) {
      return res.status(httpStatus.NOT_FOUND).json({
        error: 'File not found'
      });
    }

    // Check if file exists on disk
    if (!fs.existsSync(file.filePath)) {
      logger.error(`File not found on disk: ${file.filePath}`);
      return res.status(httpStatus.NOT_FOUND).json({
        error: 'File not found on server'
      });
    }

    // Set appropriate headers for file download
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
    res.setHeader('Content-Length', file.fileSize);

    // Stream the file
    const fileStream = fs.createReadStream(file.filePath);
    fileStream.pipe(res);

    logger.info(`File downloaded: ${file.originalName} by user ${userId}`);

  } catch (error) {
    logger.error('File download error:', error);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Failed to download file'
    });
  }
};

/**
 * Update file metadata (description, tags)
 * @param req - Request with file ID and update data
 * @param res - Response object
 */
export const updateFileMetadata = async (
  req: TypedRequest<Pick<FileUploadRequestBody, 'description' | 'tags'>>,
  res: Response
) => {
  try {
    const userId = req.payload?.userId;
    const { fileId } = req.params;
    const { description, tags } = req.body;

    if (!userId) {
      return res.status(httpStatus.UNAUTHORIZED).json({
        error: 'User not authenticated'
      });
    }

    const updateData: any = {};
    if (description !== undefined) updateData.description = description;
    if (tags !== undefined) updateData.tags = Array.isArray(tags) ? tags : (tags ? [tags] : []);

    const file = await File.findOneAndUpdate(
      {
        _id: fileId,
        uploadedBy: userId,
        isActive: true
      },
      updateData,
      { new: true }
    ).select('-filePath');

    if (!file) {
      return res.status(httpStatus.NOT_FOUND).json({
        error: 'File not found'
      });
    }

    res.status(httpStatus.OK).json({
      message: 'File metadata updated successfully',
      file: {
        id: file._id,
        originalName: file.originalName,
        fileName: file.fileName,
        fileSize: file.fileSize,
        fileType: file.fileType,
        mimeType: file.mimeType,
        uploadedAt: file.uploadedAt,
        description: file.description,
        tags: file.tags
      }
    });

  } catch (error) {
    logger.error('Update file metadata error:', error);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Failed to update file metadata'
    });
  }
};

/**
 * Delete file (soft delete)
 * @param req - Request with file ID parameter
 * @param res - Response object
 */
export const deleteFile = async (req: TypedRequest, res: Response) => {
  try {
    const userId = req.payload?.userId;
    const { fileId } = req.params;

    if (!userId) {
      return res.status(httpStatus.UNAUTHORIZED).json({
        error: 'User not authenticated'
      });
    }

    const file = await File.findOneAndUpdate(
      {
        _id: fileId,
        uploadedBy: userId,
        isActive: true
      },
      { isActive: false },
      { new: true }
    );

    if (!file) {
      return res.status(httpStatus.NOT_FOUND).json({
        error: 'File not found'
      });
    }

    logger.info(`File soft deleted: ${file.originalName} by user ${userId}`);

    res.status(httpStatus.OK).json({
      message: 'File deleted successfully'
    });

  } catch (error) {
    logger.error('Delete file error:', error);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Failed to delete file'
    });
  }
};

/**
 * Get file upload statistics for the user
 * @param req - Request object
 * @param res - Response object
 */
export const getFileStats = async (req: TypedRequest, res: Response) => {
  try {
    const userId = req.payload?.userId;

    if (!userId) {
      return res.status(httpStatus.UNAUTHORIZED).json({
        error: 'User not authenticated'
      });
    }

    const stats = await File.aggregate([
      {
        $match: {
          uploadedBy: new mongoose.Types.ObjectId(userId),
          isActive: true
        }
      },
      {
        $group: {
          _id: '$fileType',
          count: { $sum: 1 },
          totalSize: { $sum: '$fileSize' }
        }
      }
    ]);

    const totalFiles = await File.countDocuments({
      uploadedBy: userId,
      isActive: true
    });

    const totalSize = await File.aggregate([
      {
        $match: {
          uploadedBy: new mongoose.Types.ObjectId(userId),
          isActive: true
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$fileSize' }
        }
      }
    ]);

    res.status(httpStatus.OK).json({
      statistics: {
        totalFiles,
        totalSize: totalSize[0]?.total || 0,
        fileTypes: stats.reduce((acc, stat) => {
          acc[stat._id] = {
            count: stat.count,
            size: stat.totalSize
          };
          return acc;
        }, {} as Record<string, { count: number; size: number }>)
      }
    });

  } catch (error) {
    logger.error('Get file stats error:', error);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Failed to retrieve file statistics'
    });
  }
};
