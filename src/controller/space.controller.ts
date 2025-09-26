import type { Response } from 'express';
import httpStatus from 'http-status';
import { Space, File } from '../models';
import type { TypedRequest } from '../types/types';
import logger from '../middleware/logger';

// Interface for space creation request body
interface SpaceCreateRequestBody {
  name: string;
  description?: string;
  color?: string;
  icon?: string;
}

// Interface for space query parameters
interface SpaceQueryParams {
  page?: string;
  limit?: string;
  search?: string;
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}



// Interface for space files query
interface SpaceFilesQueryParams {
  page?: string;
  limit?: string;
  fileType?: 'pdf' | 'doc' | 'docx';
}

/**
 * Create a new space
 */
export const createSpace = async (
  req: TypedRequest<SpaceCreateRequestBody>,
  res: Response
): Promise<void> => {
  try {
    const { name, description = '', color = '#6B7280', icon = 'folder' } = req.body;
    const userId = req.payload?.userId;

    if (!userId) {
      res.status(httpStatus.UNAUTHORIZED).json({
        error: 'Authentication required'
      });
      return;
    }

    // Check if space name already exists for this user
    const existingSpace = await Space.findOne({
      name: name?.trim(),
      ownerId: userId,
      isActive: true
    });

    if (existingSpace) {
      res.status(httpStatus.CONFLICT).json({
        error: 'A space with this name already exists'
      });
      return;
    }

    // Create the space
    const space = await Space.create({
      name: name?.trim(),
      description: description?.trim(),
      color: color || '#6B7280',
      icon: icon || 'folder',
      ownerId: userId
    });

    logger.info(`Space created: ${space.name} by user ${userId}`);

    res.status(httpStatus.CREATED).json({
      message: 'Space created successfully',
      space: {
        id: space._id,
        name: space.name,
        description: space.description,
        color: space.color,
        icon: space.icon,
        ownerId: space.ownerId,
        fileCount: 0,
        createdAt: space.createdAt,
        updatedAt: space.updatedAt
      }
    });
  } catch (error) {
    logger.error('Create space error:', error);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Failed to create space'
    });
  }
};

/**
 * Get user's spaces with pagination and search
 */
export const getUserSpaces = async (
  req: TypedRequest<{}, SpaceQueryParams>,
  res: Response
): Promise<void> => {
  try {
    const userId = req.payload?.userId;

    if (!userId) {
      res.status(httpStatus.UNAUTHORIZED).json({
        error: 'Authentication required'
      });
      return;
    }

    const {
      page = '1',
      limit = '10',
      search = '',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Build query
    const query: any = {
      ownerId: userId,
      isActive: true
    };

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    // Build sort object
    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Get spaces with pagination
    const spaces = await Space.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limitNum)
      .lean();

    const totalSpaces = await Space.countDocuments(query);

    // Transform spaces for response
    const transformedSpaces = [];
    for (const space of spaces) {
      transformedSpaces.push({
        id: space._id,
        name: space.name,
        description: space.description,
        color: space.color,
        icon: space.icon,
        ownerId: space.ownerId,
        fileCount: 0, // TODO: Implement actual file count
        createdAt: space.createdAt,
        updatedAt: space.updatedAt
      });
    }

    res.json({
      spaces: transformedSpaces,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalSpaces / limitNum),
        totalSpaces,
        hasNext: pageNum < Math.ceil(totalSpaces / limitNum),
        hasPrev: pageNum > 1
      }
    });
  } catch (error) {
    logger.error('Get user spaces error:', error);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Failed to retrieve spaces'
    });
  }
};

/**
 * Get space by ID
 */
export const getSpaceById = async (
  req: TypedRequest,
  res: Response
): Promise<void> => {
  try {
    const { spaceId } = req.params;
    const userId = req.payload?.userId;

    if (!userId) {
      res.status(httpStatus.UNAUTHORIZED).json({
        error: 'Authentication required'
      });
      return;
    }

    // First check if space exists at all
    const spaceExists = await Space.findOne({
      _id: spaceId,
      isActive: true
    });

    if (!spaceExists) {
      res.status(httpStatus.NOT_FOUND).json({
        error: 'Space not found'
      });
      return;
    }

    // Then check if it belongs to the user
    if (spaceExists.ownerId.toString() !== userId) {
      res.status(httpStatus.FORBIDDEN).json({
        error: 'Access denied - not your space'
      });
      return;
    }

    const space = spaceExists;

    res.json({
      space: {
        id: space._id,
        name: space.name,
        description: space.description,
        color: space.color,
        icon: space.icon,
        ownerId: space.ownerId,
        fileCount: 0, // TODO: Implement actual file count
        createdAt: space.createdAt,
        updatedAt: space.updatedAt
      }
    });
  } catch (error) {
    logger.error('Get space by ID error:', error);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Failed to retrieve space'
    });
  }
};

/**
 * Update space
 */
