// Контроллер авторизации и профиля пользователя
import * as authService from '../services/authService.js';

export const register = async (req, res, next) => {
  try {
    const { email, password, name, role } = req.body;
    const ipAddress = req.ip || req.headers['x-forwarded-for'];
    const result = await authService.registerUser({
      email,
      password,
      name,
      role,
      ipAddress,
    });

    res.status(201).json({
      success: true,
      message: 'Пользователь успешно зарегистрирован',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const ipAddress = req.ip || req.headers['x-forwarded-for'];
    const result = await authService.loginUser({ email, password, ipAddress });

    res.status(200).json({
      success: true,
      message: 'Успешный вход в систему',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getCurrentUser(req.user.id);
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const updateAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      const error = new Error('Выберите файл аватара перед сохранением');
      error.status = 400;
      throw error;
    }
    const avatarUrl = `/uploads/${req.file.filename}`;
    const user = await authService.updateUserAvatar(req.user.id, avatarUrl);
    res.status(200).json({ success: true, message: 'Аватар обновлён', data: user });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const user = await authService.updateUserProfile(req.user.id, req.body?.name);
    res.status(200).json({ success: true, message: 'Ник обновлён', data: user });
  } catch (error) {
    next(error);
  }
};
