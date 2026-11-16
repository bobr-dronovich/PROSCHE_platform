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
      // fallback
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
  if (!name || !name.trim()) {
    const error = new Error('Название тега не может быть пустым');
    error.status = 400;
    throw error;
  }

  if (isPostgresAvailable) {
    try {
      return await prisma.tag.create({
        data: { name: name.trim(), category, icon },
      });
    } catch (e) {
      if (e.status) throw e;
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
