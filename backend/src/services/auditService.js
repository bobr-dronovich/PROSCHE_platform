// Сервис аудита действий пользователей
import { prisma, isPostgresAvailable } from '../config/db.js';
import { mockStore } from '../config/mockDb.js';

export const logAction = async (userId, action, details, ipAddress = null) => {
  if (isPostgresAvailable) {
    try {
      await prisma.auditLog.create({
        data: {
          userId: userId || null,
          action,
          details: typeof details === 'object' ? JSON.stringify(details) : String(details),
          ipAddress: ipAddress || null,
        },
      });
      return;
    } catch (e) {
      // fallback
    }
  }

  mockStore.auditLogs.unshift({
    id: mockStore.auditLogs.length + 1,
    userId: userId || null,
    action,
    details: typeof details === 'object' ? JSON.stringify(details) : String(details),
    ipAddress: ipAddress || '127.0.0.1',
    createdAt: new Date(),
  });
};

export const getAuditLogs = async (limit = 50, page = 1) => {
  if (isPostgresAvailable) {
    try {
      const skip = (page - 1) * limit;
      const [logs, total] = await Promise.all([
        prisma.auditLog.findMany({
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: { user: { select: { id: true, name: true, email: true, role: true } } },
        }),
        prisma.auditLog.count(),
      ]);
      return { logs, total, page, totalPages: Math.ceil(total / limit) };
    } catch (e) {
      // fallback
    }
  }

  const skip = (page - 1) * limit;
  const total = mockStore.auditLogs.length;
  const logs = mockStore.auditLogs.slice(skip, skip + limit).map((log) => {
    const user = mockStore.users.find((u) => u.id === log.userId);
    return {
      ...log,
      user: user ? { id: user.id, name: user.name, email: user.email, role: user.role } : null,
    };
  });

  return { logs, total, page, totalPages: Math.ceil(total / limit) };
};
