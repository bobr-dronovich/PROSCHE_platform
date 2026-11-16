-- ====================================================================
-- КУРСОВАЯ РАБОТА: Скрипт инициализации БД PostgreSQL для pgAdmin 4
-- Тема: «Разработка REST API для платформы взаимодействия клиентов и веб-дизайнеров»
-- Проект: «ПРОЩЕ»
-- ====================================================================

-- 1. Создание перечислений (ENUM)
DO $$ BEGIN
    CREATE TYPE "Role" AS ENUM ('USER', 'DESIGNER', 'ADMIN');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "OrderStatus" AS ENUM ('DISCUSSING', 'IN_PROGRESS', 'APPROVED', 'AWAITING_PAYMENT', 'COMPLETED', 'CANCELLED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'REFUNDED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "MessageType" AS ENUM ('TEXT', 'STATUS_UPDATE', 'PAYMENT_REQUEST', 'PAYMENT_SUCCESS', 'FILE_ATTACHED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Таблица пользователей
CREATE TABLE IF NOT EXISTS "users" (
    "id" SERIAL PRIMARY KEY,
    "email" VARCHAR(255) NOT NULL UNIQUE,
    "passwordHash" VARCHAR(255) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "avatarUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Таблица профилей дизайнеров (расширенная информация в стиле X / Spotify)
CREATE TABLE IF NOT EXISTS "designer_profiles" (
    "id" SERIAL PRIMARY KEY,
    "userId" INTEGER NOT NULL UNIQUE REFERENCES "users"("id") ON DELETE CASCADE,
    "bio" TEXT,
    "bannerUrl" TEXT,
    "telegram" VARCHAR(100),
    "behance" VARCHAR(255),
    "dribbble" VARCHAR(255),
    "github" VARCHAR(255),
    "vk" VARCHAR(255),
    "instagram" VARCHAR(255),
    "website" VARCHAR(255),
    "minBudget" INTEGER NOT NULL DEFAULT 5000,
    "hourlyRate" INTEGER NOT NULL DEFAULT 2000,
    "completedOrdersCount" INTEGER NOT NULL DEFAULT 0,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 5.0,
    "reviewsCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Таблица тегов (специализации и программы с иконками)
CREATE TABLE IF NOT EXISTS "tags" (
    "id" SERIAL PRIMARY KEY,
    "name" VARCHAR(100) NOT NULL UNIQUE,
    "category" VARCHAR(50) NOT NULL DEFAULT 'specialization',
    "icon" VARCHAR(50) NOT NULL DEFAULT 'tag',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. Таблица связей дизайнеров и тегов (многие-ко-многим)
CREATE TABLE IF NOT EXISTS "designer_tags" (
    "id" SERIAL PRIMARY KEY,
    "designerProfileId" INTEGER NOT NULL REFERENCES "designer_profiles"("id") ON DELETE CASCADE,
    "tagId" INTEGER NOT NULL REFERENCES "tags"("id") ON DELETE CASCADE,
    CONSTRAINT "unique_designer_tag" UNIQUE ("designerProfileId", "tagId")
);

-- 6. Таблица заказов / проектов (Главная CRUD-сущность)
CREATE TABLE IF NOT EXISTS "orders" (
    "id" SERIAL PRIMARY KEY,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'DISCUSSING',
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "serviceFee" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "totalAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "paymentMethod" VARCHAR(100),
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "paidAt" TIMESTAMP(3),
    "clientId" INTEGER NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
    "designerId" INTEGER NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7. Таблица файлов проектов (поддерживает PNG, JPG, SVG, AI, PSD, ZIP, блокируются до оплаты)
CREATE TABLE IF NOT EXISTS "order_files" (
    "id" SERIAL PRIMARY KEY,
    "orderId" INTEGER NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
    "fileName" VARCHAR(255) NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL DEFAULT 0,
    "fileType" VARCHAR(50) NOT NULL,
    "isLocked" BOOLEAN NOT NULL DEFAULT true,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. Таблица сообщений чата (со сквозным доступом и статусами)
CREATE TABLE IF NOT EXISTS "messages" (
    "id" SERIAL PRIMARY KEY,
    "orderId" INTEGER NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
    "senderId" INTEGER NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "content" TEXT NOT NULL,
    "type" "MessageType" NOT NULL DEFAULT 'TEXT',
    "meta" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9. Таблица отзывов и 5-звёздочных оценок
CREATE TABLE IF NOT EXISTS "reviews" (
    "id" SERIAL PRIMARY KEY,
    "orderId" INTEGER NOT NULL UNIQUE REFERENCES "orders"("id") ON DELETE CASCADE,
    "authorId" INTEGER NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "designerId" INTEGER NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "rating" INTEGER NOT NULL DEFAULT 5,
    "comment" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10. Журнал аудита действий пользователей (для администратора)
CREATE TABLE IF NOT EXISTS "audit_logs" (
    "id" SERIAL PRIMARY KEY,
    "userId" INTEGER REFERENCES "users"("id") ON DELETE SET NULL,
    "action" VARCHAR(100) NOT NULL,
    "details" TEXT NOT NULL,
    "ipAddress" VARCHAR(50),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
