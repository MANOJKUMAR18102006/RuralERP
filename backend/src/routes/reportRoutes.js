import { Router } from 'express';
import { getReport } from '../controllers/reportController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);
router.use(authorizeRoles('CLUSTER_ADMIN', 'ACCOUNTANT', 'PRODUCTION_SUPERVISOR', 'INVENTORY_MANAGER'));

router.get('/', getReport);

export default router;
