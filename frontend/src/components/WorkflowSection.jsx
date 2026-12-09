import React from 'react';
import { ShieldCheck, Check, ArrowRight } from 'lucide-react';

export const WorkflowSection = ({ onStartSearch }) => {
  return (
    <section id="workflow" className="py-24 px-6 max-w-7xl mx-auto border-t border-neutral-900">
      {/* Заголовок */}
      <div className="mb-16">
        <span className="text-[11px] font-mono uppercase tracking-widest text-neutral-600 block mb-4">
          Архитектура взаимодействия
        </span>
        <h2 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter text-white max-w-3xl">
          Как работает «ПРОЩЕ»
        </h2>
      </div>

      {/* 4 шага */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-20">
        {[
          { n: '01', title: 'Выбор мастера', text: 'Находите дизайнера по тегам, рейтингу и бюджету.' },
          { n: '02', title: 'Сквозной чат', text: 'Обсуждайте проект в плавающем чате доступном на любой странице.' },
          { n: '03', title: 'Счёт и файлы', text: 'Дизайнер выставляет счёт и прикрепляет защищённый архив.' },
          { n: '04', title: 'Оплата и отзыв', text: 'После оплаты файлы открываются и можно оставить оценку.' },
        ].map((step) => (
          <div key={step.n} className="workflow-step p-8">
            <span className="text-5xl font-black text-neutral-900 block mb-6">{step.n}</span>
            <h3 className="text-sm font-bold text-white uppercase tracking-tight mb-2">{step.title}</h3>
            <p className="text-xs font-mono text-neutral-600 leading-relaxed">{step.text}</p>
          </div>
        ))}
      </div>

      {/* Баннер безопасности */}
      <div id="guarantee" className="guarantee-panel p-8 sm:p-12">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-10">
          <div className="max-w-xl">
            <div className="text-[11px] font-mono uppercase tracking-widest text-neutral-600 mb-6">
              Прозрачная комиссия 5%
            </div>
            <h3 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter text-white mb-6">
              Никаких скрытых платежей
            </h3>
            <p className="text-neutral-600 text-sm leading-relaxed mb-8 font-mono">
              Платформа удерживает 5% только в момент успешной оплаты.
              Исходные файлы заблокированы до подтверждения транзакции.
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs font-mono text-neutral-500">
              {[
                'Эскроу-блокировка файлов',
                'Честные отзывы и оценки',
                'Журнал действий аудита',
                'PNG · JPG · SVG · AI · PSD',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <span className="text-white">—</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={onStartSearch}
            className="shrink-0 px-10 py-5 bg-white hover:bg-neutral-200 text-black text-xs font-bold uppercase tracking-widest active:scale-95 transition-all cursor-pointer flex items-center gap-3"
          >
            Подобрать дизайнера
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
