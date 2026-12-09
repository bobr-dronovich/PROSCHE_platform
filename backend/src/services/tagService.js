// Сервис тегов и фильтров
import { prisma, isPostgresAvailable } from '../config/db.js';
import { mockStore } from '../config/mockDb.js';

export const getAllTags = async () => {
  if (isPostgresAvailable) {
    try {
      return await prisma.tag.findMany({
        orderBy: [{ category: 'asc' }, { name: 'asc' }],
        include: { _count: { select: { designers: true } } },
      });
    } catch (e) {
      throw e;
    }
  }

  return mockStore.tags.map((t) => ({
    ...t,
    _count: {
      designers: mockStore.designerProfiles.filter((dp) => (dp.tagIds || []).includes(t.id)).length,
    },
  }));
};

export const createTag = async ({ name, category = 'specialization', icon = 'tag' }) => {
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
    const error = new Error('Название тега должно содержать от 1 до 100 символов');
    error.status = 400;
    throw error;
  }
  if (typeof category !== 'string' || category.length > 50 || typeof icon !== 'string' || icon.length > 50) {
    const error = new Error('Категория и иконка должны быть строками длиной не более 50 символов');
    error.status = 400;
    throw error;
  }

  if (isPostgresAvailable) {
    try {
      return await prisma.tag.create({
        data: { name: name.trim(), category, icon },
      });
    } catch (e) {
      throw e;
    }
  }

  const newTag = {
    id: mockStore.tags.length + 1,
    name: name.trim(),
    category,
    icon,
    createdAt: new Date(),
  };
  mockStore.tags.push(newTag);
  return newTag;
};
