import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate, requireRole(['ADMIN']));

router.get('/reports', AdminController.getReports);
router.post('/reports/:id/triage', AdminController.triageReport);
router.post('/reports/:id/assign', AdminController.assignReport);
router.get('/dashboard', AdminController.getDashboardStats);
router.get('/users', AdminController.getUsers);
router.get('/audit-logs', AdminController.getAuditLogs);

export default router;
