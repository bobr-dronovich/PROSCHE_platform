import React, { useState } from 'react';
import { X, Star, Send } from 'lucide-react';

export const ReviewModal = ({ order, onClose, onSubmitReview }) => {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmitReview({
        orderId: order.id,
        rating,
        comment,
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
          <div>
            <span className="text-[10px] font-mono uppercase text-emerald-400">Проект завершён!</span>
            <h3 className="text-base font-bold text-white uppercase tracking-tight">
              Оцените работу дизайнера
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 pt-6">
          <div className="text-center">
            <p className="text-xs text-neutral-400 mb-3">
              Как вы оцениваете результат проекта «{order?.title}»?
            </p>

            {/* 5-звёздочная система оценок */}
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="p-1 transition-transform hover:scale-125 focus:outline-none cursor-pointer"
                >
                  <Star
                    className={`w-8 h-8 transition-colors ${
                      star <= (hoverRating || rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-neutral-700'
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="text-xs font-mono text-amber-400 font-bold mt-2">
              {rating} из 5 звёзд
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1">
              Ваш комментарий / впечатления:
            </label>
            <textarea
              rows={3}
              placeholder="Напишите пару слов о скорости, коммуникации и качестве дизайна..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-neutral-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-white hover:bg-neutral-200 text-black text-xs font-bold uppercase rounded-xl transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{isSubmitting ? 'Отправка...' : 'Опубликовать отзыв'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
