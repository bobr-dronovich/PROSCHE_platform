// Контроллер отзывов и рейтингов
import * as reviewService from '../services/reviewService.js';

export const createReview = async (req, res, next) => {
  try {
    const { orderId, rating, comment } = req.body;
    const result = await reviewService.createReview({ orderId, rating, comment }, req.user);
    res.status(201).json({
      success: true,
      message: 'Спасибо за ваш отзыв!',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const result = await reviewService.deleteReview(req.params.id, req.user);
    res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
