import { Router } from 'express';
import {
  listInventory,
  getMaterialById,
  createMaterial,
  updateMaterialDetails,
  adjustStock,
  listTransactions,
} from '../controllers/inventoryController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', listInventory);
router.get('/transactions', listTransactions);
router.get('/:id', getMaterialById);
router.post('/', authorizeRoles('CLUSTER_ADMIN', 'INVENTORY_MANAGER'), createMaterial);
router.put('/:id', authorizeRoles('CLUSTER_ADMIN', 'INVENTORY_MANAGER'), updateMaterialDetails);
router.post(
  '/:id/adjust',
  authorizeRoles('CLUSTER_ADMIN', 'INVENTORY_MANAGER', 'PRODUCTION_SUPERVISOR'),
  adjustStock
);

export default router;
