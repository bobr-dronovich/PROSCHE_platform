import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

// Публичные маршруты аутентификации
router.post('/register', authController.register);
router.post('/login', authController.login);

// Защищённый маршрут получения текущего профиля
router.get('/me', requireAuth, authController.getMe);

export default router;
