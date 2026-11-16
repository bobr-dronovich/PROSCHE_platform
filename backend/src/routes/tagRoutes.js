import { Router } from 'express';
import * as tagController from '../controllers/tagController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

// Получение списка всех доступных тегов (публично)
router.get('/', tagController.getTags);

// Создание тега (только администратор)
router.post('/', requireAuth, requireRole('ADMIN'), tagController.createTag);

export default router;
