// Контроллер заказов / проектов (полный REST CRUD)
import * as orderService from '../services/orderService.js';

export const getOrders = async (req, res, next) => {
  try {
    const { status, search, limit, page } = req.query;
    const result = await orderService.getOrders(
      { status, search, limit: Number(limit) || 20, page: Number(page) || 1 },
      req.user
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await orderService.getOrderById(req.params.id, req.user);
    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export const createOrder = async (req, res, next) => {
  try {
    const { title, description, designerId, price } = req.body;
    const order = await orderService.createOrder(
      { title, description, designerId, price },
      req.user
    );

    res.status(201).json({
      success: true,
      message: 'Заказ успешно создан',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrder = async (req, res, next) => {
  try {
    const updatedOrder = await orderService.updateOrder(req.params.id, req.body, req.user);
    res.status(200).json({
      success: true,
      message: 'Заказ успешно обновлён',
      data: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteOrder = async (req, res, next) => {
  try {
    const result = await orderService.deleteOrder(req.params.id, req.user);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
