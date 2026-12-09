// Сервис дизайнеров: каталог, фильтрация по тегам и кастомизация профиля (в стиле X / Spotify)
import { prisma, isPostgresAvailable } from '../config/db.js';
import { mockStore } from '../config/mockDb.js';
import { logAction } from './auditService.js';

export const getDesigners = async ({ tagIds, minRating, maxBudget, limit = 20, page = 1 }) => {
  const badRequest = (message) => Object.assign(new Error(message), { status: 400 });
  if (!Number.isInteger(limit) || limit < 1 || limit > 100 || !Number.isInteger(page) || page < 1) {
    throw badRequest('Параметры page и limit должны быть целыми числами; limit: от 1 до 100');
  }
  if (minRating !== undefined && minRating !== '' && (!Number.isFinite(Number(minRating)) || Number(minRating) < 0 || Number(minRating) > 5)) {
    throw badRequest('minRating должен быть числом от 0 до 5');
  }
  if (maxBudget !== undefined && maxBudget !== '' && (!Number.isFinite(Number(maxBudget)) || Number(maxBudget) < 0)) {
    throw badRequest('maxBudget должен быть неотрицательным числом');
  }
  const parsedTagIds = tagIds === undefined || tagIds === '' ? [] : (Array.isArray(tagIds) ? tagIds : String(tagIds).split(',')).map(Number);
  if (parsedTagIds.some((id) => !Number.isInteger(id) || id < 1)) throw badRequest('tagIds должны содержать положительные целые числа');

  if (isPostgresAvailable) {
    try {
      const where = { role: 'DESIGNER', designerProfile: { isNot: null } };
      const profileWhere = {};
      if (minRating) profileWhere.rating = { gte: Number(minRating) };
      if (maxBudget) profileWhere.minBudget = { lte: Number(maxBudget) };

      if (tagIds && tagIds.length > 0) {
        profileWhere.tags = { some: { tagId: { in: parsedTagIds } } };
      }
      where.designerProfile = profileWhere;

      const skip = (page - 1) * limit;
      const [designers, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: limit,
          orderBy: { designerProfile: { rating: 'desc' } },
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
            createdAt: true,
            designerProfile: {
              include: { tags: { include: { tag: true } } },
            },
          },
        }),
        prisma.user.count({ where }),
      ]);
      return { designers, total, page, totalPages: Math.ceil(total / limit) };
    } catch (e) {
      throw e;
    }
  }

  // Fallback Mock Store
  const parsedTagFilter = parsedTagIds.length > 0 ? parsedTagIds : null;

  let filtered = mockStore.users.filter((u) => {
    if (u.role !== 'DESIGNER') return false;
    const profile = mockStore.designerProfiles.find((dp) => dp.userId === u.id);
    if (!profile) return false;

    if (minRating && profile.rating < Number(minRating)) return false;
    if (maxBudget && profile.minBudget > Number(maxBudget)) return false;
    if (parsedTagFilter) {
      const hasAnyTag = parsedTagFilter.some((tId) => (profile.tagIds || []).includes(tId));
      if (!hasAnyTag) return false;
    }
    return true;
  });

  const total = filtered.length;
  const skip = (page - 1) * limit;
  const designers = filtered.slice(skip, skip + limit).map((u) => {
    const profile = mockStore.designerProfiles.find((dp) => dp.userId === u.id);
    const tags = (profile.tagIds || []).map((tId) => ({
      tag: mockStore.tags.find((t) => t.id === tId),
    }));

    return {
      id: u.id,
      name: u.name,
      email: u.email,
      avatarUrl: u.avatarUrl,
      createdAt: u.createdAt,
      designerProfile: {
        ...profile,
        tags,
      },
    };
  });

  return { designers, total, page, totalPages: Math.ceil(total / limit) };
};

export const getDesignerById = async (designerId) => {
  const numId = Number(designerId);
  if (!Number.isInteger(numId) || numId < 1) {
    const error = new Error('ID дизайнера должен быть положительным целым числом');
    error.status = 400;
    throw error;
  }

  if (isPostgresAvailable) {
    try {
      const designer = await prisma.user.findFirst({
        where: { id: numId, role: 'DESIGNER' },
        select: {
          id: true,
          name: true,
          email: true,
          avatarUrl: true,
          createdAt: true,
          designerProfile: {
            include: { tags: { include: { tag: true } } },
          },
          reviewsReceived: {
            orderBy: { createdAt: 'desc' },
            include: { author: { select: { id: true, name: true, avatarUrl: true } } },
          },
          _count: {
            select: { designerOrders: { where: { paymentStatus: 'PAID' } } },
          },
        },
      });
      if (designer) return designer;
    } catch (e) {
      throw e;
    }
  }

  // Fallback Mock Store
  const user = mockStore.users.find((u) => u.id === numId && u.role === 'DESIGNER');
  if (!user) {
    const error = new Error('Дизайнер не найден');
    error.status = 404;
    throw error;
  }

  const profile = mockStore.designerProfiles.find((dp) => dp.userId === user.id);
  const tags = profile
    ? (profile.tagIds || []).map((tId) => ({ tag: mockStore.tags.find((t) => t.id === tId) }))
    : [];

  const reviews = mockStore.reviews
    .filter((r) => r.designerId === user.id)
    .map((r) => {
      const author = mockStore.users.find((u) => u.id === r.authorId);
      return {
        ...r,
        author: author ? { id: author.id, name: author.name, avatarUrl: author.avatarUrl } : null,
      };
    });

  const paidOrdersCount = mockStore.orders.filter(
    (o) => o.designerId === user.id && o.paymentStatus === 'PAID'
  ).length;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
    designerProfile: {
      ...profile,
      tags,
    },
    reviewsReceived: reviews,
    _count: {
      designerOrders: paidOrdersCount,
    },
  };
};

