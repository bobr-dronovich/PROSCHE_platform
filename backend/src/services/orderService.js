// Сервис заказов / проектов — основная CRUD сущность курсовой работы
// Поддерживает фильтрацию, запрос связанных данных через include/select, расчет комиссии 5%
import { prisma, isPostgresAvailable } from '../config/db.js';
import { mockStore } from '../config/mockDb.js';
import { logAction } from './auditService.js';

const PLATFORM_FEE_PERCENT = Number(process.env.PLATFORM_FEE_PERCENT) || 5;
const ORDER_STATUSES = ['DISCUSSING', 'IN_PROGRESS', 'APPROVED', 'AWAITING_PAYMENT', 'COMPLETED', 'CANCELLED'];
const invalid = (message) => Object.assign(new Error(message), { status: 400 });
const requireId = (value, label = 'ID заказа') => {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw invalid(`${label} должен быть положительным целым числом`);
  return id;
};

// 1. Получение списка заказов с фильтрацией и разграничением прав
export const getOrders = async ({ status, search, limit = 20, page = 1 }, user) => {
  if (!Number.isInteger(limit) || limit < 1 || limit > 100 || !Number.isInteger(page) || page < 1) {
    throw invalid('Параметры page и limit должны быть целыми числами; limit: от 1 до 100');
  }
  if (status && !ORDER_STATUSES.includes(status)) throw invalid('Указан неизвестный статус заказа');
  if (user.role === 'ADMIN') {
    const error = new Error('Администратор не имеет доступа к заказам и чатам');
    error.status = 403;
    throw error;
  }
  if (isPostgresAvailable) {
    try {
      const where = {};
      if (user.role === 'USER') where.clientId = user.id;
      else if (user.role === 'DESIGNER') where.designerId = user.id;

      if (status) where.status = status;
      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }

      const skip = (page - 1) * limit;
      const [orders, total] = await Promise.all([
        prisma.order.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            client: { select: { id: true, name: true, email: true, avatarUrl: true } },
            designer: {
              select: {
                id: true,
                name: true,
                email: true,
                avatarUrl: true,
                designerProfile: { select: { rating: true, completedOrdersCount: true } },
              },
            },
            files: true,
            review: true,
            _count: { select: { messages: true } },
          },
        }),
        prisma.order.count({ where }),
      ]);

      return { orders, total, page, totalPages: Math.ceil(total / limit) };
    } catch (err) {
      throw err;
    }
  }

  // Fallback Mock Store
  let filtered = mockStore.orders.filter((o) => {
    if (user.role === 'USER' && o.clientId !== user.id) return false;
    if (user.role === 'DESIGNER' && o.designerId !== user.id) return false;
    if (status && o.status !== status) return false;
    if (search) {
      const s = search.toLowerCase();
      if (!o.title.toLowerCase().includes(s) && !o.description.toLowerCase().includes(s)) return false;
    }
    return true;
  });

  const total = filtered.length;
  const skip = (page - 1) * limit;
  const pageOrders = filtered.slice(skip, skip + limit).map((o) => {
    const client = mockStore.users.find((u) => u.id === o.clientId);
    const designer = mockStore.users.find((u) => u.id === o.designerId);
    const designerProfile = mockStore.designerProfiles.find((dp) => dp.userId === o.designerId);
    const files = mockStore.orderFiles.filter((f) => f.orderId === o.id);
    const review = mockStore.reviews.find((r) => r.orderId === o.id);
    const msgCount = mockStore.messages.filter((m) => m.orderId === o.id).length;

    return {
      ...o,
      client: client ? { id: client.id, name: client.name, email: client.email, avatarUrl: client.avatarUrl } : null,
      designer: designer
        ? {
            id: designer.id,
            name: designer.name,
            email: designer.email,
            avatarUrl: designer.avatarUrl,
            designerProfile: designerProfile ? { rating: designerProfile.rating, completedOrdersCount: designerProfile.completedOrdersCount } : null,
          }
        : null,
      files,
      review,
      _count: { messages: msgCount },
    };
  });

  return { orders: pageOrders, total, page, totalPages: Math.ceil(total / limit) };
};

