import { Router } from 'express';
import {
  getDemandForecast,
  getMaterialPrediction,
  getProductionOptimization,
  approveOptimization,
  getDelayPrediction,
  askAssistant,
} from '../controllers/aiController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);
router.use(
  authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR', 'INVENTORY_MANAGER', 'ACCOUNTANT')
);

router.get('/demand-forecast', getDemandForecast);
router.get('/material-prediction', getMaterialPrediction);
router.get('/production-optimization', getProductionOptimization);
router.post(
  '/approve-optimization',
  authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'),
  approveOptimization
);
router.get('/delay-prediction', getDelayPrediction);
router.post('/assistant', askAssistant);

export default router;
