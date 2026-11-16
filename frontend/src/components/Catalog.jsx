import React, { useState, useId } from 'react';
import { Search, Star, CheckCircle, SlidersHorizontal, ArrowUpRight, Shield, ExternalLink } from 'lucide-react';
import { getTagIcon } from '../utils/tagIcons.jsx';

export const Catalog = ({
  designers,
  tags,
  selectedTagIds,
  onToggleTag,
  searchQuery,
  onSearchChange,
  minRating,
  onMinRatingChange,
  maxBudget,
  onMaxBudgetChange,
  onSelectDesigner,
  onOrderProject,
}) => {
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const budgetInputId = useId();

  // Разделяем теги на специализации и софт
  const specializationTags = tags.filter((t) => t.category === 'specialization');
  const softwareTags = tags.filter((t) => t.category === 'software');

  return (
    <section id="catalog" className="py-20 px-6 max-w-7xl mx-auto border-t border-white/10">
      {/* Заголовок секции */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase text-neutral-400 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
            Каталог профессионалов
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white">
            Выбери своего дизайнера
          </h2>
        </div>
        <p className="text-neutral-400 text-sm max-w-md">
          Фильтруй по специализациям, используемому софту, рейтингу и бюджету. Переходи в профиль в стиле
          Spotify/X или заказывай напрямую.
        </p>
      </div>

      {/* Поисковая строка и фильтры */}
      <div className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-4 md:p-6 mb-12 backdrop-blur-md">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          {/* Поиск */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              placeholder="Поиск по имени, специализации или ключевым словам..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 focus:border-neutral-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none transition-colors"
            />
          </div>

          {/* Фильтр рейтинга */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            <span className="text-xs font-mono text-neutral-400 whitespace-nowrap">Рейтинг:</span>
            {[0, 4.5, 4.8, 5.0].map((rate) => (
              <button
                key={rate}
                onClick={() => onMinRatingChange(rate)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                  minRating === rate
                    ? 'bg-white text-black border-white'
                    : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:border-neutral-600'
                }`}
              >
                {rate === 0 ? 'Любой' : `★ ${rate}+`}
              </button>
            ))}
          </div>

          {/* Ползунок бюджета */}
          <div className="flex items-center gap-3">
            <label htmlFor={budgetInputId} className="text-xs font-mono text-neutral-400 whitespace-nowrap">
              Бюджет до:
            </label>
            <input
              id={budgetInputId}
              type="range"
              min="20000"
              max="150000"
              step="5000"
              value={maxBudget}
              onChange={(e) => onMaxBudgetChange(Number(e.target.value))}
              className="w-28 sm:w-36 accent-white"
            />
            <span className="text-xs font-mono text-white whitespace-nowrap">
              {maxBudget >= 150000 ? 'Все' : `${Number(maxBudget).toLocaleString()} ₸`}
            </span>
          </div>
        </div>

        {/* Облако тегов с ч/б иконками (Специализации) */}
        <div className="mt-6 pt-6 border-t border-neutral-800/80">
          <div className="text-[11px] uppercase font-mono tracking-wider text-neutral-500 mb-3">
            Направления дизайна (с ч/б иконками):
          </div>
          <div className="flex flex-wrap gap-2">
            {specializationTags.map((tag) => {
              const isSelected = selectedTagIds.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  onClick={() => onToggleTag(tag.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.2)]'
                      : 'bg-neutral-950 text-neutral-300 border-neutral-800 hover:border-neutral-600 hover:text-white'
                  }`}
                >
                  <span className={isSelected ? 'text-black' : 'text-neutral-400'}>
                    {getTagIcon(tag.icon)}
                  </span>
                  <span>{tag.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Облако софта */}
        <div className="mt-4">
          <div className="text-[11px] uppercase font-mono tracking-wider text-neutral-500 mb-3">
            Инструменты и программы:
          </div>
          <div className="flex flex-wrap gap-2">
            {softwareTags.map((tag) => {
              const isSelected = selectedTagIds.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  onClick={() => onToggleTag(tag.id)}
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono border transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'bg-neutral-200 text-black border-white'
                      : 'bg-neutral-950/70 text-neutral-400 border-neutral-800/80 hover:border-neutral-600'
                  }`}
                >
                  <span>{getTagIcon(tag.icon, 'w-3 h-3')}</span>
                  <span>{tag.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Сетка карточек дизайнеров */}
      {designers.length === 0 ? (
        <div className="text-center py-20 border border-neutral-800 rounded-3xl bg-neutral-950/40">
          <p className="text-neutral-400 text-base">Дизайнеры по выбранным фильтрам не найдены</p>
          <button
            onClick={() => {
              onSearchChange('');
              onMinRatingChange(0);
              onMaxBudgetChange(150000);
            }}
            className="mt-4 px-4 py-2 text-xs font-mono uppercase bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition-colors cursor-pointer"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {designers.map((designer) => {
            const profile = designer.designerProfile || {};
            const designerTags = profile.tags || [];

            return (
              <div
                key={designer.id}
                className="group relative bg-neutral-950 border border-neutral-800 hover:border-neutral-500 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between"
              >
                {/* Верхняя шапка: кастомный баннер в стиле X / Spotify */}
                <div>
                  <div className="h-32 w-full overflow-hidden relative bg-neutral-900">
                    <img
                      src={
                        profile.bannerUrl ||
                        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'
                      }
                      alt={designer.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent" />
                  </div>

                  {/* Аватар и базовая статистика */}
                  <div className="px-5 relative -mt-10 flex items-end justify-between">
                    <div className="relative">
                      <img
                        src={designer.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                        alt={designer.name}
                        className="w-16 h-16 rounded-full border-2 border-neutral-950 object-cover shadow-xl"
                      />
                      <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-neutral-950 rounded-full" />
                    </div>

                    {/* Средний балл и отзывы */}
                    <div className="flex items-center gap-1.5 bg-neutral-900/90 border border-neutral-800 px-2.5 py-1 rounded-full text-xs font-mono">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      <span className="text-white font-bold">{profile.rating ? profile.rating.toFixed(1) : '5.0'}</span>
                      <span className="text-neutral-500 text-[10px]">({profile.reviewsCount || 0})</span>
                    </div>
                  </div>

                  {/* Имя и биография */}
                  <div className="p-5 pb-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-white uppercase tracking-tight group-hover:text-neutral-200">
                        {designer.name}
                      </h3>
                    </div>

                    <p className="text-neutral-400 text-xs mt-2 line-clamp-2 leading-relaxed">
                      {profile.bio || 'Профессиональный веб-дизайнер на платформе ПРОЩЕ.'}
                    </p>

                    {/* Теги с ч/б иконками */}
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {designerTags.slice(0, 3).map(({ tag }) => (
                        <span
                          key={tag.id}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-neutral-900 border border-neutral-800 text-[11px] font-medium text-neutral-300 rounded-md"
                        >
                          <span className="text-neutral-400">{getTagIcon(tag.icon, 'w-3 h-3')}</span>
                          <span>{tag.name}</span>
                        </span>
                      ))}
                      {designerTags.length > 3 && (
                        <span className="px-2 py-1 bg-neutral-900 text-neutral-500 text-[10px] font-mono rounded-md">
                          +{designerTags.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Нижняя часть карточки: заказы, ставка и кнопки действий */}
                <div className="p-5 pt-3 border-t border-neutral-900 bg-neutral-950/60">
                  <div className="flex items-center justify-between text-xs font-mono mb-4">
                    <div className="text-neutral-400">
                      Выполнено:{' '}
                      <span className="text-white font-semibold">
                        {profile.completedOrdersCount || 0} зак.
                      </span>
                    </div>
                    <div className="text-neutral-400">
                      От:{' '}
                      <span className="text-white font-semibold">
                        {(profile.minBudget || 30000).toLocaleString()} ₸
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => onSelectDesigner(designer.id)}
                      className="w-full py-2.5 px-3 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium rounded-xl border border-neutral-800 transition-colors text-center cursor-pointer"
                    >
                      Профиль
                    </button>
                    <button
                      onClick={() => onOrderProject(designer)}
                      className="w-full py-2.5 px-3 bg-white hover:bg-neutral-200 text-black text-xs font-bold uppercase rounded-xl transition-transform active:scale-95 text-center cursor-pointer flex items-center justify-center gap-1"
                    >
                      <span>Заказать</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
