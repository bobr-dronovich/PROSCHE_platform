import { Router } from 'express';
import * as reviewController from '../controllers/reviewController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

// Создание отзыва доступно авторизованному клиенту
router.post('/', requireAuth, requireRole('USER'), reviewController.createReview);

// Удаление отзыва (модерация) доступно только администратору
router.delete('/:id', requireAuth, requireRole('ADMIN'), reviewController.deleteReview);

export default router;
