import { Router } from 'express';
import * as paymentController from '../controllers/paymentController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

// Получение реквизитов демо-карты для тестирования оплаты
router.get('/demo-card', paymentController.getDemoCard);

// Проведение оплаты заказа
router.post('/orders/:orderId/pay', requireAuth, paymentController.payOrder);

export default router;
