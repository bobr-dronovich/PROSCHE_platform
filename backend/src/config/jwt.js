// Конфигурация и утилиты JWT токенов
// Используется для безопасной авторизации пользователей
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

export const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET должен быть задан в backend/.env и содержать не менее 32 символов.');
}
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Генерация токена доступа
export const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

// Проверка и декодирование токена
export const verifyToken = (token) => {
  return jwt.verify(token, JWT_SECRET);
};
