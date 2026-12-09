import React from 'react';

export const Footer = () => {
  return (
    <footer className="py-16 px-6 border-t border-neutral-900 bg-white text-xs font-mono text-neutral-700">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
        <div>
          <img src="/logo-black.png" alt="ПРОЩЕ" className="h-6 object-contain mb-4" />
          <p className="max-w-sm text-neutral-700 leading-relaxed">
            Курсовая работа по ПМ4 «Разработка браузерных приложений».
            REST API платформа взаимодействия клиентов и веб-дизайнеров.
          </p>
          <div className="mt-2 text-neutral-800 text-[10px] uppercase tracking-widest">
            06130100 Программное обеспечение · Алматы 2026
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-6 text-[11px]">
          <div>
            <div className="text-neutral-500 uppercase tracking-widest mb-2">Стек</div>
            <div className="text-neutral-700 leading-relaxed">
              Node.js<br />
              Express.js<br />
              Prisma ORM<br />
              PostgreSQL
            </div>
          </div>
          <div>
            <div className="text-neutral-500 uppercase tracking-widest mb-2">Фронтенд</div>
            <div className="text-neutral-700 leading-relaxed">
              React<br />
              Vite<br />
              Tailwind CSS
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-neutral-900 flex items-center justify-between">
        <span className="text-[10px] text-neutral-900 uppercase tracking-widest">© 2026 ПРОЩЕ</span>
        <span className="text-[10px] text-neutral-900 uppercase tracking-widest">deardesigners.club vibe</span>
      </div>
    </footer>
  );
};
