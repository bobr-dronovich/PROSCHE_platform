// Учебная симуляция оплаты для курсового проекта. Реальное списание не выполняется.
import { prisma } from '../config/db.js';
import { logAction } from './auditService.js';

export const DEMO_CARD = {
  cardNumber: '4242 •••• •••• 4242',
  expiry: '12/28',
  cvv: '777',
  cardHolder: 'DEMO USER',
};

export const processOrderPayment = async (orderId, _paymentData, user) => {
  const id = Number(orderId);
  if (!Number.isInteger(id) || id < 1) {
    const error = new Error('Некорректный номер заказа');
    error.status = 400;
    throw error;
  }

  const order = await prisma.order.findUnique({
    where: { id },
    include: { designer: { include: { designerProfile: true } } },
  });
  if (!order) {
    const error = new Error('Заказ не найден');
    error.status = 404;
    throw error;
  }
  if (order.clientId !== user.id) {
    const error = new Error('Только заказчик проекта может совершить оплату');
    error.status = 403;
    throw error;
  }
  if (order.paymentStatus === 'PAID') {
    const error = new Error('Этот заказ уже был оплачен ранее');
    error.status = 400;
    throw error;
  }

  const transactionId = `DEMO-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  const result = await prisma.$transaction(async (tx) => {
    const updatedOrder = await tx.order.update({
      where: { id },
      data: { paymentStatus: 'PAID', status: 'COMPLETED', paidAt: new Date() },
    });
    await tx.orderFile.updateMany({ where: { orderId: id }, data: { isLocked: false } });

    if (order.designer.designerProfile) {
      await tx.designerProfile.update({
        where: { id: order.designer.designerProfile.id },
        data: { completedOrdersCount: { increment: 1 } },
      });
    }

    await tx.message.create({
      data: {
        orderId: id,
        senderId: user.id,
        content: `Учебная оплата на сумму ${order.totalAmount.toLocaleString()} ₸ подтверждена. Файлы разблокированы.`,
        type: 'PAYMENT_SUCCESS',
        meta: JSON.stringify({ transactionId, amountPaid: order.totalAmount, serviceFee: order.serviceFee, demo: true }),
      },
    });
    return updatedOrder;
  });

  await logAction(user.id, 'PAYMENT_SUCCESS_DEMO', `Учебная оплата заказа #${id} (${order.totalAmount} ₸)`);
  return {
    success: true,
    demo: true,
    transactionId,
    message: 'Учебная оплата подтверждена. Реальное списание не выполнялось.',
    order: result,
  };
};
