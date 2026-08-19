import { Router } from 'express';
import { ReportController } from '../controllers/report.controller';
import { authenticate, optionalAuthenticate } from '../middlewares/auth.middleware';

const router = Router();

router.get('/map', ReportController.getMapReports);
router.get('/my', authenticate, ReportController.getMyReports);
router.get('/', ReportController.listReports);
router.get('/:id', ReportController.getById);
router.post('/', optionalAuthenticate, ReportController.createReport);
router.post('/:id/interests', authenticate, ReportController.toggleInterest);
router.get('/:id/messages', ReportController.getMessages);
router.post('/:id/messages', authenticate, ReportController.addMessage);
router.post('/:id/confirmation', optionalAuthenticate, ReportController.confirmResolution);

export default router;
