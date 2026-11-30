import { Router } from 'express';
import { studentController } from '../controllers/student.controller';
import { asyncHandler } from '../utils/asyncHandler';

export const studentRouter = Router();
studentRouter.get('/', asyncHandler(studentController.list));
studentRouter.get('/:id', asyncHandler(studentController.getById));
studentRouter.post('/', asyncHandler(studentController.create));
studentRouter.patch('/:id', asyncHandler(studentController.update));
studentRouter.delete('/:id', asyncHandler(studentController.remove));