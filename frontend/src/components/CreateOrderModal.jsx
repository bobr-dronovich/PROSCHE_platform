import React, { useState } from 'react';
import { X, Send, Sparkles, AlertCircle } from 'lucide-react';

export const CreateOrderModal = ({ designer, currentUser, onClose, onSubmitOrder }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(designer?.designerProfile?.minBudget || 45000);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      setError('Для создания заказа войдите в аккаунт или выберите роль Заказчика');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmitOrder({
        designerId: designer.id,
        title,
        description,
        price: Number(price),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Ошибка создания заказа');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-neutral-400">Новый проект</span>
            <h3 className="text-lg font-bold text-white uppercase tracking-tight">
              Заказ у дизайнера: {designer?.name}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1">
              Название проекта / задачи:
            </label>
            <input
              type="text"
              required
              placeholder="Например: Редизайн мобильного приложения или Логотип"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-neutral-500"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1">
              Краткое описание требований и пожеланий:
            </label>
            <textarea
              rows={3}
              placeholder="Опишите ваши цели, референсы, сроки и ожидаемый результат..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-neutral-500"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1">
              Ориентировочный бюджет (₸):
            </label>
            <input
              type="number"
              min="5000"
              step="1000"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-neutral-500"
            />
            <span className="text-[10px] text-neutral-500 font-mono mt-1 block">
              Точную стоимость дизайнер сможет утвердить позже в чате с расчётом комиссии 5%.
            </span>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-400 text-xs font-medium rounded-xl transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-white hover:bg-neutral-200 text-black text-xs font-bold uppercase rounded-xl transition-transform active:scale-95 flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Создание...' : 'Открыть чат с дизайнером'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
