// Сервис оплаты проектов
import { prisma, isPostgresAvailable } from '../config/db.js';
import { mockStore } from '../config/mockDb.js';
import { logAction } from './auditService.js';

export const DEMO_CARD = {
  cardNumber: '4242 •••• •••• 4242',
  expiry: '12/28',
  cvv: '777',
  cardHolder: 'VALENTIN KONDRATEV',
};

export const processOrderPayment = async (orderId, paymentData, user) => {
  const numId = Number(orderId);
  const transactionId = 'TX-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7).toUpperCase();

  if (isPostgresAvailable) {
    try {
      const order = await prisma.order.findUnique({
        where: { id: numId },
        include: { files: true, designer: { include: { designerProfile: true } } },
      });

      if (!order) {
        const error = new Error('Заказ не найден');
        error.status = 404;
        throw error;
      }

      if (order.clientId !== user.id && user.role !== 'ADMIN') {
        const error = new Error('Только заказчик проекта может совершить оплату');
        error.status = 403;
        throw error;
      }

      if (order.paymentStatus === 'PAID') {
        const error = new Error('Этот заказ уже был оплачен ранее');
        error.status = 400;
        throw error;
      }

      const result = await prisma.$transaction(async (tx) => {
        const updatedOrder = await tx.order.update({
          where: { id: numId },
          data: { paymentStatus: 'PAID', status: 'COMPLETED', paidAt: new Date() },
        });

        // Разблокировка файлов!
        await tx.orderFile.updateMany({
          where: { orderId: numId },
          data: { isLocked: false },
        });

        if (order.designer.designerProfile) {
          await tx.designerProfile.update({
            where: { id: order.designer.designerProfile.id },
            data: { completedOrdersCount: { increment: 1 } },
          });
        }

        const confirmationMessage = await tx.message.create({
          data: {
            orderId: numId,
            senderId: user.id,
            content: `🎉 Оплата на сумму ${order.totalAmount.toLocaleString()} ₸ подтверждена! Все файлы макетов разблокированы для скачивания.`,
            type: 'PAYMENT_SUCCESS',
            meta: JSON.stringify({
              transactionId,
              amountPaid: order.totalAmount,
              serviceFee: order.serviceFee,
              cardLast4: '4242',
            }),
          },
          include: { sender: { select: { id: true, name: true, role: true, avatarUrl: true } } },
        });

        return { order: updatedOrder, confirmationMessage };
      });

      await logAction(user.id, 'PAYMENT_SUCCESS', `Оплачен заказ #${numId} (Сумма: ${order.totalAmount} ₸, транзакция ${transactionId})`);
      return { success: true, transactionId, message: 'Оплата успешно завершена! Файлы проекта разблокированы.', order: result.order };
    } catch (e) {
      if (e.status) throw e;
    }
  }

  // Fallback Mock Store
  const order = mockStore.orders.find((o) => o.id === numId);
  if (!order) {
    const error = new Error('Заказ не найден');
    error.status = 404;
    throw error;
  }
  if (order.clientId !== user.id && user.role !== 'ADMIN') {
    const error = new Error('Только заказчик проекта может совершить оплату');
    error.status = 403;
    throw error;
  }
  if (order.paymentStatus === 'PAID') {
    const error = new Error('Этот заказ уже был оплачен ранее');
    error.status = 400;
    throw error;
  }

  order.paymentStatus = 'PAID';
  order.status = 'COMPLETED';
  order.paidAt = new Date();

  // Разблокировка всех прикрепленных файлов заказа
  mockStore.orderFiles.filter((f) => f.orderId === numId).forEach((f) => {
    f.isLocked = false;
  });

  // Увеличение счётчика выполненных заказов
  const designerProfile = mockStore.designerProfiles.find((dp) => dp.userId === order.designerId);
  if (designerProfile) {
    designerProfile.completedOrdersCount = (designerProfile.completedOrdersCount || 0) + 1;
  }

  mockStore.messages.push({
    id: mockStore.messages.length + 1,
    orderId: numId,
    senderId: user.id,
    content: `🎉 Оплата на сумму ${order.totalAmount.toLocaleString()} ₸ подтверждена! Все файлы макетов разблокированы для скачивания.`,
    type: 'PAYMENT_SUCCESS',
    meta: JSON.stringify({
      transactionId,
      amountPaid: order.totalAmount,
      serviceFee: order.serviceFee,
      cardLast4: '4242',
    }),
    createdAt: new Date(),
    sender: { id: user.id, name: user.name, role: user.role, avatarUrl: user.avatarUrl },
  });

  await logAction(user.id, 'PAYMENT_SUCCESS', `Оплачен заказ #${numId} (Сумма: ${order.totalAmount} ₸, транзакция ${transactionId})`);

  return { success: true, transactionId, message: 'Оплата успешно завершена! Файлы проекта разблокированы.', order };
};
