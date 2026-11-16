import React from 'react';
import { X, ShoppingBag, CheckCircle, Clock, MessageSquare } from 'lucide-react';

export const UserProfileModal = ({ currentUser, orders, onClose, onOpenChatWithOrder }) => {
  if (!currentUser) return null;

  const userOrders = orders.filter((o) => o.clientId === currentUser.id);
  const completedOrders = userOrders.filter((o) => o.paymentStatus === 'PAID');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
          <h3 className="text-base font-bold text-white uppercase tracking-tight">
            Личный кабинет заказчика
          </h3>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Инфо профиля */}
        <div className="py-6 flex items-center gap-4">
          <div className="relative">
            {currentUser.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt=""
                className="w-16 h-16 rounded-2xl object-cover border border-neutral-700"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-xl font-bold text-white">
                {currentUser.name[0]}
              </div>
            )}
          </div>
          <div>
            <h4 className="text-lg font-bold text-white">{currentUser.name}</h4>
            <p className="text-xs text-neutral-400 font-mono">{currentUser.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/30 text-[10px] font-mono text-blue-300">
              Роль: Заказчик (Клиент)
            </span>
          </div>
        </div>

        {/* Метрики по ТЗ */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-2xl">
            <div className="text-[11px] font-mono text-neutral-500 uppercase">Всего проектов</div>
            <div className="text-xl font-bold text-white mt-1">{userOrders.length}</div>
          </div>
          <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-2xl">
            <div className="text-[11px] font-mono text-neutral-500 uppercase">Завершено и оплачено</div>
            <div className="text-xl font-bold text-emerald-400 mt-1">{completedOrders.length}</div>
          </div>
        </div>

        {/* Список проектов */}
        <div>
          <h5 className="text-xs font-mono uppercase text-neutral-400 mb-3">Мои проекты:</h5>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {userOrders.length === 0 ? (
              <div className="text-center py-6 text-xs text-neutral-500 font-mono bg-neutral-900/30 rounded-xl border border-neutral-800">
                У вас пока нет заказов
              </div>
            ) : (
              userOrders.map((o) => (
                <div
                  key={o.id}
                  onClick={() => {
                    onOpenChatWithOrder(o.id);
                    onClose();
                  }}
                  className="p-3 bg-neutral-900/60 hover:bg-neutral-900 border border-neutral-800 rounded-xl flex items-center justify-between cursor-pointer transition-colors"
                >
                  <div>
                    <div className="text-xs font-bold text-white">{o.title}</div>
                    <div className="text-[10px] text-neutral-500 font-mono mt-0.5">
                      Дизайнер: {o.designer?.name} •{' '}
                      {o.totalAmount > 0 ? `${o.totalAmount.toLocaleString()} ₸` : 'В обсуждении'}
                    </div>
                  </div>
                  <button className="p-2 text-neutral-400 hover:text-white">
                    <MessageSquare className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
