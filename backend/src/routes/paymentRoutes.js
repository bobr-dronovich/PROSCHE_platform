import { Router } from 'express';
import * as paymentController from '../controllers/paymentController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.get('/demo-card', paymentController.getDemoCard);

// Проведение оплаты заказа
router.post('/orders/:orderId/pay', requireAuth, requireRole('USER'), paymentController.payOrder);

export default router;
