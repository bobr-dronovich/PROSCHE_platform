import React from 'react';
import { Layers, ShieldCheck, Zap, Lock, Sparkles, Check, ArrowRight } from 'lucide-react';

export const WorkflowSection = ({ onStartSearch }) => {
  return (
    <section id="workflow" className="py-24 px-6 max-w-7xl mx-auto border-t border-white/10">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <span className="text-xs font-mono uppercase text-neutral-400 tracking-widest block mb-3">
          Архитектура взаимодействия
        </span>
        <h2 className="text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white mb-6">
          Как работает «ПРОЩЕ»
        </h2>
        <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">
          Мы исключили посредников, сложные согласования и непрозрачные расценки. Только прямое
          общение через сквозной чат, фиксация этапов и автоматическая защита сделки.
        </p>
      </div>

      {/* 4 Шага процесса */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-20 font-mono">
        <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl relative">
          <span className="text-3xl font-black text-neutral-700 block mb-4">01</span>
          <h3 className="text-base font-bold text-white uppercase font-sans mb-2">Выбор мастера</h3>
          <p className="text-xs text-neutral-400 font-sans leading-relaxed">
            Находите подходящего веб-дизайнера по тегам софта, стилям, бюджету и проверенному рейтингу.
          </p>
        </div>

        <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl relative">
          <span className="text-3xl font-black text-neutral-700 block mb-4">02</span>
          <h3 className="text-base font-bold text-white uppercase font-sans mb-2">Сквозной чат</h3>
          <p className="text-xs text-neutral-400 font-sans leading-relaxed">
            Обсуждайте проект в плавающем окне чата, доступном на любой странице. Дизайнер меняет статусы иконками.
          </p>
        </div>

        <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl relative">
          <span className="text-3xl font-black text-neutral-700 block mb-4">03</span>
          <h3 className="text-base font-bold text-white uppercase font-sans mb-2">Счёт и исходники</h3>
          <p className="text-xs text-neutral-400 font-sans leading-relaxed">
            Дизайнер выставляет счёт с фиксированной комиссией 5% и прикрепляет защищённый архив макета.
          </p>
        </div>

        <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl relative">
          <span className="text-3xl font-black text-neutral-700 block mb-4">04</span>
          <h3 className="text-base font-bold text-white uppercase font-sans mb-2">Оплата и отзыв</h3>
          <p className="text-xs text-neutral-400 font-sans leading-relaxed">
            После подтверждения оплаты файлы мгновенно разблокируются, а заказчик ставит 5-звёздочную оценку.
          </p>
        </div>
      </div>

      {/* Баннер безопасности и комиссии 5% */}
      <div id="guarantee" className="p-8 sm:p-12 bg-neutral-900/60 border border-neutral-800 rounded-3xl backdrop-blur-md relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 relative z-10">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono mb-4">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Прозрачная комиссия 5%</span>
            </div>
            <h3 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-white mb-4">
              Никаких скрытых платежей
            </h3>
            <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed mb-6 font-sans">
              Платформа «ПРОЩЕ» удерживает минимальный сбор в 5% только в момент успешной оплаты утверждённого проекта.
              Исходные файлы (PNG, JPG, SVG, AI, PSD, ZIP) надёжно зашифрованы до подтверждения транзакции заказчиком.
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs font-mono text-neutral-300">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Эскроу-блокировка файлов</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Честные отзывы и оценки</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Журнал действий аудита</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Тестовый демо-шлюз карт</span>
              </div>
            </div>
          </div>

          <div className="w-full lg:w-auto">
            <button
              onClick={onStartSearch}
              className="w-full sm:w-auto px-8 py-5 bg-white hover:bg-neutral-200 text-black text-xs font-bold uppercase rounded-full transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Подобрать дизайнера</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