// 2. Получение заказа по ID со всеми связанными сущностями
export const getOrderById = async (orderId, user) => {
  const numId = requireId(orderId);

  if (isPostgresAvailable) {
    try {
      const order = await prisma.order.findUnique({
        where: { id: numId },
        include: {
          client: { select: { id: true, name: true, email: true, avatarUrl: true } },
          designer: {
            select: {
              id: true,
              name: true,
              email: true,
              avatarUrl: true,
              designerProfile: { select: { rating: true, completedOrdersCount: true, telegram: true } },
            },
          },
          messages: {
            orderBy: { createdAt: 'asc' },
            include: { sender: { select: { id: true, name: true, role: true, avatarUrl: true } } },
          },
          files: { orderBy: { uploadedAt: 'desc' } },
          review: true,
        },
      });

      if (order) {
        const isParticipant = order.clientId === user.id || order.designerId === user.id;
        if (!isParticipant) {
          const error = new Error('У вас нет прав для просмотра этого заказа');
          error.status = 403;
          throw error;
        }

        if (order.paymentStatus !== 'PAID' && user.id === order.clientId) {
          order.files = order.files.map((file) => ({
            ...file,
            fileUrl: file.isLocked ? null : file.fileUrl,
          }));
        }
        return order;
      }
    } catch (err) {
      throw err;
    }
  }

  // Mock Store Fallback
  const order = mockStore.orders.find((o) => o.id === numId);
  if (!order) {
    const error = new Error('Заказ не найден');
    error.status = 404;
    throw error;
  }

  const isParticipant = order.clientId === user.id || order.designerId === user.id;
  if (!isParticipant) {
    const error = new Error('У вас нет прав для просмотра этого заказа');
    error.status = 403;
    throw error;
  }

  const client = mockStore.users.find((u) => u.id === order.clientId);
  const designer = mockStore.users.find((u) => u.id === order.designerId);
  const designerProfile = mockStore.designerProfiles.find((dp) => dp.userId === order.designerId);
  const files = mockStore.orderFiles
    .filter((f) => f.orderId === order.id)
    .map((f) => ({
      ...f,
      fileUrl: order.paymentStatus !== 'PAID' && user.id === order.clientId && f.isLocked ? null : f.fileUrl,
    }));
  const messages = mockStore.messages
    .filter((m) => m.orderId === order.id)
    .map((m) => {
      const sender = mockStore.users.find((u) => u.id === m.senderId);
      return {
        ...m,
        sender: sender ? { id: sender.id, name: sender.name, role: sender.role, avatarUrl: sender.avatarUrl } : null,
      };
    });
  const review = mockStore.reviews.find((r) => r.orderId === order.id);

  return {
    ...order,
    client: client ? { id: client.id, name: client.name, email: client.email, avatarUrl: client.avatarUrl } : null,
    designer: designer
      ? {
          id: designer.id,
          name: designer.name,
          email: designer.email,
          avatarUrl: designer.avatarUrl,
          designerProfile: designerProfile ? { rating: designerProfile.rating, completedOrdersCount: designerProfile.completedOrdersCount, telegram: designerProfile.telegram } : null,
        }
      : null,
    files,
    messages,
    review,
  };
};

