// Точка входа в серверное приложение Node.js
import app from './app.js';
import { checkDbConnection } from './config/db.js';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  // Проверяем подключение к базе данных
  const isDatabaseReady = await checkDbConnection();
  if (!isDatabaseReady) {
    throw new Error('PostgreSQL недоступен. Исправьте DATABASE_URL в backend/.env и запустите сервер снова.');
  }

  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 Сервер ПРОЩЕ успешно запущен!`);
    console.log(`🌐 REST API доступен по адресу: http://localhost:${PORT}/api`);
    console.log(`📡 Проверка статуса: http://localhost:${PORT}/api/health`);
    console.log(`====================================================`);
  });
};

startServer().catch((error) => {
  console.error(`⛔ ${error.message}`);
  process.exitCode = 1;
});
