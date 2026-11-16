// Адаптер для надёжной работы REST API
// Если PostgreSQL запущен — все запросы идут через Prisma ORM.
// Если PostgreSQL не запущен локально — используется резервное хранилище mockStore.
import { prisma, isPostgresAvailable } from '../config/db.js';
import { mockStore } from '../config/mockDb.js';

export const useStore = () => {
  return {
    isPostgres: isPostgresAvailable,
    prisma,
    mock: mockStore,
  };
};
