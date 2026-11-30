import { Router } from 'express';
import { reportController } from '../controllers/report.controller';
import { asyncHandler } from '../utils/asyncHandler';

export const reportRouter = Router();
reportRouter.get('/student/:id', asyncHandler(reportController.student));
reportRouter.get('/group/:id', asyncHandler(reportController.group));