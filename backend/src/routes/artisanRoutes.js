import { Router } from 'express';
import {
  listArtisans,
  getArtisanById,
  createArtisan,
  updateArtisan,
  getMyArtisanDashboard,
} from '../controllers/artisanController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/my-dashboard', authorizeRoles('ARTISAN'), getMyArtisanDashboard);
router.get('/', listArtisans);
router.get('/:id', getArtisanById);
router.post('/', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'), createArtisan);
router.put('/:id', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'), updateArtisan);

export default router;
