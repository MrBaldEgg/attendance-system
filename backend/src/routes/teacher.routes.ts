import { Router } from 'express';
import { teacherController } from '../controllers/teacher.controller';
import { asyncHandler } from '../utils/asyncHandler';

export const teacherRouter = Router();
teacherRouter.get('/', asyncHandler(teacherController.list));
teacherRouter.get('/:id', asyncHandler(teacherController.getById));
teacherRouter.post('/', asyncHandler(teacherController.create));
teacherRouter.patch('/:id', asyncHandler(teacherController.update));
teacherRouter.delete('/:id', asyncHandler(teacherController.remove));