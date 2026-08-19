import { Router } from 'express';
import { WardController } from '../controllers/ward.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', WardController.getAll);
router.post('/', authenticate, requireRole(['ADMIN']), WardController.create);

export default router;
