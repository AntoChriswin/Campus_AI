import { Router } from 'express';
import { placeOrder, getOrderHistory, cancelOrder } from '../controllers/order.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { placeOrderSchema } from '../schemas/canteen.schema';

const router = Router();
router.use(requireAuth);

router.post('/', validate(placeOrderSchema), placeOrder);
router.get('/history', getOrderHistory);
router.patch('/:id/cancel', cancelOrder);

export default router;
