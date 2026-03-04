import { Router } from 'express';
import {
    addManualExpense,
    addAutoDeduction,
    getTransactionHistory,
    deleteTransaction
} from '../controllers/transaction.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { manualExpenseSchema, autoDeductSchema } from '../schemas/transaction.schema';

const router = Router();
router.use(requireAuth);

router.post('/manual', validate(manualExpenseSchema), addManualExpense);
router.post('/auto-deduct', validate(autoDeductSchema), addAutoDeduction);
router.get('/history', getTransactionHistory);
router.delete('/:id', deleteTransaction);

export default router;
