import { Router } from 'express';
import * as chatController from '../controllers/chatController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { upload, chatImageUpload } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(requireAuth, requireRole('USER', 'DESIGNER'));

// Получение истории сообщений по ID заказа
router.get('/:orderId/messages', chatController.getMessages);

// Отправка текстового сообщения
router.post('/:orderId/messages', chatImageUpload.single('image'), chatController.sendMessage);

// Выставление счёта дизайнером с возможным прикреплением файла проекта
router.post('/:orderId/request-payment', upload.single('file'), chatController.requestPayment);

export default router;
