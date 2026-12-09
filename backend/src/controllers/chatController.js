// Контроллер чата и загрузки макетов
import * as chatService from '../services/chatService.js';

export const getMessages = async (req, res, next) => {
  try {
    const messages = await chatService.getChatMessages(req.params.orderId, req.user);
    res.status(200).json({
      success: true,
      data: messages,
    });
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const { content = '' } = req.body;
    const image = req.file ? {
      fileName: req.file.originalname,
      fileUrl: `/uploads/${req.file.filename}`,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
    } : null;
    const message = await chatService.sendMessage(req.params.orderId, content, req.user, image);
    res.status(201).json({
      success: true,
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

export const requestPayment = async (req, res, next) => {
  try {
    const { price, paymentMethod, note } = req.body;

    let fileData = null;
    if (req.file) {
      fileData = {
        fileName: req.file.originalname,
        fileUrl: `/uploads/${req.file.filename}`,
        fileSize: req.file.size,
        fileType: req.file.originalname.split('.').pop().toLowerCase(),
      };
    }

    const result = await chatService.requestPaymentInChat(
      req.params.orderId,
      { price, paymentMethod, note, fileData },
      req.user
    );

    res.status(200).json({
      success: true,
      message: 'Счёт на оплату выставлен и отправлен в чат',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
