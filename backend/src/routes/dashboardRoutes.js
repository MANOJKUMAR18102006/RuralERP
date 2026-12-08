import { Router } from 'express';
import { getAdminDashboard } from '../controllers/dashboardController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);
router.use(authorizeRoles('CLUSTER_ADMIN'));

router.get('/admin', getAdminDashboard);

export default router;
