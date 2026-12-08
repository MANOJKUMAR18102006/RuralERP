import { Router } from 'express';
import {
  listOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', listOrders);
router.get('/:id', getOrderById);
router.post('/', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR', 'ACCOUNTANT'), createOrder);
router.patch('/:id/status', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'), updateOrderStatus);

export default router;
