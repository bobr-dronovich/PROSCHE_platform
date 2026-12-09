// Сервис сквозного чата по проектам
// Поддерживает текстовые сообщения, смену статусов с иконками, отправку счетов и прикрепление макетов
import { prisma, isPostgresAvailable } from '../config/db.js';
import { mockStore } from '../config/mockDb.js';
import { logAction } from './auditService.js';

const PLATFORM_FEE_PERCENT = Number(process.env.PLATFORM_FEE_PERCENT) || 5;

export const getChatMessages = async (orderId, user) => {
  const numId = Number(orderId);

  if (isPostgresAvailable) {
    try {
      const order = await prisma.order.findUnique({ where: { id: numId } });
      if (!order) {
        const error = new Error('Заказ не найден');
        error.status = 404;
        throw error;
      }
      if (order.clientId !== user.id && order.designerId !== user.id) {
        const error = new Error('Нет доступа к чату');
        error.status = 403;
        throw error;
      }
      return await prisma.message.findMany({
        where: { orderId: numId },
        orderBy: { createdAt: 'asc' },
        include: { sender: { select: { id: true, name: true, role: true, avatarUrl: true } } },
      });
    } catch (e) {
      throw e;
    }
  }

  // Fallback Mock Store
  const order = mockStore.orders.find((o) => o.id === numId);
  if (!order) {
    const error = new Error('Заказ не найден');
    error.status = 404;
    throw error;
  }
  if (order.clientId !== user.id && order.designerId !== user.id) {
    const error = new Error('Нет доступа к чату');
    error.status = 403;
    throw error;
  }

  return mockStore.messages
    .filter((m) => m.orderId === numId)
    .map((m) => {
      const sender = mockStore.users.find((u) => u.id === m.senderId);
      return {
        ...m,
        sender: sender ? { id: sender.id, name: sender.name, role: sender.role, avatarUrl: sender.avatarUrl } : null,
      };
    });
};

export const sendMessage = async (orderId, content, user, image = null) => {
  const numId = Number(orderId);
  const normalizedContent = typeof content === 'string' ? content.trim() : '';
  if (!normalizedContent && !image) {
    const error = new Error('Добавьте текст или изображение');
    error.status = 400;
    throw error;
  }

  if (isPostgresAvailable) {
    try {
      const order = await prisma.order.findUnique({ where: { id: numId } });
      if (!order) {
        const error = new Error('Заказ не найден');
        error.status = 404;
        throw error;
      }
      if (order.clientId !== user.id && order.designerId !== user.id) {
        const error = new Error('Нет доступа к этому чату');
        error.status = 403;
        throw error;
      }
      return await prisma.message.create({
        data: {
          orderId: numId,
          senderId: user.id,
          content: normalizedContent,
          type: 'TEXT',
          meta: image ? JSON.stringify({ image }) : null,
        },
        include: { sender: { select: { id: true, name: true, role: true, avatarUrl: true } } },
      });
    } catch (e) {
      throw e;
    }
  }

  // Fallback Mock Store
  const order = mockStore.orders.find((o) => o.id === numId);
  if (!order) {
    const error = new Error('Заказ не найден');
    error.status = 404;
    throw error;
  }
  if (order.clientId !== user.id && order.designerId !== user.id) {
    const error = new Error('Нет доступа к этому чату');
    error.status = 403;
    throw error;
  }

  const newMsg = {
    id: mockStore.messages.length + 1,
    orderId: numId,
    senderId: user.id,
    content: normalizedContent,
    type: 'TEXT',
    meta: image ? JSON.stringify({ image }) : null,
    createdAt: new Date(),
  };

  mockStore.messages.push(newMsg);

  return {
    ...newMsg,
    sender: { id: user.id, name: user.name, role: user.role, avatarUrl: user.avatarUrl },
  };
};

