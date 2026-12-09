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
  if (typeof email !== 'string' || typeof password !== 'string' || typeof name !== 'string') {
    const error = new Error('Заполните обязательные поля: email, пароль и имя');
    error.status = 400;
    throw error;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedName = name.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) {
    const error = new Error('Укажите корректный email');
    error.status = 400;
    throw error;
  }
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    const error = new Error('Пароль должен содержать не менее 8 символов и не более 72 байт');
    error.status = 400;
    throw error;
  }
  if (normalizedName.length < 2 || normalizedName.length > 80) {
    const error = new Error('Имя должно содержать от 2 до 80 символов');
    error.status = 400;
    throw error;
  }

  // Публичная регистрация допускает роли USER или DESIGNER, роль ADMIN запрещена!
  let assignedRole = 'USER';
  if (role === 'DESIGNER' || role === 'designer') {
    assignedRole = 'DESIGNER';
  }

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
            name: normalizedName,
            role: assignedRole,
          },
        });

        if (assignedRole === 'DESIGNER') {
          await tx.designerProfile.create({
            data: {
              userId: user.id,
              bio: 'Привет! Я веб-дизайнер на платформе ПРОЩЕ.',
              bannerUrl: null,
              telegram: '@designer',
              rating: 0.0,
              reviewsCount: 0,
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
      throw err;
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
    name: normalizedName,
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
      bannerUrl: null,
      telegram: '@designer',
      minBudget: 25000,
      hourlyRate: 3000,
      completedOrdersCount: 0,
      rating: 0.0,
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
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    const error = new Error('Укажите email и пароль для входа');
    error.status = 400;
    throw error;
  }

  const normalizedEmail = email.trim().toLowerCase();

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
      throw err;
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
      throw e;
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

export const updateUserAvatar = async (userId, avatarUrl) => {
  if (isPostgresAvailable) {
    try {
      const user = await prisma.user.update({ where: { id: userId }, data: { avatarUrl } });
      await logAction(userId, 'AVATAR_UPDATED', `Обновлён аватар пользователя ${user.email}`);
      return sanitizeUser(user);
    } catch (error) {
      throw error;
    }
  }

  const user = mockStore.users.find((item) => item.id === userId);
  if (!user) {
    const error = new Error('Пользователь не найден');
    error.status = 404;
    throw error;
  }
  user.avatarUrl = avatarUrl;
  await logAction(userId, 'AVATAR_UPDATED', `Обновлён аватар пользователя ${user.email}`);
  return sanitizeUser(user);
};

export const updateUserProfile = async (userId, name) => {
  const normalizedName = typeof name === 'string' ? name.trim() : '';
  if (!normalizedName || normalizedName.length > 40) {
    const error = new Error('Ник должен содержать от 1 до 40 символов');
    error.status = 400;
    throw error;
  }

  if (isPostgresAvailable) {
    const user = await prisma.user.update({
      where: { id: Number(userId) },
      data: { name: normalizedName },
    });
    await logAction(user.id, 'PROFILE_NAME_UPDATED', `Обновлён ник пользователя ${user.email}`);
    return sanitizeUser(user);
  }

  const user = mockStore.users.find((item) => item.id === Number(userId));
  if (!user) {
    const error = new Error('Пользователь не найден');
    error.status = 404;
    throw error;
  }
  user.name = normalizedName;
  await logAction(user.id, 'PROFILE_NAME_UPDATED', `Обновлён ник пользователя ${user.email}`);
  return sanitizeUser(user);
};
