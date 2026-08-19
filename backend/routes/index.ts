import { Router } from 'express';
import authRoutes from './auth.routes';
import categoryRoutes from './category.routes';
import wardRoutes from './ward.routes';
import reportRoutes from './report.routes';
import staffRoutes from './staff.routes';
import adminRoutes from './admin.routes';
import dashboardRoutes from './dashboard.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/wards', wardRoutes);
router.use('/reports', reportRoutes);
router.use('/staff', staffRoutes);
router.use('/admin', adminRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
