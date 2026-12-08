import { Router } from 'express';
import { getMyCluster, updateMyCluster } from '../controllers/clusterController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/me', getMyCluster);
router.put('/me', authorizeRoles('CLUSTER_ADMIN'), updateMyCluster);

export default router;
