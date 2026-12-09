import React from 'react';
import { X, Star, CheckCircle, Edit3, Briefcase } from 'lucide-react';
import { getTagIcon } from '../utils/tagIcons.jsx';
import { Avatar, isDemoImage } from '../utils/avatar.jsx';

// Иконки соцсетей — ссылки и SVG-логотипы текстом
const SOCIAL_ICONS = {
  behance:  { label: 'Be', title: 'Behance' },
  dribbble: { label: 'Dr', title: 'Dribbble' },
  instagram: { label: 'IG', title: 'Instagram' },
  vk:       { label: 'VK', title: 'ВКонтакте' },
  twitter:  { label: 'X', title: 'X (Twitter)' },
  telegram: { label: 'TG', title: 'Telegram' },
  linkedin: { label: 'in', title: 'LinkedIn' },
  youtube:  { label: 'YT', title: 'YouTube' },
  github:   { label: 'GH', title: 'GitHub' },
  figma:    { label: 'Fig', title: 'Figma' },
};

export const DesignerProfileModal = ({
  designer,
  currentUser,
  onClose,
  onOrder,
  onEditProfile,
}) => {
  if (!designer) return null;

  const profile = designer.designerProfile || {};
  const tags = Array.isArray(profile.tags)
    ? profile.tags.map((entry) => entry?.tag || entry).filter((tag) => tag?.id && tag?.name)
    : [];
  const reviews = Array.isArray(designer.reviewsReceived) ? designer.reviewsReceived.filter(Boolean) : [];
  const isOwner = currentUser && currentUser.id === designer.id;

  const createdAt = designer.createdAt ? new Date(designer.createdAt) : null;
  const registrationDate = createdAt && !Number.isNaN(createdAt.getTime())
    ? createdAt.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })
    : 'дата регистрации не указана';

  // Парсим соцсети из profile
  let savedSocialLinks = {};
  if (profile.socialLinks) {
    try {
      const parsed = typeof profile.socialLinks === 'string'
        ? JSON.parse(profile.socialLinks)
        : profile.socialLinks;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) savedSocialLinks = parsed;
    } catch {
      // Старые или повреждённые ссылки не должны ломать просмотр профиля.
    }
  }
  const socialLinks = {
    ...savedSocialLinks,
    ...Object.fromEntries(['telegram', 'behance', 'dribbble', 'instagram', 'vk', 'github'].map((key) => [key, profile[key]]).filter(([, value]) => value)),
  };
  const designerName = designer.name || 'Дизайнер';
  const reviewsCount = Number(profile.reviewsCount) || 0;
  const ratingValue = Number(profile.rating) || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0a0a0a] border border-neutral-800 overflow-hidden my-8 rounded-3xl">
        {/* Закрыть */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white text-[#7f1d1d] hover:bg-neutral-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Баннер — сплошной блок вместо фотки */}
        <div
          className="h-40 sm:h-52 w-full bg-neutral-100 flex items-center justify-center overflow-hidden bg-cover bg-center"
          style={profile.bannerUrl && !isDemoImage(profile.bannerUrl) ? { backgroundImage: `url(${JSON.stringify(profile.bannerUrl)})` } : undefined}
        >
          {(!profile.bannerUrl || isDemoImage(profile.bannerUrl)) && <span className="text-[120px] font-black text-neutral-300 leading-none uppercase select-none">{designerName[0]}</span>}
        </div>

        {/* Контент */}
        <div className="px-6 sm:px-8 pb-8 relative -mt-10">
          {/* Аватар + имя + кнопки */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
            <div className="flex min-w-0 flex-1 items-start gap-4">
              <Avatar name={designer.name} imageUrl={designer.avatarUrl} size="xl" />
              <div className="min-w-0 flex-1 pt-10">
                <h2 className="max-w-full text-xl sm:text-3xl leading-[1.05] font-black uppercase tracking-tighter text-white break-words [overflow-wrap:anywhere]">
                  {designerName}
                </h2>
                {/* Рейтинг */}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5"
                      style={{
                        fill: reviewsCount > 0 && i < Math.round(ratingValue) ? '#000' : 'transparent',
                        color: reviewsCount > 0 && i < Math.round(ratingValue) ? '#000' : '#a3a3a3',
                      }}
                    />
                  ))}
                  <span className="text-xs font-mono text-neutral-500 ml-1">
                    {reviewsCount > 0 ? ratingValue.toFixed(1) : 'Нет оценок'} · {reviewsCount} отзывов
                  </span>
                </div>

                {/* Соцсети */}
                {Object.keys(socialLinks).length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {Object.entries(socialLinks).map(([key, url]) => {
                      const icon = SOCIAL_ICONS[key];
                      if (!icon || !url) return null;
                      return (
                        <a
                          key={key}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={icon.title}
                          className="px-2 py-0.5 border border-neutral-800 text-[10px] font-mono text-neutral-500 hover:text-white hover:border-neutral-600 transition-colors"
                        >
                          {icon.label}
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Кнопки */}
            <div className="flex items-center gap-2 sm:mt-10">
              {isOwner ? (
                <button
                  onClick={onEditProfile}
                  className="px-5 py-3 border border-neutral-800 hover:border-neutral-600 text-white text-xs font-mono uppercase flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  Редактировать
                </button>
              ) : (
                <button
                  onClick={() => onOrder(designer)}
                  className="px-6 py-3 bg-white hover:bg-neutral-200 text-black text-xs font-bold uppercase flex items-center gap-2 transition-colors active:scale-95 cursor-pointer"
                >
                  <Briefcase className="w-4 h-4" />
                  Заказать
                </button>
              )}
            </div>
          </div>

          {/* Описание */}
          {profile.bio && (
            <div className="mb-8">
              <p className="text-neutral-400 text-sm leading-relaxed font-light">{profile.bio}</p>
            </div>
          )}

          {/* Контакты */}
          {profile.contactInfo && (
            <div className="mb-8">
              <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-700 mb-2">Связаться</div>
              <p className="text-neutral-400 text-xs font-mono">{profile.contactInfo}</p>
            </div>
          )}

          {/* Статистика */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-0 border border-neutral-900 rounded-2xl overflow-hidden mb-8">
            <div className="p-4">
              <div className="text-[10px] text-neutral-700 uppercase font-mono">На платформе</div>
              <div className="text-sm font-bold text-white mt-1">{registrationDate}</div>
            </div>
            <div className="p-4 sm:border-l border-t sm:border-t-0 border-neutral-900">
              <div className="text-[10px] text-neutral-700 uppercase font-mono">Заказов</div>
              <div className="text-sm font-bold text-white mt-1 flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-white" />
                {profile.completedOrdersCount || 0}
              </div>
            </div>
            <div className="p-4 sm:border-l border-t sm:border-t-0 border-neutral-900">
              <div className="text-[10px] text-neutral-700 uppercase font-mono">Мин. бюджет</div>
              <div className="text-sm font-bold text-white mt-1">{(profile.minBudget || 30000).toLocaleString()} ₸</div>
            </div>
            <div className="p-4 border-l border-t sm:border-t-0 border-neutral-900">
              <div className="text-[10px] text-neutral-700 uppercase font-mono">Ставка/ч</div>
              <div className="text-sm font-bold text-white mt-1">{(profile.hourlyRate || 5000).toLocaleString()} ₸</div>
            </div>
          </div>

          {/* Теги */}
          {tags.length > 0 && (
            <div className="mb-8">
              <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-700 mb-3">
                Специализации и инструменты:
              </div>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-neutral-900 rounded-full text-xs font-mono text-neutral-500"
                  >
                    <span className="text-neutral-600">{getTagIcon(tag.icon)}</span>
                    <span>{tag.name}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Отзывы */}
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-700 mb-4">
              Отзывы клиентов ({reviews.length}):
            </div>

            {reviews.length === 0 ? (
              <div className="py-8 text-center text-xs font-mono text-neutral-800 border border-neutral-900 rounded-2xl">
                Пока нет отзывов
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div key={rev.id} className="p-4 border border-neutral-900 rounded-2xl">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Avatar name={rev.author?.name || 'U'} imageUrl={rev.author?.avatarUrl} size="xs" />
                        <span className="text-xs font-medium text-neutral-300">{rev.author?.name}</span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${i < rev.rating ? 'fill-black text-black' : 'text-neutral-400'}`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-neutral-500 text-xs leading-relaxed">{rev.comment}</p>
                    <span className="text-[10px] text-neutral-800 font-mono block mt-2">
                      {new Date(rev.createdAt).toLocaleDateString('ru-RU')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
