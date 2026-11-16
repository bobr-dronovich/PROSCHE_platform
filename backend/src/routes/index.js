import { Router } from 'express';
import authRoutes from './authRoutes.js';
import orderRoutes from './orderRoutes.js';
import designerRoutes from './designerRoutes.js';
import chatRoutes from './chatRoutes.js';
import paymentRoutes from './paymentRoutes.js';
import reviewRoutes from './reviewRoutes.js';
import tagRoutes from './tagRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = Router();

// Монтирование подмаршрутов согласно ТЗ
router.use('/auth', authRoutes);
router.use('/orders', orderRoutes);
router.use('/designers', designerRoutes);
router.use('/chat', chatRoutes);
router.use('/payments', paymentRoutes);
router.use('/reviews', reviewRoutes);
router.use('/tags', tagRoutes);
router.use('/admin', adminRoutes);

export default router;
