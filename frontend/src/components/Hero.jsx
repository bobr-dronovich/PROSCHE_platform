import React, { useState, useEffect } from 'react';
import { ArrowDown, ArrowUpRight, Sparkles, ShieldCheck, Zap, Layers } from 'lucide-react';

const SLOGANS = [
  'Дизайн. Проще.',
  'ПРОЩЕ. Заказывать дизайн проще, чем кажется.',
  'Сложные задачи — ПРОЩЕ решение.',
  'Твой дизайн-проект. ПРОЩЕ.',
];

export const Hero = ({ onStartSearch }) => {
  const [slogan, setSlogan] = useState('дизайн проще вместе с «ПРОЩЕ»');
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });

  useEffect(() => {
    // Проверка первого визита пользователя
    const hasVisited = localStorage.getItem('proshche_has_visited');
    if (!hasVisited) {
      // При первом открытии сайта — строго фиксированная надпись по ТЗ
      setSlogan('дизайн проще вместе с «ПРОЩЕ»');
      localStorage.setItem('proshche_has_visited', 'true');
    } else {
      // При повторных визитах циклически или случайно выбираем слоган
      const randomIndex = Math.floor(Math.random() * SLOGANS.length);
      setSlogan(SLOGANS[randomIndex]);
    }

    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <section className="relative min-h-[90vh] flex flex-col justify-between px-6 pt-16 pb-12 overflow-hidden bg-[#0c0c0c]">
      {/* Интерактивное световое пятно от курсора в стиле Dear Designers */}
      <div
        className="cursor-glow"
        style={{
          left: `${mousePos.x}px`,
          top: `${mousePos.y}px`,
        }}
      />

      {/* Фоновая декоративная сетка */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Верхний бейдж */}
      <div className="max-w-7xl mx-auto w-full relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-neutral-800 bg-neutral-900/60 backdrop-blur-md text-xs font-mono text-neutral-300 mb-8 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Курсовая работа: REST API платформа клиентов и дизайнеров</span>
        </div>
      </div>

      {/* Центральный заголовок со сменяющимся слоганом */}
      <div className="max-w-7xl mx-auto w-full relative z-10 my-auto">
        <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter text-white uppercase max-w-5xl leading-[0.95]">
          {slogan.includes('«ПРОЩЕ»') ? (
            <>
              {slogan.split('«ПРОЩЕ»')[0]}
              <span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-white via-neutral-300 to-neutral-500 underline decoration-neutral-700 decoration-wavy underline-offset-8">
                «ПРОЩЕ»
              </span>
              {slogan.split('«ПРОЩЕ»')[1]}
            </>
          ) : (
            slogan
          )}
        </h1>

        <p className="mt-8 text-neutral-400 text-lg sm:text-xl md:text-2xl font-light max-w-2xl leading-relaxed">
          Платформа прямого взаимодействия заказчиков и независимых веб-дизайнеров. Сквозной чат,
          согласование макетов, защищённая оплата с прозрачной комиссией 5% и передача исходников.
        </p>

        {/* Интерактивная кнопка CTA */}
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <button
            onClick={onStartSearch}
            className="group relative inline-flex items-center gap-3 px-8 py-5 bg-white text-black text-base font-bold uppercase tracking-wider rounded-full overflow-hidden transition-all duration-300 hover:bg-neutral-200 hover:shadow-[0_0_35px_rgba(255,255,255,0.3)] active:scale-95 cursor-pointer"
          >
            <span className="relative z-10 flex items-center gap-2">
              Ворваться в поиск
              <ArrowUpRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </span>
          </button>

          <a
            href="#workflow"
            className="inline-flex items-center gap-2 px-6 py-5 text-sm font-mono text-neutral-400 hover:text-white transition-colors border border-transparent hover:border-neutral-800 rounded-full"
          >
            <span>Как это устроено</span>
            <ArrowDown className="w-4 h-4 animate-bounce" />
          </a>
        </div>
      </div>

      {/* Нижняя информационная плашка с поддерживаемыми форматами и метриками */}
      <div className="max-w-7xl mx-auto w-full relative z-10 pt-12 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-6 text-xs font-mono text-neutral-400">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="text-white font-semibold">Форматы макетов</div>
            <div>PNG, JPG, SVG, AI, PSD, ZIP</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2 bg-neutral-900 border border-neutral-800 rounded-lg text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="text-white font-semibold">Безопасная сделка</div>
            <div>Комиссия сервиса ровно 5%</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2 bg-neutral-900 border border-neutral-800 rounded-lg text-amber-400">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <div className="text-white font-semibold">Сквозной чат</div>
            <div>Статусы заказа на любой странице</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2 bg-neutral-900 border border-neutral-800 rounded-lg text-blue-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="text-white font-semibold">Система оценки</div>
            <div>Отзывы и 5★ рейтинги</div>
          </div>
        </div>
      </div>
    </section>
  );
};
