import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const tagData = [
  { name: 'UI/UX Дизайн', category: 'specialization', icon: 'layout' },
  { name: 'Веб-дизайн', category: 'specialization', icon: 'globe' },
  { name: 'Айдентика', category: 'specialization', icon: 'pen-tool' },
  { name: 'Иллюстрация', category: 'specialization', icon: 'brush' },
  { name: '3D Графика', category: 'specialization', icon: 'box' },
  { name: 'Мобильные приложения', category: 'specialization', icon: 'smartphone' },
  { name: 'Моушн-дизайн', category: 'specialization', icon: 'sparkles' },
  { name: 'Типографика', category: 'specialization', icon: 'type' },
  { name: 'Дизайн логотипа', category: 'specialization', icon: 'pen-tool' },
  { name: 'Figma', category: 'software', icon: 'figma' },
  { name: 'Blender 3D', category: 'software', icon: 'blender' },
  { name: 'Adobe Illustrator', category: 'software', icon: 'illustrator' },
  { name: 'Photoshop', category: 'software', icon: 'photoshop' },
];

const accountData = [
  { email: 'client@proshe.club', name: 'Заказчик', role: 'USER' },
  { email: 'designer@proshe.club', name: 'Дизайнер', role: 'DESIGNER' },
  { email: 'admin@proshe.club', name: 'Администратор', role: 'ADMIN' },
];

const legacyDemoEmails = [
  'sofia@proshe.club',
  'artem@proshe.club',
  'dana@proshe.club',
  'mark@proshe.club',
  'erzhan@proshe.club',
  'alina@proshe.club',
];

async function main() {
  // Удаляем только записи, созданные прежним сидом для демонстрации.
  await prisma.order.deleteMany({
    where: { title: 'Редизайн главной страницы FinTech стартапа' },
  });
  await prisma.user.deleteMany({ where: { email: { in: legacyDemoEmails } } });

  for (const tag of tagData) {
    await prisma.tag.upsert({
      where: { name: tag.name },
      update: { category: tag.category, icon: tag.icon },
      create: tag,
    });
  }

  const credentials = [];
  for (const account of accountData) {
    const password = randomBytes(24).toString('base64url');
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.upsert({
      where: { email: account.email },
      update: { name: account.name, role: account.role, passwordHash },
      create: { ...account, passwordHash },
    });

    if (account.role === 'DESIGNER') {
      await prisma.designerProfile.upsert({
        where: { userId: user.id },
        update: {},
        create: { userId: user.id },
      });
    }

    credentials.push({ email: account.email, password });
  }

  console.log('Созданы три аккаунта. Сохраните пароли из этого вывода:');
  credentials.forEach(({ email, password }) => console.log(`${email}\t${password}`));
  console.log('Добавлены справочные теги; демонстрационные аккаунты и проект удалены.');
}

main()
  .catch((error) => {
    console.error('Не удалось подготовить начальные данные:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
