import { Router } from 'express';
import {
  getFinancialDashboard,
  listPayments,
  recordWagePayment,
  listExpenses,
  createExpense,
  listTransactions,
} from '../controllers/financeController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);
router.use(authorizeRoles('CLUSTER_ADMIN', 'ACCOUNTANT'));

router.get('/dashboard', getFinancialDashboard);
router.get('/payments', listPayments);
router.post('/payments', recordWagePayment);
router.get('/expenses', listExpenses);
router.post('/expenses', createExpense);
router.get('/transactions', listTransactions);

export default router;
