import { Router } from 'express';
import * as designerController from '../controllers/designerController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

// Каталог дизайнеров и карточка доступны публично (гости и клиенты могут просматривать)
router.get('/', designerController.getDesigners);
router.get('/:id', designerController.getDesignerById);

// Редактирование профиля доступно только авторизованному дизайнеру
router.patch('/profile', requireAuth, requireRole('DESIGNER', 'ADMIN'), designerController.updateProfile);

export default router;
