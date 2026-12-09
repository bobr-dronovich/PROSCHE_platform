// Пустая совместимая структура для старых сервисных веток.
// Сервер не запускается без PostgreSQL, фиктивные записи не подставляются.
export const mockStore = {
  users: [],
  designerProfiles: [],
  tags: [],
  orders: [],
  orderFiles: [],
  messages: [],
  reviews: [],
  auditLogs: [],
};
