// Централизованный обработчик ошибок Express
// Возвращает строгие статусы HTTP (400, 401, 403, 404, 409, 500) и понятный JSON

export const errorHandler = (err, req, res, next) => {
  console.error('💥 [Server Error]:', err);

  // 1. Ошибки Prisma
  if (err.code === 'P2002') {
    // Нарушение уникального ограничения (например email или уникальный тег)
    const target = err.meta?.target ? err.meta.target.join(', ') : 'поле';
    return res.status(409).json({
      success: false,
      error: 'Conflict',
      message: `Запись с таким значением (${target}) уже существует`,
    });
  }

  if (err.code === 'P2025') {
    // Запись не найдена в Prisma
    return res.status(404).json({
      success: false,
      error: 'NotFound',
      message: 'Запрашиваемый ресурс не найден в базе данных',
    });
  }

  // 2. Ошибки валидации входных данных
  if (err.name === 'ValidationError' || err.status === 400) {
    return res.status(400).json({
      success: false,
      error: 'BadRequest',
      message: err.message || 'Некорректные входные данные запроса',
      details: err.details || null,
    });
  }

  // 3. Ошибки авторизации
  if (err.status === 401) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: err.message || 'Требуется авторизация',
    });
  }

  if (err.status === 403) {
    return res.status(403).json({
      success: false,
      error: 'Forbidden',
      message: err.message || 'Недостаточно прав для выполнения операции',
    });
  }

  if (err.status === 404) {
    return res.status(404).json({
      success: false,
      error: 'NotFound',
      message: err.message || 'Ресурс не найден',
    });
  }

  // 4. Ошибки Multer (загрузка файлов)
  if (err.name === 'MulterError') {
    return res.status(400).json({
      success: false,
      error: 'FileUploadError',
      message: `Ошибка загрузки файла: ${err.message}`,
    });
  }

  // 5. Внутренняя ошибка сервера (500)
  const statusCode = err.statusCode || err.status || 500;
  return res.status(statusCode).json({
    success: false,
    error: 'InternalServerError',
    message: err.message || 'Произошла непредвиденная ошибка на сервере',
  });
};

// Обработчик для несуществующих маршрутов (404)
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: 'NotFound',
    message: `Маршрут ${req.method} ${req.originalUrl} не найден на сервере`,
  });
};
