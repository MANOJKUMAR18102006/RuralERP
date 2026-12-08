import { Router } from 'express';
import {
  listPlans,
  createPlan,
  updatePlanStatus,
  listTasks,
  createTask,
  updateTaskProgress,
  approveTask,
  reassignTask,
  getProductionTracking,
} from '../controllers/productionController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/tracking', getProductionTracking);
router.get('/plans', listPlans);
router.post('/plans', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'), createPlan);
router.patch('/plans/:id/status', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'), updatePlanStatus);

router.get('/tasks', listTasks);
router.post('/tasks', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'), createTask);
router.patch('/tasks/:id/progress', updateTaskProgress);
router.patch('/tasks/:id/approve', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'), approveTask);
router.patch('/tasks/:id/reassign', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'), reassignTask);

export default router;
