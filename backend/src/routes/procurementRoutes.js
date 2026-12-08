import { Router } from 'express';
import {
  listSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  listPurchaseOrders,
  getPurchaseOrderById,
  createPurchaseOrder,
  receivePurchaseOrder,
} from '../controllers/procurementController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/suppliers', listSuppliers);
router.post('/suppliers', authorizeRoles('CLUSTER_ADMIN', 'INVENTORY_MANAGER'), createSupplier);
router.put('/suppliers/:id', authorizeRoles('CLUSTER_ADMIN', 'INVENTORY_MANAGER'), updateSupplier);
router.delete('/suppliers/:id', authorizeRoles('CLUSTER_ADMIN'), deleteSupplier);

router.get('/purchase-orders', listPurchaseOrders);
router.get('/purchase-orders/:id', getPurchaseOrderById);
router.post(
  '/purchase-orders',
  authorizeRoles('CLUSTER_ADMIN', 'INVENTORY_MANAGER'),
  createPurchaseOrder
);
router.post(
  '/purchase-orders/:id/receive',
  authorizeRoles('CLUSTER_ADMIN', 'INVENTORY_MANAGER'),
  receivePurchaseOrder
);

export default router;
