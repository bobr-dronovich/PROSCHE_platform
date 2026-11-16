// Скрипт наполнения базы данных начальными данными (Seed)
// Запуск: npm run prisma:seed
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Начинаем посев начальных данных в PostgreSQL...');

  // Хешируем пароли для тестовых аккаунтов
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const userPasswordHash = await bcrypt.hash('password123', 10);

  // 1. Создание тегов (специализации и софт)
  const tagData = [
    { name: 'UI/UX Дизайн', category: 'specialization', icon: 'layout' },
    { name: 'Веб-дизайн', category: 'specialization', icon: 'globe' },
    { name: 'Айдентика', category: 'specialization', icon: 'pen-tool' },
    { name: 'Иллюстрация', category: 'specialization', icon: 'brush' },
    { name: '3D Графика', category: 'specialization', icon: 'box' },
    { name: 'Мобильные приложения', category: 'specialization', icon: 'smartphone' },
    { name: 'Моушн-дизайн', category: 'specialization', icon: 'sparkles' },
    { name: 'Типографика', category: 'specialization', icon: 'type' },
    { name: 'Figma', category: 'software', icon: 'figma' },
    { name: 'Blender 3D', category: 'software', icon: 'blender' },
    { name: 'Adobe Illustrator', category: 'software', icon: 'illustrator' },
    { name: 'Photoshop', category: 'software', icon: 'photoshop' },
  ];

  const createdTags = {};
  for (const t of tagData) {
    const tag = await prisma.tag.upsert({
      where: { name: t.name },
      update: {},
      create: t,
    });
    createdTags[t.name] = tag.id;
  }
  console.log(`✅ Создано/обновлено тегов: ${Object.keys(createdTags).length}`);

  // 2. Создание администратора
  const admin = await prisma.user.upsert({
    where: { email: 'admin@proshe.club' },
    update: {},
    create: {
      email: 'admin@proshe.club',
      passwordHash: adminPasswordHash,
      name: 'Главный Администратор',
      role: 'ADMIN',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
  });
  console.log(`✅ Создан администратор: ${admin.email} (пароль: admin123)`);

  // 3. Создание дизайнеров с портфолио в стиле X / Spotify
  const designersData = [
    {
      name: 'София Нестерова',
      email: 'sofia@proshe.club',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      bannerUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
      bio: 'UI/UX дизайнер с 6-летним опытом. Создаю чистые, минималистичные интерфейсы и строгие дизайн-системы для продуктов в стилистике Swiss Style.',
      telegram: '@sofia_design',
      behance: 'https://behance.net/sofianesterova',
      dribbble: 'https://dribbble.com/sofia',
      minBudget: 45000,
      hourlyRate: 6000,
      completedOrdersCount: 14,
      rating: 4.9,
      reviewsCount: 14,
      tagNames: ['UI/UX Дизайн', 'Веб-дизайн', 'Figma', 'Типографика'],
    },
    {
      name: 'Артём Левин',
      email: 'artem@proshe.club',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      bannerUrl: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1200&q=80',
      bio: '3D Artist и Motion Designer. Работаю на стыке геометрии и кинетической типографики. Оживляю идеи для брендинга и веба.',
      telegram: '@artem_3d',
      behance: 'https://behance.net/artemlevin',
      github: 'https://github.com/artemlevin',
      minBudget: 60000,
      hourlyRate: 8000,
      completedOrdersCount: 9,
      rating: 5.0,
      reviewsCount: 9,
      tagNames: ['3D Графика', 'Моушн-дизайн', 'Blender 3D'],
    },
    {
      name: 'Дана Каримова',
      email: 'dana@proshe.club',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
      bannerUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80',
      bio: 'Графический дизайнер и иллюстратор. Помогаю стартапам обрести характер через выразительную айдентику и журнальную графику.',
      telegram: '@dana_karimova',
      behance: 'https://behance.net/danakarimova',
      instagram: 'https://instagram.com/dana_art',
      minBudget: 35000,
      hourlyRate: 5000,
      completedOrdersCount: 11,
      rating: 4.8,
      reviewsCount: 11,
      tagNames: ['Айдентика', 'Иллюстрация', 'Adobe Illustrator', 'Photoshop'],
    },
    {
      name: 'Марк Воронов',
      email: 'mark@proshe.club',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
      bannerUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
      bio: 'Проектирую мобильные приложения для iOS и Android. Акцент на лаконичность, эргономику и внимание к каждому пикселю.',
      telegram: '@mark_mobile',
      dribbble: 'https://dribbble.com/mark_voronov',
      minBudget: 50000,
      hourlyRate: 7000,
      completedOrdersCount: 8,
      rating: 4.9,
      reviewsCount: 8,
      tagNames: ['Мобильные приложения', 'UI/UX Дизайн', 'Figma'],
    },
  ];

  const createdDesigners = [];
  for (const d of designersData) {
    const user = await prisma.user.upsert({
      where: { email: d.email },
      update: {},
      create: {
        email: d.email,
        passwordHash: userPasswordHash,
        name: d.name,
        role: 'DESIGNER',
        avatarUrl: d.avatarUrl,
      },
    });

    const profile = await prisma.designerProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        bio: d.bio,
        bannerUrl: d.bannerUrl,
        telegram: d.telegram,
        behance: d.behance,
        dribbble: d.dribbble,
        github: d.github,
        instagram: d.instagram,
        minBudget: d.minBudget,
        hourlyRate: d.hourlyRate,
        completedOrdersCount: d.completedOrdersCount,
        rating: d.rating,
        reviewsCount: d.reviewsCount,
      },
    });

    // Привязываем теги
    for (const tagName of d.tagNames) {
      if (createdTags[tagName]) {
        await prisma.designerTag.upsert({
          where: {
            designerProfileId_tagId: {
              designerProfileId: profile.id,
              tagId: createdTags[tagName],
            },
          },
          update: {},
          create: {
            designerProfileId: profile.id,
            tagId: createdTags[tagName],
          },
        });
      }
    }

    createdDesigners.push(user);
    console.log(`✅ Создан дизайнер: ${user.name} (${user.email}, пароль: password123)`);
  }

  // 4. Создание клиентов (пользователей)
  const client1 = await prisma.user.upsert({
    where: { email: 'erzhan@proshe.club' },
    update: {},
    create: {
      email: 'erzhan@proshe.club',
      passwordHash: userPasswordHash,
      name: 'Ержан Сабитов',
      role: 'USER',
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    },
  });

  const client2 = await prisma.user.upsert({
    where: { email: 'alina@proshe.club' },
    update: {},
    create: {
      email: 'alina@proshe.club',
      passwordHash: userPasswordHash,
      name: 'Алина Бекетова',
      role: 'USER',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    },
  });

  console.log(`✅ Созданы клиенты: ${client1.email}, ${client2.email} (пароль: password123)`);

  // 5. Создание демонстрационного заказа со сквозным чатом
  const sampleOrder = await prisma.order.create({
    data: {
      title: 'Редизайн главной страницы FinTech стартапа',
      description: 'Необходимо разработать чистый, минималистичный дизайн главной страницы в стиле deardesigners с адаптивной версией.',
      status: 'AWAITING_PAYMENT',
      price: 65000,
      serviceFee: 3250,
      totalAmount: 68250,
      paymentMethod: 'Банковская карта',
      paymentStatus: 'PENDING',
      clientId: client1.id,
      designerId: createdDesigners[0].id, // София Нестерова
    },
  });

  // Файл макета (заблокирован до оплаты!)
  const orderFile = await prisma.orderFile.create({
    data: {
      orderId: sampleOrder.id,
      fileName: 'fintech-homepage-final.fig',
      fileUrl: '/uploads/sample-fintech-design.fig',
      fileSize: 14857600,
      fileType: 'fig',
      isLocked: true,
    },
  });

  // История сообщений чата
  await prisma.message.createMany({
    data: [
      {
        orderId: sampleOrder.id,
        senderId: client1.id,
        content: 'Здравствуйте, София! Нам очень понравились ваши работы в портфолио. Хотим заказать редизайн лендинга.',
        type: 'TEXT',
      },
      {
        orderId: sampleOrder.id,
        senderId: createdDesigners[0].id,
        content: 'Добрый день, Ержан! Спасибо за обращение. Готова взяться, проект отлично подходит под мой профиль.',
        type: 'TEXT',
      },
      {
        orderId: sampleOrder.id,
        senderId: createdDesigners[0].id,
        content: 'Статус проекта изменён на: 🎨 В работе',
        type: 'STATUS_UPDATE',
        meta: JSON.stringify({ icon: '🎨', statusName: 'В работе' }),
      },
      {
        orderId: sampleOrder.id,
        senderId: createdDesigners[0].id,
        content: 'Макеты согласованы! Прикрепляю финальный исходник. После подтверждения оплаты файлы мгновенно станут доступны для скачивания.',
        type: 'PAYMENT_REQUEST',
        meta: JSON.stringify({
          price: 65000,
          serviceFee: 3250,
          feePercent: 5,
          totalAmount: 68250,
          paymentMethod: 'Банковская карта',
          note: 'Финальный исходник в Figma + векторные SVG иконки.',
          file: {
            id: orderFile.id,
            fileName: orderFile.fileName,
            fileType: 'fig',
            fileSize: orderFile.fileSize,
            isLocked: true,
          },
        }),
      },
    ],
  });

  console.log(`✅ Создан демонстрационный проект #${sampleOrder.id} со сквозным чатом и счётом`);
  console.log('🚀 Посев данных успешно завершён!');
}

main()
  .catch((e) => {
    console.error('Ошибка сида:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
