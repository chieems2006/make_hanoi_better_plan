import { Router } from 'express';
import { StaffController } from '../controllers/staff.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate, requireRole(['STAFF', 'ADMIN']));

router.get('/reports', StaffController.getTasks);
router.post('/reports/:id/start', StaffController.startProcessing);
router.post('/reports/:id/progress', StaffController.updateProgress);
router.post('/reports/:id/resolution', StaffController.resolveReport);

export default router;
