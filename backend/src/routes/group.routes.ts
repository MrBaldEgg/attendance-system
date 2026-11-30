import { Router } from 'express';
import { groupController } from '../controllers/group.controller';
import { asyncHandler } from '../utils/asyncHandler';

export const groupRouter = Router();

groupRouter.get('/',    asyncHandler(groupController.list));
groupRouter.get('/:id', asyncHandler(groupController.getById));
groupRouter.post('/',   asyncHandler(groupController.create));
groupRouter.patch('/:id', asyncHandler(groupController.update));
groupRouter.delete('/:id', asyncHandler(groupController.remove));