// 3. Создание нового заказа
export const createOrder = async ({ title, description, designerId, price = 0 }, user) => {
  if (user.role !== 'USER') {
    const error = new Error('Создавать проекты может только заказчик');
    error.status = 403;
    throw error;
  }
  if (typeof title !== 'string' || title.trim().length < 3 || title.trim().length > 120) {
    throw invalid('Название проекта должно содержать от 3 до 120 символов');
  }
  if (description !== undefined && (typeof description !== 'string' || description.trim().length > 5000)) {
    throw invalid('Описание должно быть строкой длиной не более 5000 символов');
  }
  const targetId = Number(designerId);
  if (!Number.isInteger(targetId) || targetId < 1) throw invalid('Укажите корректный ID дизайнера');
  const basePrice = Number(price);
  if (!Number.isFinite(basePrice) || basePrice < 0 || basePrice > 100000000) {
    throw invalid('Цена должна быть числом от 0 до 100000000');
  }
  const serviceFee = (basePrice * PLATFORM_FEE_PERCENT) / 100;
  const totalAmount = basePrice + serviceFee;

  if (isPostgresAvailable) {
    try {
      const targetDesigner = await prisma.user.findFirst({
        where: { id: targetId, role: 'DESIGNER' },
      });
      if (!targetDesigner) {
        const error = new Error('Выбранный дизайнер не найден');
        error.status = 404;
        throw error;
      }

      const order = await prisma.$transaction(async (tx) => {
        const o = await tx.order.create({
          data: {
            title: title.trim(),
            description: description ? description.trim() : 'Обсуждение деталей проекта',
            status: 'DISCUSSING',
            price: basePrice,
            serviceFee,
            totalAmount,
            clientId: user.id,
            designerId: targetDesigner.id,
          },
          include: {
            client: { select: { id: true, name: true, email: true, avatarUrl: true } },
            designer: { select: { id: true, name: true, email: true, avatarUrl: true } },
          },
        });

        await tx.message.create({
          data: {
            orderId: o.id,
            senderId: user.id,
            content: `Проект «${o.title}» создан. Здесь вы можете обсуждать детали, согласовывать макеты и обмениваться файлами.`,
            type: 'STATUS_UPDATE',
            meta: JSON.stringify({ icon: '📝', statusName: 'Обсуждение' }),
          },
        });
        return o;
      });

      await logAction(user.id, 'ORDER_CREATED', `Создан заказ #${order.id} "${order.title}"`);
      return order;
    } catch (err) {
      throw err;
    }
  }

  // Mock Store Fallback
  const designer = mockStore.users.find((u) => u.id === targetId && u.role === 'DESIGNER');
  if (!designer) {
    const error = new Error('Выбранный дизайнер не найден');
    error.status = 404;
    throw error;
  }

  const newId = mockStore.orders.length > 0 ? Math.max(...mockStore.orders.map((o) => o.id)) + 1 : 1;
  const newOrder = {
    id: newId,
    title: title.trim(),
    description: description ? description.trim() : 'Обсуждение деталей проекта',
    status: 'DISCUSSING',
    price: basePrice,
    serviceFee,
    totalAmount,
    paymentMethod: null,
    paymentStatus: 'PENDING',
    paidAt: null,
    clientId: user.id,
    designerId: designer.id,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  mockStore.orders.unshift(newOrder);

  // Добавляем системное сообщение
  mockStore.messages.push({
    id: mockStore.messages.length + 1,
    orderId: newOrder.id,
    senderId: user.id,
    content: `Проект «${newOrder.title}» создан. Здесь вы можете обсуждать детали, согласовывать макеты и обмениваться файлами.`,
    type: 'STATUS_UPDATE',
    meta: JSON.stringify({ icon: '📝', statusName: 'Обсуждение' }),
    createdAt: new Date(),
  });

  await logAction(user.id, 'ORDER_CREATED', `Создан заказ #${newOrder.id} "${newOrder.title}"`);

  return {
    ...newOrder,
    client: { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl },
    designer: { id: designer.id, name: designer.name, email: designer.email, avatarUrl: designer.avatarUrl },
  };
};

// 4. Обновление заказа
export const updateOrder = async (orderId, updateData, user) => {
  const numId = requireId(orderId);
  if (!updateData || typeof updateData !== 'object' || Array.isArray(updateData)) throw invalid('Тело запроса должно быть JSON-объектом');
  const allowedKeys = new Set(['price', 'title', 'description', 'paymentMethod', 'status']);
  if (Object.keys(updateData).some((key) => !allowedKeys.has(key))) throw invalid('Тело содержит неподдерживаемые поля');
  if (updateData.status !== undefined && !ORDER_STATUSES.includes(updateData.status)) throw invalid('Указан неизвестный статус заказа');
  if (updateData.status !== undefined) {
    const userStatuses = ['APPROVED', 'CANCELLED'];
    const designerStatuses = ['IN_PROGRESS', 'AWAITING_PAYMENT', 'CANCELLED'];
    const permittedStatuses = user.role === 'USER' ? userStatuses : user.role === 'DESIGNER' ? designerStatuses : [];
    if (!permittedStatuses.includes(updateData.status)) {
      const error = new Error('Эту операцию со статусом не может выполнить ваша роль');
      error.status = 403;
      throw error;
    }
  }
  if (updateData.price !== undefined && user.role !== 'DESIGNER') {
    const error = new Error('Изменять цену заказа может только дизайнер');
    error.status = 403;
    throw error;
  }
  for (const field of ['title', 'description']) {
    if (updateData[field] !== undefined && (typeof updateData[field] !== 'string' || !updateData[field].trim())) {
      throw invalid(`Поле ${field} должно быть непустой строкой`);
    }
  }
  if (updateData.price !== undefined && (!Number.isFinite(Number(updateData.price)) || Number(updateData.price) < 0 || Number(updateData.price) > 100000000)) {
    throw invalid('Цена должна быть числом от 0 до 100000000');
  }
  if (updateData.paymentMethod !== undefined && (typeof updateData.paymentMethod !== 'string' || updateData.paymentMethod.length > 100)) {
    throw invalid('Способ оплаты должен быть строкой длиной не более 100 символов');
  }
  if (Object.keys(updateData).length === 0) throw invalid('Передайте хотя бы одно поле для изменения');

  if (isPostgresAvailable) {
    try {
      const order = await prisma.order.findUnique({ where: { id: numId } });
      if (!order) {
        const error = new Error('Заказ не найден');
        error.status = 404;
        throw error;
      }

      const isParticipant = order.clientId === user.id || order.designerId === user.id;
      if (!isParticipant) {
        const error = new Error('Недостаточно прав');
        error.status = 403;
        throw error;
      }

      const dataToUpdate = {};
      if (updateData.price !== undefined && user.id === order.designerId) {
        const price = Number(updateData.price) || 0;
        const serviceFee = (price * PLATFORM_FEE_PERCENT) / 100;
        dataToUpdate.price = price;
        dataToUpdate.serviceFee = serviceFee;
        dataToUpdate.totalAmount = price + serviceFee;
      }
      if (updateData.title) dataToUpdate.title = updateData.title.trim();
      if (updateData.description) dataToUpdate.description = updateData.description.trim();
      if (updateData.paymentMethod) dataToUpdate.paymentMethod = updateData.paymentMethod;
      if (updateData.status) {
        dataToUpdate.status = updateData.status;
        const statusIcons = {
          DISCUSSING: { icon: '📝', name: 'Обсуждение' },
          IN_PROGRESS: { icon: '🎨', name: 'В работе' },
          APPROVED: { icon: '✅', name: 'Согласовано' },
          AWAITING_PAYMENT: { icon: '💳', name: 'Ожидает оплаты' },
          COMPLETED: { icon: '🚀', name: 'Завершён' },
          CANCELLED: { icon: '❌', name: 'Отменён' },
        };
        const statusInfo = statusIcons[updateData.status] || { icon: '🔄', name: updateData.status };
        await prisma.message.create({
          data: {
            orderId: order.id,
            senderId: user.id,
            content: `Статус проекта изменён на: ${statusInfo.icon} ${statusInfo.name}`,
            type: 'STATUS_UPDATE',
            meta: JSON.stringify(statusInfo),
          },
        });
      }

      const updated = await prisma.order.update({
        where: { id: numId },
        data: dataToUpdate,
        include: {
          client: { select: { id: true, name: true, avatarUrl: true } },
          designer: { select: { id: true, name: true, avatarUrl: true } },
        },
      });
      await logAction(user.id, 'ORDER_UPDATED', `Обновлён заказ #${numId}`);
      return updated;
    } catch (err) {
      throw err;
    }
  }

  // Mock Store Fallback
  const order = mockStore.orders.find((o) => o.id === numId);
  if (!order) {
    const error = new Error('Заказ не найден');
    error.status = 404;
    throw error;
  }

  if (order.clientId !== user.id && order.designerId !== user.id) {
    const error = new Error('Недостаточно прав');
    error.status = 403;
    throw error;
  }

  if (updateData.price !== undefined && user.id === order.designerId) {
    const price = Number(updateData.price) || 0;
    order.price = price;
    order.serviceFee = (price * PLATFORM_FEE_PERCENT) / 100;
    order.totalAmount = price + order.serviceFee;
  }
  if (updateData.title) order.title = updateData.title.trim();
  if (updateData.description) order.description = updateData.description.trim();
  if (updateData.paymentMethod) order.paymentMethod = updateData.paymentMethod;
  if (updateData.status) {
    order.status = updateData.status;
    const statusIcons = {
      DISCUSSING: { icon: '📝', name: 'Обсуждение' },
      IN_PROGRESS: { icon: '🎨', name: 'В работе' },
      APPROVED: { icon: '✅', name: 'Согласовано' },
      AWAITING_PAYMENT: { icon: '💳', name: 'Ожидает оплаты' },
      COMPLETED: { icon: '🚀', name: 'Завершён' },
      CANCELLED: { icon: '❌', name: 'Отменён' },
    };
    const sInfo = statusIcons[updateData.status] || { icon: '🔄', name: updateData.status };
    mockStore.messages.push({
      id: mockStore.messages.length + 1,
      orderId: order.id,
      senderId: user.id,
      content: `Статус проекта изменён на: ${sInfo.icon} ${sInfo.name}`,
      type: 'STATUS_UPDATE',
      meta: JSON.stringify(sInfo),
      createdAt: new Date(),
    });
  }

  order.updatedAt = new Date();
  await logAction(user.id, 'ORDER_UPDATED', `Обновлён заказ #${numId}`);
  return order;
};

// 5. Удаление заказа
export const deleteOrder = async (orderId, user) => {
  const numId = requireId(orderId);

  if (isPostgresAvailable) {
    try {
      const order = await prisma.order.findUnique({ where: { id: numId } });
      if (!order) {
        const error = new Error('Заказ не найден');
        error.status = 404;
        throw error;
      }
      const canDelete = order.clientId === user.id && order.paymentStatus === 'PENDING';
      if (!canDelete) {
        const error = new Error('Оплаченные заказы удалять нельзя');
        error.status = 403;
        throw error;
      }
      await prisma.order.delete({ where: { id: numId } });
      await logAction(user.id, 'ORDER_DELETED', `Удалён заказ #${numId}`);
      return { message: 'Заказ успешно удалён' };
    } catch (err) {
      throw err;
    }
  }

  const idx = mockStore.orders.findIndex((o) => o.id === numId);
  if (idx === -1) {
    const error = new Error('Заказ не найден');
    error.status = 404;
    throw error;
  }
  const order = mockStore.orders[idx];
  const canDelete = order.clientId === user.id && order.paymentStatus === 'PENDING';
  if (!canDelete) {
    const error = new Error('Оплаченные заказы удалять нельзя');
    error.status = 403;
    throw error;
  }

  mockStore.orders.splice(idx, 1);
  await logAction(user.id, 'ORDER_DELETED', `Удалён заказ #${numId}`);
  return { message: 'Заказ успешно удалён' };
};