export const updateDesignerProfile = async (userId, data) => {
  if (data.name !== undefined) {
    const name = typeof data.name === 'string' ? data.name.trim() : '';
    if (!name || name.length > 40) {
      const error = new Error('Ник должен содержать от 1 до 40 символов');
      error.status = 400;
      throw error;
    }
    data.name = name;
  }
  if (isPostgresAvailable) {
    try {
      const user = await prisma.user.findUnique({ where: { id: userId }, include: { designerProfile: true } });
      if (!user || user.role !== 'DESIGNER') {
        const error = new Error('Только дизайнеры могут настраивать портфолио');
        error.status = 403;
        throw error;
      }

      let avatarUrl = user.avatarUrl;
      if (data.name !== undefined || data.avatarUrl !== undefined) {
        const updatedUser = await prisma.user.update({
          where: { id: userId },
          data: {
            ...(data.name !== undefined ? { name: data.name.trim() } : {}),
            ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl || null } : {}),
          },
        });
        avatarUrl = updatedUser.avatarUrl;
      }

      const profileFields = ['bio', 'bannerUrl', 'telegram', 'behance', 'dribbble', 'github', 'vk', 'instagram', 'website', 'minBudget', 'hourlyRate'];
      const profileData = {};
      for (const field of profileFields) {
        if (data[field] !== undefined) {
          profileData[field] = (field === 'minBudget' || field === 'hourlyRate')
            ? Number(data[field])
            : field === 'bannerUrl' && data[field] === '' ? null : data[field];
        }
      }

      if (data.tagIds && Array.isArray(data.tagIds)) {
        await prisma.designerTag.deleteMany({ where: { designerProfileId: user.designerProfile.id } });
        if (data.tagIds.length > 0) {
          await prisma.designerTag.createMany({
            data: data.tagIds.map((tId) => ({ designerProfileId: user.designerProfile.id, tagId: Number(tId) })),
          });
        }
      }

      const updated = await prisma.designerProfile.update({
        where: { userId },
        data: profileData,
        include: { tags: { include: { tag: true } } },
      });
      await logAction(userId, 'PROFILE_UPDATED', `Дизайнер ${user.name} обновил профиль`);
      return { ...updated, avatarUrl };
    } catch (e) {
      throw e;
    }
  }

  // Fallback Mock Store
  const user = mockStore.users.find((u) => u.id === userId);
  if (!user || user.role !== 'DESIGNER') {
    const error = new Error('Только дизайнеры могут настраивать портфолио');
    error.status = 403;
    throw error;
  }

  if (data.name !== undefined) user.name = data.name.trim();
  if (data.avatarUrl !== undefined) user.avatarUrl = data.avatarUrl || null;

  let profile = mockStore.designerProfiles.find((dp) => dp.userId === userId);
  if (!profile) {
    profile = { id: mockStore.designerProfiles.length + 1, userId, rating: 0.0, reviewsCount: 0, completedOrdersCount: 0 };
    mockStore.designerProfiles.push(profile);
  }

  const fields = ['bio', 'bannerUrl', 'telegram', 'behance', 'dribbble', 'github', 'vk', 'instagram', 'website'];
  for (const f of fields) {
    if (data[f] !== undefined) profile[f] = f === 'bannerUrl' && data[f] === '' ? null : data[f];
  }
  if (data.minBudget !== undefined) profile.minBudget = Number(data.minBudget);
  if (data.hourlyRate !== undefined) profile.hourlyRate = Number(data.hourlyRate);
  if (data.tagIds && Array.isArray(data.tagIds)) {
    profile.tagIds = data.tagIds.map(Number);
  }

  const tags = (profile.tagIds || []).map((tId) => ({ tag: mockStore.tags.find((t) => t.id === tId) }));
  await logAction(userId, 'PROFILE_UPDATED', `Дизайнер ${user.name} обновил профиль`);

  return { ...profile, tags, avatarUrl: user.avatarUrl };
};