export const requestPaymentInChat = async (orderId, { price, paymentMethod, note, fileData }, user) => {
  const numId = Number(orderId);
  const basePrice = Number(price);

  if (isNaN(basePrice) || basePrice <= 0) {
    const error = new Error('Укажите корректную стоимость проекта (больше 0)');
    error.status = 400;
    throw error;
  }

  const serviceFee = Math.round((basePrice * PLATFORM_FEE_PERCENT) / 100);
  const totalAmount = basePrice + serviceFee;

  if (isPostgresAvailable) {
    try {
      const order = await prisma.order.findUnique({ where: { id: numId } });
      if (!order) {
        const error = new Error('Заказ не найден');
        error.status = 404;
        throw error;
      }
      if (order.designerId !== user.id) {
        const error = new Error('Только дизайнер проекта может выставлять счёт');
        error.status = 403;
        throw error;
      }

      const existingInvoice = await prisma.message.findFirst({
        where: { orderId: numId, type: 'PAYMENT_REQUEST' },
        select: { id: true },
      });
      if (existingInvoice) {
        const error = new Error('Счёт по этому заказу уже выставлен');
        error.status = 409;
        throw error;
      }

      const result = await prisma.$transaction(async (tx) => {
        const updatedOrder = await tx.order.update({
          where: { id: numId },
          data: {
            price: basePrice,
            serviceFee,
            totalAmount,
            paymentMethod: paymentMethod || 'Банковская карта',
            status: 'AWAITING_PAYMENT',
          },
        });

        let attachedFile = null;
        if (fileData) {
          attachedFile = await tx.orderFile.create({
            data: {
              orderId: numId,
              fileName: fileData.fileName || 'design-mockup.zip',
              fileUrl: fileData.fileUrl || '/uploads/mockup.zip',
              fileSize: fileData.fileSize || 1024,
              fileType: fileData.fileType || 'zip',
              isLocked: true,
            },
          });
        }

        const invoiceMeta = {
          price: basePrice,
          serviceFee,
          feePercent: PLATFORM_FEE_PERCENT,
          totalAmount,
          paymentMethod: paymentMethod || 'Банковская карта',
          note: note || 'Финальный дизайн готов к передаче после подтверждения оплаты.',
          file: attachedFile ? {
            id: attachedFile.id,
            fileName: attachedFile.fileName,
            fileUrl: attachedFile.fileUrl,
            fileType: attachedFile.fileType,
            fileSize: attachedFile.fileSize,
            isLocked: true,
          } : null,
        };

        const invoiceMessage = await tx.message.create({
          data: {
            orderId: numId,
            senderId: user.id,
            content: `Дизайнер выставил счёт на оплату проекта. Сумма к оплате с комиссией 5%: ${totalAmount.toLocaleString()} ₸`,
            type: 'PAYMENT_REQUEST',
            meta: JSON.stringify(invoiceMeta),
          },
          include: { sender: { select: { id: true, name: true, role: true, avatarUrl: true } } },
        });

        return { order: updatedOrder, message: invoiceMessage };
      });

      await logAction(user.id, 'PAYMENT_REQUESTED', `Выставлен счёт по заказу #${numId} на сумму ${basePrice} (+5% = ${totalAmount})`);
      return result;
    } catch (e) {
      throw e;
    }
  }

  // Fallback Mock Store
  const order = mockStore.orders.find((o) => o.id === numId);
  if (!order) {
    const error = new Error('Заказ не найден');
    error.status = 404;
    throw error;
  }
  if (order.designerId !== user.id) {
    const error = new Error('Только дизайнер проекта может выставлять счёт');
    error.status = 403;
    throw error;
  }

  const existingInvoice = mockStore.messages.some(
    (message) => message.orderId === numId && message.type === 'PAYMENT_REQUEST'
  );
  if (existingInvoice) {
    const error = new Error('Счёт по этому заказу уже выставлен');
    error.status = 409;
    throw error;
  }

  order.price = basePrice;
  order.serviceFee = serviceFee;
  order.totalAmount = totalAmount;
  order.paymentMethod = paymentMethod || 'Банковская карта';
  order.status = 'AWAITING_PAYMENT';

  let attachedFile = null;
  if (fileData) {
    attachedFile = {
      id: mockStore.orderFiles.length + 1,
      orderId: numId,
      fileName: fileData.fileName || 'design-mockup.zip',
      fileUrl: fileData.fileUrl || '/uploads/mockup.zip',
      fileSize: fileData.fileSize || 1024,
      fileType: fileData.fileType || 'zip',
      isLocked: true,
      uploadedAt: new Date(),
    };
    mockStore.orderFiles.push(attachedFile);
  }

  const invoiceMeta = {
    price: basePrice,
    serviceFee,
    feePercent: PLATFORM_FEE_PERCENT,
    totalAmount,
    paymentMethod: paymentMethod || 'Банковская карта',
    note: note || 'Финальный дизайн готов к передаче после подтверждения оплаты.',
    file: attachedFile ? {
      id: attachedFile.id,
      fileName: attachedFile.fileName,
      fileUrl: attachedFile.fileUrl,
      fileType: attachedFile.fileType,
      fileSize: attachedFile.fileSize,
      isLocked: true,
    } : null,
  };

  const invoiceMessage = {
    id: mockStore.messages.length + 1,
    orderId: numId,
    senderId: user.id,
    content: `Дизайнер выставил счёт на оплату проекта. Сумма к оплате с комиссией 5%: ${totalAmount.toLocaleString()} ₸`,
    type: 'PAYMENT_REQUEST',
    meta: JSON.stringify(invoiceMeta),
    createdAt: new Date(),
    sender: { id: user.id, name: user.name, role: user.role, avatarUrl: user.avatarUrl },
  };

  mockStore.messages.push(invoiceMessage);
  await logAction(user.id, 'PAYMENT_REQUESTED', `Выставлен счёт по заказу #${numId} на сумму ${basePrice} (+5% = ${totalAmount})`);

  return { order, message: invoiceMessage };
};
