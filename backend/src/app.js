// Основное приложение Express
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import apiRoutes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Настройка CORS
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Логирование HTTP-запросов
app.use(morgan('dev'));

// Парсинг JSON и URL-encoded
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Раздача загруженных макетов и статических файлов
const uploadsPath = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}
app.use('/uploads', express.static(uploadsPath));
app.use(express.static(path.join(__dirname, '../../public')));

// Подключение REST API маршрутов
app.use('/api', apiRoutes);

// Проверка здоровья сервиса
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'ПРОЩЕ REST API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Если собран фронтенд (dist), раздаем его напрямую через Express
const distPath = path.join(__dirname, '../../frontend/dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  // Любой не-API маршрут направляем на index.html фронтенда (SPA)
  app.use((req, res, next) => {
    if (req.originalUrl.startsWith('/api') || req.originalUrl.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Обработка несуществующих маршрутов API (404)
app.use(notFoundHandler);

// Централизованная обработка ошибок (400, 401, 403, 404, 409, 500)
app.use(errorHandler);

export default app;
