import { Router } from 'express';
import { lessonController } from '../controllers/lesson.controller';
import { asyncHandler } from '../utils/asyncHandler';

export const lessonRouter = Router();
lessonRouter.get('/', asyncHandler(lessonController.list));
lessonRouter.get('/:id', asyncHandler(lessonController.getById));
lessonRouter.post('/', asyncHandler(lessonController.create));
lessonRouter.patch('/:id', asyncHandler(lessonController.update));
lessonRouter.delete('/:id', asyncHandler(lessonController.remove));