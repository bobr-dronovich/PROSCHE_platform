// Контроллер оплаты и демонстрационных данных карт
import * as paymentService from '../services/paymentService.js';

export const payOrder = async (req, res, next) => {
  try {
    const result = await paymentService.processOrderPayment(req.params.orderId, req.body, req.user);
    res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getDemoCard = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: paymentService.DEMO_CARD,
    });
  } catch (error) {
    next(error);
  }
};
