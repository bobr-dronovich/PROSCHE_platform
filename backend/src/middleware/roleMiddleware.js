// Мидлвар разграничения прав доступа по ролям (user / designer / admin)
// Возвращает статус 403 Forbidden если у пользователя недостаточно прав

export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Пользователь не авторизован',
      });
    }

    const userRole = req.user.role;

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: `Доступ запрещён. Требуется одна из ролей: [${allowedRoles.join(', ')}], ваша роль: ${userRole}`,
      });
    }

    next();
  };
};
