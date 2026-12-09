import React, { useState, useId } from 'react';
import { Star, ArrowUpRight } from 'lucide-react';
import { getTagIcon } from '../utils/tagIcons.jsx';
import { Avatar, isDemoImage } from '../utils/avatar.jsx';

export const Catalog = ({
  designers,
  tags,
  selectedTagIds,
  onToggleTag,
  minRating,
  onMinRatingChange,
  maxBudget,
  onMaxBudgetChange,
  onSelectDesigner,
  onOrderProject,
}) => {
  const budgetInputId = useId();

  // Разделяем теги на специализации и инструменты
  const specializationTags = tags.filter((t) => t.category === 'specialization');
  const softwareTags = tags.filter((t) => t.category === 'software');

  return (
    <section id="catalog" className="py-24 px-6 max-w-7xl mx-auto border-t border-neutral-900">
      {/* Заголовок */}
      <div className="mb-16">
        <span className="text-[11px] font-mono uppercase tracking-widest text-neutral-600 block mb-4">
          Каталог профессионалов
        </span>
        <h2 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter text-white">
          Выбери дизайнера
        </h2>
      </div>

      {/* Фильтры каталога */}
      <div className="mb-16 space-y-6">
        {/* Фильтры в одну строку */}
        <div className="flex flex-wrap gap-4 items-center border-b border-neutral-900 pb-6">
          <span className="text-[11px] font-mono uppercase tracking-widest text-neutral-600">Рейтинг:</span>
          {[0, 4.5, 4.8, 5.0].map((rate) => (
            <button
              key={rate}
              onClick={() => onMinRatingChange(rate)}
              className={`text-xs font-mono transition-colors cursor-pointer ${
                minRating === rate ? 'text-white underline underline-offset-4' : 'text-neutral-600 hover:text-neutral-400'
              }`}
            >
              {rate === 0 ? 'Любой' : `★ ${rate}+`}
            </button>
          ))}

          <span className="text-neutral-800">|</span>

          <span className="text-[11px] font-mono uppercase tracking-widest text-neutral-600">Бюджет:</span>
          <input
            id={budgetInputId}
            type="range"
            min="20000"
            max="150000"
            step="5000"
            value={maxBudget}
            aria-label="Максимальный бюджет"
            onChange={(e) => onMaxBudgetChange(Number(e.target.value))}
            className="budget-range w-36"
            style={{ '--range-progress': `${((maxBudget - 20000) / (150000 - 20000)) * 100}%` }}
          />
          <span className="text-xs font-mono text-neutral-400">
            {maxBudget >= 150000 ? 'Все' : `до ${Number(maxBudget).toLocaleString()} ₸`}
          </span>
        </div>

        {/* Теги специализаций */}
        <div>
          <div className="text-[10px] uppercase font-mono tracking-widest text-neutral-700 mb-3">
            Направления дизайна:
          </div>
          <div className="flex flex-wrap gap-2">
            {specializationTags.map((tag) => {
              const isSelected = selectedTagIds.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  onClick={() => onToggleTag(tag.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-white text-black border-white'
                      : 'bg-transparent text-neutral-500 border-neutral-800 hover:border-neutral-600 hover:text-white'
                  }`}
                >
                  <span>{getTagIcon(tag.icon, 'w-3 h-3')}</span>
                  <span>{tag.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Теги инструментов */}
        <div>
          <div className="text-[10px] uppercase font-mono tracking-widest text-neutral-700 mb-3">
            Инструменты и программы:
          </div>
          <div className="flex flex-wrap gap-2">
            {softwareTags.map((tag) => {
              const isSelected = selectedTagIds.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  onClick={() => onToggleTag(tag.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono border transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-white text-black border-white'
                      : 'bg-transparent text-neutral-600 border-neutral-900 hover:border-neutral-700 hover:text-neutral-400'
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
        <div className="py-24 text-center">
          <div className="text-5xl font-black text-neutral-900 uppercase mb-4">0</div>
          <div className="text-sm font-mono text-neutral-600">Дизайнеры не найдены — измените фильтры</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {designers.map((designer) => {
            const profile = designer.designerProfile || {};
            const designerTags = profile.tags || [];

            return (
              <div
                key={designer.id}
                className="designer-card group flex flex-col"
              >
                {/* Верхний блок — цветной прямоугольник вместо баннера */}
                <div
                  className="h-32 flex items-center justify-center relative overflow-hidden bg-neutral-100 bg-cover bg-center"
                  style={profile.bannerUrl && !isDemoImage(profile.bannerUrl) ? { backgroundImage: `url(${JSON.stringify(profile.bannerUrl)})` } : undefined}
                >
                  <span
                    className="text-7xl font-black text-neutral-300 select-none uppercase"
                    style={{ fontFamily: 'Space Grotesk, sans-serif' }}
                  >
                    {(!profile.bannerUrl || isDemoImage(profile.bannerUrl)) && designer.name[0]}
                  </span>
                </div>

                {/* Аватар и рейтинг */}
                <div className="px-1 -mt-6 flex items-end justify-between mb-4">
                  <Avatar name={designer.name} imageUrl={designer.avatarUrl} size="lg" />
                  <div className="flex items-center gap-1.5 text-base font-mono text-neutral-500">
                    <Star
                      className="w-4 h-4"
                      style={{
                        fill: Number(profile.reviewsCount) > 0 ? '#000' : 'transparent',
                        color: Number(profile.reviewsCount) > 0 ? '#000' : '#a3a3a3',
                      }}
                    />
                    <span className="text-white font-bold">{Number(profile.reviewsCount) > 0 ? Number(profile.rating).toFixed(1) : 'Нет оценок'}</span>
                    <span className="text-neutral-700">({profile.reviewsCount || 0})</span>
                  </div>
                </div>

                {/* Имя и описание */}
                <div className="px-1 pb-4 flex-1">
                  <h3 className="min-w-0 max-w-full text-base font-black uppercase leading-tight tracking-tight text-white mb-1 break-words [overflow-wrap:anywhere] line-clamp-2">
                    {designer.name}
                  </h3>
                  <p className="text-neutral-600 text-xs leading-relaxed line-clamp-2 font-mono">
                    {profile.bio || 'Веб-дизайнер на платформе ПРОЩЕ.'}
                  </p>

                  {/* Теги */}
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {designerTags.slice(0, 3).map(({ tag }) => (
                      <span
                        key={tag.id}
                        className="inline-flex items-center gap-1 px-2 py-1 border border-neutral-900 text-[10px] font-mono text-neutral-600"
                      >
                        <span>{getTagIcon(tag.icon, 'w-2.5 h-2.5')}</span>
                        <span>{tag.name}</span>
                      </span>
                    ))}
                    {designerTags.length > 3 && (
                      <span className="px-2 py-1 text-[10px] font-mono text-neutral-800">
                        +{designerTags.length - 3}
                      </span>
                    )}
                  </div>
                </div>

                {/* Нижняя часть — статистика и кнопки */}
                <div className="px-1 pb-2 pt-4">
                  <div className="flex items-center justify-between gap-3 text-xs sm:text-sm font-mono text-neutral-700 mb-4">
                    <span>Выполнено: <span className="text-white">{profile.completedOrdersCount || 0}</span></span>
                    <span className="whitespace-nowrap">от <span className="text-lg font-semibold text-white">{(profile.minBudget || 30000).toLocaleString()} ₸</span></span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => onSelectDesigner(designer.id)}
                      className="designer-profile-button py-2.5 text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Профиль
                    </button>
                    <button
                      onClick={() => onOrderProject(designer)}
                      className="py-2.5 bg-white text-black text-xs font-bold uppercase tracking-wider hover:bg-neutral-200 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      Заказать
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
