// Контроллер администратора
import { prisma, isPostgresAvailable } from '../config/db.js';
import { mockStore } from '../config/mockDb.js';
import * as auditService from '../services/auditService.js';

export const getAuditLogs = async (req, res, next) => {
  try {
    const { limit, page } = req.query;
    const result = await auditService.getAuditLogs(Number(limit) || 50, Number(page) || 1);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    if (isPostgresAvailable) {
      try {
        const users = await prisma.user.findMany({
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            avatarUrl: true,
            createdAt: true,
            _count: { select: { clientOrders: true, designerOrders: true } },
          },
        });
        return res.status(200).json({ success: true, data: users });
      } catch (e) {
        // fallback
      }
    }

    const users = mockStore.users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      avatarUrl: u.avatarUrl,
      createdAt: u.createdAt,
      _count: {
        clientOrders: mockStore.orders.filter((o) => o.clientId === u.id).length,
        designerOrders: mockStore.orders.filter((o) => o.designerId === u.id).length,
      },
    }));

    res.status(200).json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

export const getStats = async (req, res, next) => {
  try {
    if (isPostgresAvailable) {
      try {
        const [usersCount, designersCount, ordersCount, completedOrdersCount, reviewsCount] =
          await Promise.all([
            prisma.user.count(),
            prisma.user.count({ where: { role: 'DESIGNER' } }),
            prisma.order.count(),
            prisma.order.count({ where: { paymentStatus: 'PAID' } }),
            prisma.review.count(),
          ]);

        const paidOrders = await prisma.order.findMany({
          where: { paymentStatus: 'PAID' },
          select: { totalAmount: true, serviceFee: true },
        });

        const totalTurnover = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
        const totalPlatformRevenue = paidOrders.reduce((sum, o) => sum + o.serviceFee, 0);

        return res.status(200).json({
          success: true,
          data: {
            usersCount,
            designersCount,
            ordersCount,
            completedOrdersCount,
            reviewsCount,
            totalTurnover,
            totalPlatformRevenue,
          },
        });
      } catch (e) {
        // fallback
      }
    }

    const usersCount = mockStore.users.length;
    const designersCount = mockStore.users.filter((u) => u.role === 'DESIGNER').length;
    const ordersCount = mockStore.orders.length;
    const paidOrders = mockStore.orders.filter((o) => o.paymentStatus === 'PAID');
    const completedOrdersCount = paidOrders.length;
    const reviewsCount = mockStore.reviews.length;
    const totalTurnover = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalPlatformRevenue = paidOrders.reduce((sum, o) => sum + o.serviceFee, 0);

    res.status(200).json({
      success: true,
      data: {
        usersCount,
        designersCount,
        ordersCount,
        completedOrdersCount,
        reviewsCount,
        totalTurnover,
        totalPlatformRevenue,
      },
    });
  } catch (error) {
    next(error);
  }
};
