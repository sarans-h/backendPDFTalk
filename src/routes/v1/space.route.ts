import { Router } from 'express';
import isAuth from '../../middleware/isAuth';
import validate from '../../middleware/validate';
import * as spaceController from '../../controller/space.controller';
import {
  createSpaceSchema,
  updateSpaceSchema,
  spaceQuerySchema,
  spaceParamsSchema,
  spaceFilesQuerySchema
} from '../../validations/space.validation';

const spaceRouter = Router();

// Apply authentication middleware to all space routes
spaceRouter.use(isAuth);

// Create a new space
spaceRouter.post(
  '/',
  validate(createSpaceSchema),
  spaceController.createSpace
);

// Get all spaces for authenticated user
spaceRouter.get(
  '/',
  validate(spaceQuerySchema),
  spaceController.getUserSpaces
);

// Get specific space by ID
spaceRouter.get(
  '/:spaceId',
  validate(spaceParamsSchema),
  spaceController.getSpaceById
);

// Update space
spaceRouter.put(
  '/:spaceId',
  validate(updateSpaceSchema),
  spaceController.updateSpace
);

// Delete space (soft delete)
spaceRouter.delete(
  '/:spaceId',
  validate(spaceParamsSchema),
  spaceController.deleteSpace
);

// Get files in a specific space
spaceRouter.get(
  '/:spaceId/files',
  validate(spaceFilesQuerySchema),
  spaceController.getSpaceFiles
);

export default spaceRouter;