// Сервис аутентификации пользователей
// Реализует регистрацию, безопасное хеширование паролей, вход и генерацию JWT
import bcrypt from 'bcryptjs';
import { prisma, isPostgresAvailable } from '../config/db.js';
import { mockStore } from '../config/mockDb.js';
import { generateToken } from '../config/jwt.js';
import { logAction } from './auditService.js';

const sanitizeUser = (user) => {
  if (!user) return null;
  const { passwordHash, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

export const registerUser = async ({ email, password, name, role = 'USER', ipAddress = null }) => {
  if (!email || !password || !name) {
    const error = new Error('Заполните обязательные поля: email, пароль и имя');
    error.status = 400;
    throw error;
  }

  // Публичная регистрация допускает роли USER или DESIGNER, роль ADMIN запрещена!
  let assignedRole = 'USER';
  if (role === 'DESIGNER' || role === 'designer') {
    assignedRole = 'DESIGNER';
  }

  const normalizedEmail = email.toLowerCase().trim();

  // 1. Если PostgreSQL доступен, работаем через Prisma
  if (isPostgresAvailable) {
    try {
      const existingUser = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });

      if (existingUser) {
        const error = new Error('Пользователь с таким email уже зарегистрирован');
        error.status = 409;
        throw error;
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const newUser = await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            email: normalizedEmail,
            passwordHash,
            name: name.trim(),
            role: assignedRole,
          },
        });

        if (assignedRole === 'DESIGNER') {
          await tx.designerProfile.create({
            data: {
              userId: user.id,
              bio: 'Привет! Я веб-дизайнер на платформе ПРОЩЕ.',
              bannerUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
              telegram: '@designer',
            },
          });
        }
        return user;
      });

      await logAction(newUser.id, 'USER_REGISTER', `Зарегистрирован пользователь ${newUser.email} (${assignedRole})`, ipAddress);

      const token = generateToken({
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
        name: newUser.name,
      });

      return { user: sanitizeUser(newUser), token };
    } catch (err) {
      if (err.status) throw err;
    }
  }

  // 2. Резервный режим (Mock Store)
  const existingInMock = mockStore.users.find((u) => u.email === normalizedEmail);
  if (existingInMock) {
    const error = new Error('Пользователь с таким email уже зарегистрирован');
    error.status = 409;
    throw error;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  const newId = mockStore.users.length > 0 ? Math.max(...mockStore.users.map((u) => u.id)) + 1 : 1;

  const newUser = {
    id: newId,
    email: normalizedEmail,
    passwordHash,
    name: name.trim(),
    role: assignedRole,
    avatarUrl: null,
    createdAt: new Date(),
  };

  mockStore.users.push(newUser);

  if (assignedRole === 'DESIGNER') {
    mockStore.designerProfiles.push({
      id: mockStore.designerProfiles.length + 1,
      userId: newUser.id,
      bio: 'Привет! Я веб-дизайнер на платформе ПРОЩЕ.',
      bannerUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
      telegram: '@designer',
      minBudget: 25000,
      hourlyRate: 3000,
      completedOrdersCount: 0,
      rating: 5.0,
      reviewsCount: 0,
      tagIds: [1, 2],
    });
  }

  await logAction(newUser.id, 'USER_REGISTER', `Зарегистрирован пользователь ${newUser.email} (${assignedRole})`, ipAddress);

  const token = generateToken({
    id: newUser.id,
    email: newUser.email,
    role: newUser.role,
    name: newUser.name,
  });

  return { user: sanitizeUser(newUser), token };
};

export const loginUser = async ({ email, password, ipAddress = null }) => {
  if (!email || !password) {
    const error = new Error('Укажите email и пароль для входа');
    error.status = 400;
    throw error;
  }

  const normalizedEmail = email.toLowerCase().trim();

  // 1. Попытка через Prisma PostgreSQL
  if (isPostgresAvailable) {
    try {
      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        include: {
          designerProfile: {
            include: { tags: { include: { tag: true } } },
          },
        },
      });

      if (user) {
        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
          const error = new Error('Неверный email или пароль');
          error.status = 401;
          throw error;
        }

        await logAction(user.id, 'USER_LOGIN', `Успешный вход в аккаунт ${user.email}`, ipAddress);

        const token = generateToken({
          id: user.id,
          email: user.email,
          role: user.role,
          name: user.name,
        });

        return { user: sanitizeUser(user), token };
      }
    } catch (err) {
      if (err.status) throw err;
    }
  }

  // 2. Резервный режим (Mock Store)
  const user = mockStore.users.find((u) => u.email === normalizedEmail);
  if (!user) {
    const error = new Error('Неверный email или пароль');
    error.status = 401;
    throw error;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    const error = new Error('Неверный email или пароль');
    error.status = 401;
    throw error;
  }

  const designerProfile = mockStore.designerProfiles.find((dp) => dp.userId === user.id);
  const profileWithTags = designerProfile
    ? {
        ...designerProfile,
        tags: (designerProfile.tagIds || []).map((tId) => ({
          tag: mockStore.tags.find((t) => t.id === tId),
        })),
      }
    : null;

  const fullUser = {
    ...user,
    designerProfile: profileWithTags,
  };

  await logAction(user.id, 'USER_LOGIN', `Успешный вход в аккаунт ${user.email}`, ipAddress);

  const token = generateToken({
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });

  return { user: sanitizeUser(fullUser), token };
};

export const getCurrentUser = async (userId) => {
  if (isPostgresAvailable) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: Number(userId) },
        include: {
          designerProfile: {
            include: { tags: { include: { tag: true } } },
          },
          _count: {
            select: { clientOrders: true, designerOrders: true },
          },
        },
      });
      if (user) return sanitizeUser(user);
    } catch (e) {
      // fallback
    }
  }

  const user = mockStore.users.find((u) => u.id === Number(userId));
  if (!user) {
    const error = new Error('Пользователь не найден');
    error.status = 404;
    throw error;
  }

  const designerProfile = mockStore.designerProfiles.find((dp) => dp.userId === user.id);
  const profileWithTags = designerProfile
    ? {
        ...designerProfile,
        tags: (designerProfile.tagIds || []).map((tId) => ({
          tag: mockStore.tags.find((t) => t.id === tId),
        })),
      }
    : null;

  return sanitizeUser({
    ...user,
    designerProfile: profileWithTags,
    _count: {
      clientOrders: mockStore.orders.filter((o) => o.clientId === user.id).length,
      designerOrders: mockStore.orders.filter((o) => o.designerId === user.id).length,
    },
  });
};
