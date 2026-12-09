// Сервис отзывов и 5-звёздочных оценок
import { prisma, isPostgresAvailable } from '../config/db.js';
import { mockStore } from '../config/mockDb.js';
import { logAction } from './auditService.js';

export const createReview = async ({ orderId, rating, comment }, user) => {
  const numOrderId = Number(orderId);
  const parsedRating = Number(rating);

  if (!Number.isInteger(numOrderId) || numOrderId < 1 || !Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    const error = new Error('Укажите корректный ID заказа и целую оценку от 1 до 5 звёзд');
    error.status = 400;
    throw error;
  }
  if (comment !== undefined && (typeof comment !== 'string' || comment.trim().length > 2000)) {
    const error = new Error('Комментарий должен быть строкой длиной не более 2000 символов');
    error.status = 400;
    throw error;
  }

  if (isPostgresAvailable) {
    try {
      const order = await prisma.order.findUnique({
        where: { id: numOrderId },
        include: { review: true },
      });

      if (!order) {
        const error = new Error('Заказ не найден');
        error.status = 404;
        throw error;
      }

      if (order.clientId !== user.id) {
        const error = new Error('Только клиент проекта может оставить отзыв');
        error.status = 403;
        throw error;
      }

      if (order.paymentStatus !== 'PAID') {
        const error = new Error('Оставить отзыв можно только после завершения и оплаты проекта');
        error.status = 400;
        throw error;
      }

      if (order.review) {
        const error = new Error('Вы уже оставили отзыв по этому проекту');
        error.status = 409;
        throw error;
      }

      const newReview = await prisma.review.create({
        data: {
          orderId: order.id,
          authorId: user.id,
          designerId: order.designerId,
          rating: parsedRating,
          comment: comment ? comment.trim() : 'Отличная работа!',
        },
        include: { author: { select: { id: true, name: true, avatarUrl: true } } },
      });

      const reviews = await prisma.review.findMany({
        where: { designerId: order.designerId },
        select: { rating: true },
      });
      const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
      const rounded = Math.round(avg * 10) / 10;

      await prisma.designerProfile.updateMany({
        where: { userId: order.designerId },
        data: { rating: rounded, reviewsCount: reviews.length },
      });

      await logAction(user.id, 'REVIEW_CREATED', `Оставлен отзыв (${parsedRating}★) для дизайнера ID ${order.designerId}`);
      return { review: newReview, designerStats: { rating: rounded, reviewsCount: reviews.length } };
    } catch (e) {
      throw e;
    }
  }

  // Fallback Mock Store
  const order = mockStore.orders.find((o) => o.id === numOrderId);
  if (!order) {
    const error = new Error('Заказ не найден');
    error.status = 404;
    throw error;
  }
  if (order.clientId !== user.id) {
    const error = new Error('Только клиент проекта может оставить отзыв');
    error.status = 403;
    throw error;
  }
  if (order.paymentStatus !== 'PAID') {
    const error = new Error('Оставить отзыв можно только после завершения и оплаты проекта');
    error.status = 400;
    throw error;
  }
  const existingReview = mockStore.reviews.find((r) => r.orderId === numOrderId);
  if (existingReview) {
    const error = new Error('Вы уже оставили отзыв по этому проекту');
    error.status = 409;
    throw error;
  }

  const review = {
    id: mockStore.reviews.length + 1,
    orderId: numOrderId,
    authorId: user.id,
    designerId: order.designerId,
    rating: parsedRating,
    comment: comment ? comment.trim() : 'Отличная работа!',
    createdAt: new Date(),
    author: { id: user.id, name: user.name, avatarUrl: user.avatarUrl },
  };

  mockStore.reviews.push(review);

  // Пересчёт рейтинга
  const allDesignerReviews = mockStore.reviews.filter((r) => r.designerId === order.designerId);
  const avg = allDesignerReviews.reduce((sum, r) => sum + r.rating, 0) / allDesignerReviews.length;
  const rounded = Math.round(avg * 10) / 10;

  const profile = mockStore.designerProfiles.find((dp) => dp.userId === order.designerId);
  if (profile) {
    profile.rating = rounded;
    profile.reviewsCount = allDesignerReviews.length;
  }

  await logAction(user.id, 'REVIEW_CREATED', `Оставлен отзыв (${parsedRating}★) для дизайнера ID ${order.designerId}`);
  return { review, designerStats: { rating: rounded, reviewsCount: allDesignerReviews.length } };
};

export const deleteReview = async (reviewId, user) => {
  const numId = Number(reviewId);
  if (!Number.isInteger(numId) || numId < 1) {
    const error = new Error('ID отзыва должен быть положительным целым числом');
    error.status = 400;
    throw error;
  }
  if (user.role !== 'ADMIN') {
    const error = new Error('Только администратор может удалять отзывы');
    error.status = 403;
    throw error;
  }

  if (isPostgresAvailable) {
    try {
      const review = await prisma.review.findUnique({ where: { id: numId } });
      if (!review) {
        const error = new Error('Отзыв не найден');
        error.status = 404;
        throw error;
      }
      await prisma.review.delete({ where: { id: numId } });
      const reviews = await prisma.review.findMany({
        where: { designerId: review.designerId },
        select: { rating: true },
      });
        const avg = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0.0;
      const rounded = Math.round(avg * 10) / 10;
      await prisma.designerProfile.updateMany({
        where: { userId: review.designerId },
        data: { rating: rounded, reviewsCount: reviews.length },
      });
      await logAction(user.id, 'REVIEW_DELETED', `Администратор удалил отзыв ID ${numId}`);
      return { message: 'Отзыв успешно удалён', designerStats: { rating: rounded, reviewsCount: reviews.length } };
    } catch (e) {
      throw e;
    }
  }

  const idx = mockStore.reviews.findIndex((r) => r.id === numId);
  if (idx === -1) {
    const error = new Error('Отзыв не найден');
    error.status = 404;
    throw error;
  }
  const [removed] = mockStore.reviews.splice(idx, 1);
  const remaining = mockStore.reviews.filter((r) => r.designerId === removed.designerId);
  const avg = remaining.length > 0 ? remaining.reduce((sum, r) => sum + r.rating, 0) / remaining.length : 0.0;
  const rounded = Math.round(avg * 10) / 10;
  const profile = mockStore.designerProfiles.find((dp) => dp.userId === removed.designerId);
  if (profile) {
    profile.rating = rounded;
    profile.reviewsCount = remaining.length;
  }

  await logAction(user.id, 'REVIEW_DELETED', `Администратор удалил отзыв ID ${numId}`);
  return { message: 'Отзыв успешно удалён', designerStats: { rating: rounded, reviewsCount: remaining.length } };
};
