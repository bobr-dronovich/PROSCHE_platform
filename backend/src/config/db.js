// Подключение к базе данных PostgreSQL через Prisma Client
// Предусмотрена автоматическая проверка доступности сервера PostgreSQL
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

export let isPostgresAvailable = false;

// Проверка подключения при старте сервера
export const checkDbConnection = async () => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    isPostgresAvailable = true;
    console.log('✅ [PostgreSQL] Успешное подключение к PostgreSQL через Prisma!');
    return true;
  } catch (error) {
    isPostgresAvailable = false;
    console.warn('⚠️ [PostgreSQL]: Сервер БД на порту 5432 не отвечает.');
    console.warn('   Сервер автоматически активирует встроенный Storage Fallback для моментальной демонстрации.');
    console.warn('   Для переключения на живой PostgreSQL следуйте инструкции в README.md (pgAdmin 4).');
    return false;
  }
};
