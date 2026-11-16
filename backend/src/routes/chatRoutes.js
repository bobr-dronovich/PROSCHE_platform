import { Router } from 'express';
import * as chatController from '../controllers/chatController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(requireAuth);

// Получение истории сообщений по ID заказа
router.get('/:orderId/messages', chatController.getMessages);

// Отправка текстового сообщения
router.post('/:orderId/messages', chatController.sendMessage);

// Выставление счёта дизайнером с возможным прикреплением файла проекта
router.post('/:orderId/request-payment', upload.single('file'), chatController.requestPayment);

export default router;
