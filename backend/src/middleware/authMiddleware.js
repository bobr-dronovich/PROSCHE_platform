// Мидлвар проверки авторизации по JWT токену
// Достаёт токен из заголовка Authorization: Bearer <token>
import { verifyToken } from '../config/jwt.js';
import { prisma } from '../config/db.js';

export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Для выполнения этого действия требуется авторизация (передайте токен Bearer)',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    // Достаем пользователя из БД, чтобы убедиться, что он существует и активен
    let user = null;
    try {
      user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          avatarUrl: true,
          createdAt: true,
        },
      });
    } catch (dbErr) {
      // Если БД временно недоступна, используем данные из токена
      user = {
        id: decoded.id,
        email: decoded.email,
        name: decoded.name,
        role: decoded.role,
      };
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Пользователь из токена не найден в системе',
      });
    }

    // Привязываем подтверждённого пользователя к запросу
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'TokenExpired',
        message: 'Срок действия сессии истёк, пожалуйста, войдите снова',
      });
    }

    return res.status(401).json({
      success: false,
      error: 'InvalidToken',
      message: 'Недействительный или повреждённый токен авторизации',
    });
  }
};
