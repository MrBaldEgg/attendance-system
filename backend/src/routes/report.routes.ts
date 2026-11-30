import { Router } from 'express';
import { reportController } from '../controllers/report.controller';
import { asyncHandler } from '../utils/asyncHandler';

export const reportRouter = Router();
reportRouter.get('/group/:id/pdf', asyncHandler(reportController.groupPdf));
reportRouter.get('/group/:id', asyncHandler(reportController.group));
reportRouter.get('/student/:id', asyncHandler(reportController.student));