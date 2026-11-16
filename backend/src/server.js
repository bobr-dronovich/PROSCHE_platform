// Точка входа в серверное приложение Node.js
import app from './app.js';
import { checkDbConnection } from './config/db.js';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Проверяем подключение к базе данных
  await checkDbConnection();

  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 Сервер ПРОЩЕ успешно запущен!`);
    console.log(`🌐 REST API доступен по адресу: http://localhost:${PORT}/api`);
    console.log(`📡 Проверка статуса: http://localhost:${PORT}/api/health`);
    console.log(`====================================================`);
  });
};

startServer();
