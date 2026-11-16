import React, { useState } from 'react';
import { X, CreditCard, ShieldCheck, Lock, CheckCircle, Info } from 'lucide-react';
import confetti from 'canvas-confetti';

export const PaymentModal = ({ order, onClose, onSuccessPayment }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardData, setCardData] = useState({
    number: '4242 4242 4242 4242',
    holder: 'VALENTIN KONDRATEV',
    expiry: '12/28',
    cvv: '777',
  });

  const basePrice = order?.price || 50000;
  const serviceFee = order?.serviceFee || Math.round(basePrice * 0.05);
  const totalAmount = order?.totalAmount || basePrice + serviceFee;

  const handlePay = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      // Имитируем проведение оплаты через шлюз
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Запуск праздничного конфетти
      confetti({
        particleCount: 90,
        spread: 60,
        origin: { y: 0.6 },
      });

      await onSuccessPayment(order.id, cardData);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl">
        {/* Шапка модалки */}
        <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white uppercase tracking-tight">
                Безопасная оплата проекта
              </h3>
              <p className="text-xs text-neutral-400 font-mono">Заказ #{order?.id}: {order?.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handlePay} className="p-6 space-y-6">
          {/* Детализация суммы и комиссии 5% */}
          <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-2xl space-y-2 text-xs font-mono">
            <div className="flex justify-between text-neutral-400">
              <span>Стоимость работы дизайнера:</span>
              <span className="text-white font-medium">{basePrice.toLocaleString()} ₸</span>
            </div>
            <div className="flex justify-between text-neutral-400">
              <span>Комиссия платформы (5%):</span>
              <span className="text-emerald-400 font-medium">+{serviceFee.toLocaleString()} ₸</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-neutral-800">
              <span>Итого к списанию:</span>
              <span className="text-base text-white">{totalAmount.toLocaleString()} ₸</span>
            </div>
          </div>

          {/* Визуальная банковская карта (тестовые реквизиты) */}
          <div className="relative h-44 rounded-2xl p-5 bg-gradient-to-tr from-neutral-900 via-neutral-800 to-neutral-900 border border-neutral-700 shadow-xl flex flex-col justify-between overflow-hidden">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">
                Тестовая карта разработчика (Demo)
              </span>
              <CreditCard className="w-6 h-6 text-white" />
            </div>

            <div className="font-mono text-lg text-white tracking-widest">
              {cardData.number}
            </div>

            <div className="flex justify-between items-end text-xs font-mono">
              <div>
                <div className="text-[9px] uppercase text-neutral-500">Владелец</div>
                <div className="text-white">{cardData.holder}</div>
              </div>
              <div>
                <div className="text-[9px] uppercase text-neutral-500">Срок</div>
                <div className="text-white">{cardData.expiry}</div>
              </div>
            </div>
          </div>

          {/* Поясняющая подсказка по подключению реальной оплаты */}
          <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl text-xs text-blue-300 flex items-start gap-2">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Для курсовой работы:</span> Реквизиты тестовой карты
              уже предзаполнены. Архитектура сервиса в backend (<code className="text-white">paymentService.js</code>)
              готова к подключению боевого шлюза (YooKassa, Stripe, Kaspi Pay) через замену одного метода.
            </div>
          </div>

          {/* Кнопка подтверждения */}
          <button
            type="submit"
            disabled={isProcessing}
            className="w-full py-4 bg-white hover:bg-neutral-200 text-black text-xs font-bold uppercase rounded-xl transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-[0_0_25px_rgba(255,255,255,0.25)]"
          >
            <Lock className="w-4 h-4" />
            <span>
              {isProcessing
                ? 'Обработка транзакции...'
                : `Оплатить ${totalAmount.toLocaleString()} ₸`}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
