import { Router } from 'express';
import * as designerController from '../controllers/designerController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { profileImageUpload } from '../middleware/uploadMiddleware.js';

const router = Router();

// Каталог дизайнеров и карточка доступны публично (гости и клиенты могут просматривать)
router.get('/', designerController.getDesigners);
router.get('/:id', designerController.getDesignerById);

// Редактирование профиля доступно только авторизованному дизайнеру
router.patch(
  '/profile',
  requireAuth,
  requireRole('DESIGNER', 'ADMIN'),
  profileImageUpload.fields([{ name: 'avatar', maxCount: 1 }, { name: 'banner', maxCount: 1 }]),
  designerController.updateProfile
);

export default router;
