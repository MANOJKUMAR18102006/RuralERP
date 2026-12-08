import { Router } from 'express';
import { listAuditLogs } from '../controllers/auditController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);
router.use(authorizeRoles('CLUSTER_ADMIN'));

router.get('/', listAuditLogs);

export default router;
