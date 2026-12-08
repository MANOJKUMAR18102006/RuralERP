import { Router } from 'express';
import {
  listCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
} from '../controllers/customerController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', listCustomers);
router.get('/:id', getCustomerById);
router.post('/', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR', 'ACCOUNTANT'), createCustomer);
router.put('/:id', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR', 'ACCOUNTANT'), updateCustomer);

export default router;
