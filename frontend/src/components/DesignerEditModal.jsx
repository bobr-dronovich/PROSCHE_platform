import React, { useState } from 'react';
import { X, Save, Image, Link, Tag, DollarSign } from 'lucide-react';
import { getTagIcon } from '../utils/tagIcons.jsx';

export const DesignerEditModal = ({ currentUser, allTags, onClose, onSave }) => {
  const profile = currentUser?.designerProfile || {};
  const currentTagIds = (profile.tags || []).map((t) => t.tag?.id || t.tagId);

  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    bio: profile.bio || '',
    bannerUrl: profile.bannerUrl || '',
    avatarUrl: currentUser?.avatarUrl || '',
    telegram: profile.telegram || '',
    behance: profile.behance || '',
    dribbble: profile.dribbble || '',
    github: profile.github || '',
    vk: profile.vk || '',
    instagram: profile.instagram || '',
    website: profile.website || '',
    minBudget: profile.minBudget || 30000,
    hourlyRate: profile.hourlyRate || 5000,
    tagIds: currentTagIds,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleToggleTag = (tagId) => {
    setFormData((prev) => {
      const exists = prev.tagIds.includes(tagId);
      return {
        ...prev,
        tagIds: exists ? prev.tagIds.filter((id) => id !== tagId) : [...prev.tagIds, tagId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSave(formData);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl my-8">
        <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white uppercase tracking-tight">
            Редактор творческого профиля
          </h3>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Обложка и аватар */}
          <div className="space-y-4">
            <h4 className="text-xs font-mono uppercase text-neutral-400 flex items-center gap-1.5">
              <Image className="w-3.5 h-3.5" /> Визуальное оформление (баннер и аватар)
            </h4>
            <div>
              <label className="block text-xs font-mono text-neutral-400 mb-1">
                URL фонового баннера (обложка как в X / Spotify):
              </label>
              <input
                type="url"
                value={formData.bannerUrl}
                onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })}
                placeholder="https://images.unsplash.com/..."
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-neutral-500"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-neutral-400 mb-1">URL аватара:</label>
              <input
                type="url"
                value={formData.avatarUrl}
                onChange={(e) => setFormData({ ...formData, avatarUrl: e.target.value })}
                placeholder="https://images.unsplash.com/..."
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-neutral-500"
              />
            </div>
          </div>

          {/* Имя и биография */}
          <div className="space-y-4 pt-4 border-t border-neutral-900">
            <div>
              <label className="block text-xs font-mono text-neutral-400 mb-1">
                Ваше имя или никнейм:
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-neutral-500"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-neutral-400 mb-1">
                Творческая биография и подход к работе:
              </label>
              <textarea
                rows={3}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Расскажите о своем опыте, любимых стилях и проектах..."
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-neutral-500"
              />
            </div>
          </div>

          {/* Соцсети */}
          <div className="space-y-4 pt-4 border-t border-neutral-900">
            <h4 className="text-xs font-mono uppercase text-neutral-400 flex items-center gap-1.5">
              <Link className="w-3.5 h-3.5" /> Ссылки на портфолио и контакты
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono text-neutral-400 mb-1">Telegram (@username):</label>
                <input
                  type="text"
                  value={formData.telegram}
                  onChange={(e) => setFormData({ ...formData, telegram: e.target.value })}
                  placeholder="@designer"
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono text-neutral-400 mb-1">Behance URL:</label>
                <input
                  type="url"
                  value={formData.behance}
                  onChange={(e) => setFormData({ ...formData, behance: e.target.value })}
                  placeholder="https://behance.net/..."
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono text-neutral-400 mb-1">Dribbble URL:</label>
                <input
                  type="url"
                  value={formData.dribbble}
                  onChange={(e) => setFormData({ ...formData, dribbble: e.target.value })}
                  placeholder="https://dribbble.com/..."
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono text-neutral-400 mb-1">GitHub / Code:</label>
                <input
                  type="url"
                  value={formData.github}
                  onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                  placeholder="https://github.com/..."
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Теги специализаций и софта с ч/б иконками */}
          <div className="space-y-3 pt-4 border-t border-neutral-900">
            <h4 className="text-xs font-mono uppercase text-neutral-400 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" /> Выберите ваши теги и навыки (с ч/б иконками):
            </h4>
            <div className="flex flex-wrap gap-2">
              {allTags.map((tag) => {
                const isSelected = formData.tagIds.includes(tag.id);
                return (
                  <button
                    type="button"
                    key={tag.id}
                    onClick={() => handleToggleTag(tag.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-white text-black border-white'
                        : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:border-neutral-600'
                    }`}
                  >
                    <span>{getTagIcon(tag.icon)}</span>
                    <span>{tag.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Бюджет и ставка */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-neutral-900">
            <div>
              <label className="block text-xs font-mono text-neutral-400 mb-1">
                Минимальный бюджет (₸):
              </label>
              <input
                type="number"
                value={formData.minBudget}
                onChange={(e) => setFormData({ ...formData, minBudget: Number(e.target.value) })}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-neutral-400 mb-1">
                Почасовая ставка (₸/час):
              </label>
              <input
                type="number"
                value={formData.hourlyRate}
                onChange={(e) => setFormData({ ...formData, hourlyRate: Number(e.target.value) })}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 text-xs font-medium rounded-xl transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-white hover:bg-neutral-200 text-black text-xs font-bold uppercase rounded-xl transition-transform active:scale-95 flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Сохранение...' : 'Сохранить профиль'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
