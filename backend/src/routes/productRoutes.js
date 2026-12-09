import { Router } from 'express';
import {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', listProducts);
router.get('/:id', getProductById);
router.post('/', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'), createProduct);
router.put('/:id', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'), updateProduct);
router.delete('/:id', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'), deleteProduct);

export default router;
