import { Router } from 'express';
import {
  listInspections,
  createInspection,
  listFinishedGoods,
  dispatchOrder,
} from '../controllers/qualityController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/inspections', listInspections);
router.post('/inspections', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'), createInspection);
router.get('/finished-goods', listFinishedGoods);
router.post('/dispatch/:orderId', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR', 'INVENTORY_MANAGER'), dispatchOrder);

export default router;
