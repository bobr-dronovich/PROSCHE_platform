import React from 'react';

export const Footer = () => {
  return (
    <footer className="py-16 px-6 border-t border-white/10 bg-[#080808] text-xs font-mono text-neutral-500">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <img src="/logo-white.png" alt="ПРОЩЕ" className="h-7 object-contain mb-3" />
          <p className="max-w-md text-neutral-400 font-sans text-xs">
            Курсовая работа по ПМ4 «Разработка браузерных приложений». Разработка REST API для
            платформы взаимодействия клиентов и веб-дизайнеров «ПРОЩЕ».
          </p>
          <div className="mt-2 text-[11px] text-neutral-600">
            Специальность: 06130100 Программное обеспечение (по видам) • Колледж Хекслет • Алматы 2026
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div>
            <div className="text-white font-bold mb-1">Стек технологий:</div>
            <div>Node.js • Express.js • Prisma ORM • PostgreSQL</div>
          </div>
          <div className="border-l border-neutral-800 pl-6 hidden sm:block">
            <div className="text-white font-bold mb-1">Эстетика и дизайн:</div>
            <div>В стиле deardesigners.club</div>
          </div>
        </div>
      </div>
    </footer>
  );
};
