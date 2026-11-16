import React from 'react';
import {
  X,
  Star,
  CheckCircle,
  Calendar,
  Send,
  ExternalLink,
  MessageCircle,
  Edit3,
  Briefcase,
  Share2,
} from 'lucide-react';
import { getTagIcon } from '../utils/tagIcons.jsx';

export const DesignerProfileModal = ({
  designer,
  currentUser,
  onClose,
  onOrder,
  onEditProfile,
}) => {
  if (!designer) return null;

  const profile = designer.designerProfile || {};
  const tags = profile.tags || [];
  const reviews = designer.reviewsReceived || [];
  const isOwner = currentUser && currentUser.id === designer.id;

  // Форматирование даты регистрации
  const registrationDate = new Date(designer.createdAt).toLocaleDateString('ru-RU', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl my-8">
        {/* Кнопка закрытия */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2.5 bg-black/60 hover:bg-black/90 text-white rounded-full backdrop-blur-md transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Кастомный баннер в стиле X / Spotify */}
        <div className="h-48 sm:h-64 w-full relative bg-neutral-900">
          <img
            src={
              profile.bannerUrl ||
              'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80'
            }
            alt="Обложка профиля"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent" />
        </div>

        {/* Основной контент профиля */}
        <div className="px-6 sm:px-8 pb-8 relative -mt-16">
          {/* Аватар, имя и кнопки действий */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div className="flex items-end gap-4">
              <div className="relative">
                <img
                  src={
                    designer.avatarUrl ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
                  }
                  alt={designer.name}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-4 border-neutral-950 object-cover shadow-2xl bg-neutral-900"
                />
                <span className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-500 border-2 border-neutral-950 rounded-full" />
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white">
                  {designer.name}
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded text-xs font-mono text-amber-300">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-bold">{profile.rating ? profile.rating.toFixed(1) : '5.0'}</span>
                  </div>
                  <span className="text-xs text-neutral-400 font-mono">
                    {profile.reviewsCount || 0} отзывов
                  </span>
                </div>
              </div>
            </div>

            {/* Кнопка "Заказать" или "Редактировать" */}
            <div className="flex items-center gap-3">
              {isOwner ? (
                <button
                  onClick={onEditProfile}
                  className="px-5 py-3 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-mono uppercase rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  Редактировать профиль
                </button>
              ) : (
                <button
                  onClick={() => onOrder(designer)}
                  className="px-6 py-3 bg-white hover:bg-neutral-200 text-black text-xs font-bold uppercase rounded-xl transition-transform active:scale-95 flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                >
                  <Briefcase className="w-4 h-4" />
                  Заказать проект
                </button>
              )}
            </div>
          </div>

          {/* Биография дизайнера */}
          <p className="text-neutral-300 text-sm sm:text-base leading-relaxed mb-6">
            {profile.bio || 'Привет! Я профессиональный веб-дизайнер на платформе ПРОЩЕ.'}
          </p>

          {/* Соцсети со ссылками и поддержкой логотипов сайтов */}
          <div className="flex flex-wrap items-center gap-2 mb-6 pt-4 border-t border-neutral-800">
            {profile.telegram && (
              <a
                href={profile.telegram.startsWith('http') ? profile.telegram : `https://t.me/${profile.telegram.replace('@', '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 border border-neutral-800 hover:border-neutral-600 rounded-lg text-xs font-mono text-neutral-300 hover:text-white transition-colors"
              >
                <span>✈️ Telegram</span>
                <ExternalLink className="w-3 h-3 text-neutral-500" />
              </a>
            )}
            {profile.behance && (
              <a
                href={profile.behance}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 border border-neutral-800 hover:border-neutral-600 rounded-lg text-xs font-mono text-neutral-300 hover:text-white transition-colors"
              >
                <span>🔵 Behance</span>
                <ExternalLink className="w-3 h-3 text-neutral-500" />
              </a>
            )}
            {profile.dribbble && (
              <a
                href={profile.dribbble}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 border border-neutral-800 hover:border-neutral-600 rounded-lg text-xs font-mono text-neutral-300 hover:text-white transition-colors"
              >
                <span>🏀 Dribbble</span>
                <ExternalLink className="w-3 h-3 text-neutral-500" />
              </a>
            )}
            {profile.github && (
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 border border-neutral-800 hover:border-neutral-600 rounded-lg text-xs font-mono text-neutral-300 hover:text-white transition-colors"
              >
                <span>🐙 GitHub</span>
                <ExternalLink className="w-3 h-3 text-neutral-500" />
              </a>
            )}
            {profile.vk && (
              <a
                href={profile.vk}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 border border-neutral-800 hover:border-neutral-600 rounded-lg text-xs font-mono text-neutral-300 hover:text-white transition-colors"
              >
                <span>🟦 ВКонтакте</span>
                <ExternalLink className="w-3 h-3 text-neutral-500" />
              </a>
            )}
            {profile.instagram && (
              <a
                href={profile.instagram}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 border border-neutral-800 hover:border-neutral-600 rounded-lg text-xs font-mono text-neutral-300 hover:text-white transition-colors"
              >
                <span>📷 Instagram/X</span>
                <ExternalLink className="w-3 h-3 text-neutral-500" />
              </a>
            )}
          </div>

          {/* Плашка с ключевой статистикой по ТЗ: Регистрация и Выполненные заказы */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-neutral-900/60 border border-neutral-800 rounded-2xl mb-8 font-mono">
            <div>
              <div className="text-[11px] text-neutral-500 uppercase">На платформе</div>
              <div className="text-sm font-semibold text-white mt-0.5">{registrationDate}</div>
            </div>
            <div>
              <div className="text-[11px] text-neutral-500 uppercase">Оплаченных заказов</div>
              <div className="text-sm font-semibold text-emerald-400 mt-0.5 flex items-center gap-1">
                <CheckCircle className="w-4 h-4" />
                <span>{profile.completedOrdersCount || 0}</span>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-neutral-500 uppercase">Мин. бюджет</div>
              <div className="text-sm font-semibold text-white mt-0.5">
                {(profile.minBudget || 30000).toLocaleString()} ₸
              </div>
            </div>
            <div>
              <div className="text-[11px] text-neutral-500 uppercase">Почасовая ставка</div>
              <div className="text-sm font-semibold text-white mt-0.5">
                {(profile.hourlyRate || 5000).toLocaleString()} ₸/ч
              </div>
            </div>
          </div>

          {/* Окошко с тегами дизайнера (с ч/б иконками) */}
          <div className="mb-8">
            <h4 className="text-xs font-mono uppercase text-neutral-400 tracking-wider mb-3">
              Специализации и используемый софт:
            </h4>
            <div className="flex flex-wrap gap-2">
              {tags.map(({ tag }) => (
                <span
                  key={tag.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 border border-neutral-800 text-xs font-medium text-neutral-200 rounded-lg"
                >
                  <span className="text-neutral-400">{getTagIcon(tag.icon)}</span>
                  <span>{tag.name}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Секция отзывов и оценок заказчиков */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xs font-mono uppercase text-neutral-400 tracking-wider">
                Отзывы клиентов ({reviews.length})
              </h4>
            </div>

            {reviews.length === 0 ? (
              <div className="p-6 bg-neutral-900/30 border border-neutral-800/80 rounded-xl text-center text-xs text-neutral-500 font-mono">
                У дизайнера пока нет отзывов. Станьте первым, кто закажет проект!
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 bg-neutral-900/40 border border-neutral-800 rounded-xl"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {rev.author?.avatarUrl ? (
                          <img
                            src={rev.author.avatarUrl}
                            alt=""
                            className="w-6 h-6 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-neutral-800 flex items-center justify-center text-xs font-bold text-white">
                            {rev.author?.name?.[0] || 'U'}
                          </div>
                        )}
                        <span className="text-xs font-medium text-white">{rev.author?.name}</span>
                      </div>
                      <div className="flex items-center gap-1 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating ? 'fill-amber-400' : 'text-neutral-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-neutral-300 text-xs leading-relaxed">{rev.comment}</p>
                    <span className="text-[10px] text-neutral-500 font-mono block mt-2">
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
