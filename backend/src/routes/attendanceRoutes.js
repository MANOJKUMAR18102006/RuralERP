import { Router } from 'express';
import {
  listAttendance,
  markAttendance,
  getMonthlySummary,
} from '../controllers/attendanceController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', listAttendance);
router.get('/summary', getMonthlySummary);
router.post('/', authorizeRoles('CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'), markAttendance);

export default router;
