import React, { useState } from 'react';
import { X, CreditCard, ShieldCheck, Lock, Info } from 'lucide-react';
import confetti from 'canvas-confetti';

export const PaymentModal = ({ order, onClose, onSuccessPayment }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const basePrice = Number(order?.price) || 0;
  const serviceFee = Number(order?.serviceFee) || Math.round(basePrice * 0.05);
  const totalAmount = Number(order?.totalAmount) || basePrice + serviceFee;

  const handlePay = async () => {
    setIsProcessing(true);
    setPaymentError('');
    try {
      await onSuccessPayment(order.id, { demo: true });
      confetti({ particleCount: 70, spread: 55, origin: { y: 0.65 } });
    } catch (error) {
      setPaymentError(error.message || 'Не удалось провести учебную оплату. Попробуйте ещё раз.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div id="payment-modal-root" className="payment-modal fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white text-black shadow-2xl">
        <header className="flex items-center justify-between border-b border-neutral-200 p-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6" />
            <div>
              <h2 className="font-bold uppercase">Учебная оплата проекта</h2>
              <p className="text-sm text-neutral-600">Заказ #{order?.id}: {order?.title}</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Закрыть" className="rounded-full p-2 text-neutral-600 hover:bg-neutral-100 hover:text-black"><X className="h-5 w-5" /></button>
        </header>

        <div className="space-y-5 p-6">
          <section className="space-y-3 rounded-2xl bg-[#f4f4f4] p-4 text-sm">
            <div className="flex justify-between"><span>Стоимость работы</span><span>{basePrice.toLocaleString()} ₸</span></div>
            <div className="flex justify-between text-neutral-600"><span>Комиссия платформы (5%)</span><span>+{serviceFee.toLocaleString()} ₸</span></div>
            <div className="flex justify-between border-t border-neutral-300 pt-3 text-base font-bold"><span>Итого</span><span>{totalAmount.toLocaleString()} ₸</span></div>
          </section>

          <section className="payment-card flex h-44 flex-col justify-between rounded-2xl bg-[#111] p-5 text-white">
            <div className="flex items-start justify-between">
              <span className="text-xs uppercase tracking-widest text-neutral-300">Тестовая карта · оплата демо</span>
              <CreditCard className="h-6 w-6" />
            </div>
            <div className="font-mono text-xl tracking-widest">4242 4242 4242 4242</div>
            <div className="flex justify-between font-mono text-xs">
              <span>DEMO USER</span><span>12/28 · CVV 777</span>
            </div>
          </section>

          <p className="flex gap-2 rounded-2xl border border-neutral-200 p-3 text-sm text-neutral-700">
            <Info className="h-5 w-5 shrink-0" />
            Это учебная симуляция: деньги не списываются. После подтверждения заказ станет завершённым, а файлы откроются.
          </p>

          {paymentError && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{paymentError}</p>}

          <button type="button" onClick={handlePay} disabled={isProcessing} className="payment-confirm-button flex w-full items-center justify-center gap-2 rounded-full bg-black py-4 font-semibold text-white hover:bg-neutral-800 disabled:opacity-60">
            <Lock className="h-4 w-4" />
            {isProcessing ? 'Подтверждаем…' : `Подтвердить ${totalAmount.toLocaleString()} ₸`}
          </button>
          <button type="button" onClick={onClose} className="w-full py-1 text-sm text-neutral-600 hover:text-black">Отмена</button>
        </div>
      </div>
    </div>
  );
};
