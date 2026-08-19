import { Router } from 'express';
import { CategoryController } from '../controllers/category.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', CategoryController.getAll);
router.post('/', authenticate, requireRole(['ADMIN']), CategoryController.create);

export default router;
