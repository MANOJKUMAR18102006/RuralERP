import { Router } from 'express';
import {
  calculateWages,
  listWageRecords,
  markWagePaid,
} from '../controllers/wageController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', listWageRecords);
router.post('/calculate', authorizeRoles('CLUSTER_ADMIN', 'ACCOUNTANT', 'PRODUCTION_SUPERVISOR'), calculateWages);
router.patch('/:id/pay', authorizeRoles('CLUSTER_ADMIN', 'ACCOUNTANT'), markWagePaid);

export default router;