export const updateSpace = async (
  req: TypedRequest<Partial<SpaceCreateRequestBody>>,
  res: Response
): Promise<void> => {
  try {
    const { spaceId } = req.params;
    const userId = req.payload?.userId;
    const updateData = req.body;

    if (!userId) {
      res.status(httpStatus.UNAUTHORIZED).json({
        error: 'Authentication required'
      });
      return;
    }

    // First check if space exists at all
    const spaceExists = await Space.findOne({
      _id: spaceId,
      isActive: true
    });

    if (!spaceExists) {
      res.status(httpStatus.NOT_FOUND).json({
        error: 'Space not found'
      });
      return;
    }

    // Then check if it belongs to the user
    if (spaceExists.ownerId.toString() !== userId) {
      res.status(httpStatus.FORBIDDEN).json({
        error: 'Access denied - not your space'
      });
      return;
    }

    const space = spaceExists;

    // Check for duplicate name if name is being updated
    if (updateData.name && updateData.name !== space.name) {
      const existingSpace = await Space.findOne({
        name: updateData.name.trim(),
        ownerId: userId,
        isActive: true,
        _id: { $ne: spaceId }
      });

      if (existingSpace) {
        res.status(httpStatus.CONFLICT).json({
          error: 'A space with this name already exists'
        });
        return;
      }
    }

    // Update the space
    const updatedSpace = await Space.findByIdAndUpdate(
      spaceId,
      { 
        ...updateData,
        name: updateData.name?.trim(),
        description: updateData.description?.trim()
      },
      { new: true, runValidators: true }
    );

    if (!updatedSpace) {
      res.status(httpStatus.NOT_FOUND).json({
        error: 'Space not found'
      });
      return;
    }

    res.json({
      message: 'Space updated successfully',
      space: {
        id: updatedSpace._id,
        name: updatedSpace.name,
        description: updatedSpace.description,
        color: updatedSpace.color,
        icon: updatedSpace.icon,
        ownerId: updatedSpace.ownerId,
        fileCount: 0, // TODO: Implement actual file count
        createdAt: updatedSpace.createdAt,
        updatedAt: updatedSpace.updatedAt
      }
    });
  } catch (error) {
    logger.error('Update space error:', error);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Failed to update space'
    });
  }
};

/**
 * Delete space
 */
export const deleteSpace = async (
  req: TypedRequest,
  res: Response
): Promise<void> => {
  try {
    const { spaceId } = req.params;
    const userId = req.payload?.userId;

    if (!userId) {
      res.status(httpStatus.UNAUTHORIZED).json({
        error: 'Authentication required'
      });
      return;
    }

    // First check if space exists at all
    const spaceExists = await Space.findOne({
      _id: spaceId,
      isActive: true
    });

    if (!spaceExists) {
      res.status(httpStatus.NOT_FOUND).json({
        error: 'Space not found'
      });
      return;
    }

    // Then check if it belongs to the user
    if (spaceExists.ownerId.toString() !== userId) {
      res.status(httpStatus.FORBIDDEN).json({
        error: 'Access denied - not your space'
      });
      return;
    }

    const space = spaceExists;

    // Move all files in this space to unorganized (remove spaceId)
    await File.updateMany(
      { spaceId: spaceId },
      { $unset: { spaceId: 1 } }
    );

    // Hard delete the space
    await Space.findByIdAndDelete(spaceId);

    logger.info(`Space deleted: ${space.name} by user ${userId}`);

    res.json({
      message: 'Space deleted successfully'
    });
  } catch (error) {
    logger.error('Delete space error:', error);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Failed to delete space'
    });
  }
};

/**
 * Get files in a specific space
 */
export const getSpaceFiles = async (
  req: TypedRequest<{}, SpaceFilesQueryParams>,
  res: Response
): Promise<void> => {
  try {
    const { spaceId } = req.params;
    const userId = req.payload?.userId;

    if (!userId) {
      res.status(httpStatus.UNAUTHORIZED).json({
        error: 'Authentication required'
      });
      return;
    }

    const {
      page = '1',
      limit = '10',
      fileType
    } = req.query;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // First check if space exists at all
    const spaceExists = await Space.findOne({
      _id: spaceId,
      isActive: true
    });

    if (!spaceExists) {
      res.status(httpStatus.NOT_FOUND).json({
        error: 'Space not found'
      });
      return;
    }

    // Then check if it belongs to the user
    if (spaceExists.ownerId.toString() !== userId) {
      res.status(httpStatus.FORBIDDEN).json({
        error: 'Access denied - not your space'
      });
      return;
    }

    const space = spaceExists;

    // Build file query
    const query: any = {
      spaceId: spaceId,
      uploadedBy: userId
    };

    if (fileType) {
      query.fileType = fileType;
    }

    // Get files with pagination
    const files = await File.find(query)
      .sort({ uploadedAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .select('-filePath') // Don't expose file paths
      .lean();

    const totalFiles = await File.countDocuments(query);

    // Transform files to match expected response format
    const transformedFiles = [];
    for (const file of files) {
      transformedFiles.push({
        id: file._id,
        originalName: file.originalName,
        fileName: file.fileName,
        fileSize: file.fileSize,
        fileType: file.fileType,
        description: file.description,
        tags: file.tags,
        uploadedAt: file.uploadedAt
      });
    }

    res.json({
      files: transformedFiles,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalFiles / limitNum),
        totalFiles,
        hasNext: pageNum < Math.ceil(totalFiles / limitNum),
        hasPrev: pageNum > 1
      },
      space: {
        id: space._id,
        name: space.name,
        color: space.color,
        icon: space.icon
      }
    });
  } catch (error) {
    logger.error('Get space files error:', error);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Failed to retrieve space files'
    });
  }
};