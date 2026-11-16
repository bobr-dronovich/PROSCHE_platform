import React from 'react';
import { User, LogOut, Shield, Palette, ShoppingBag, ChevronDown } from 'lucide-react';

export const Navbar = ({
  currentUser,
  onOpenAuth,
  onLogout,
  onSwitchUser,
  onOpenAdmin,
  onOpenProfile,
  onScrollToCatalog,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#0c0c0c]/80 backdrop-blur-md border-b border-white/10 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Логотип ПРОЩЕ */}
        <div className="flex items-center gap-6">
          <a href="#" className="flex items-center gap-3 group">
            <img
              src="/logo-white.png"
              alt="ПРОЩЕ"
              className="h-8 md:h-9 object-contain filter invert-0 transition-transform group-hover:scale-105"
            />
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm text-neutral-400 font-medium">
            <button
              onClick={onScrollToCatalog}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Каталог дизайнеров
            </button>
            <a href="#workflow" className="hover:text-white transition-colors">
              Как это работает
            </a>
            <a href="#guarantee" className="hover:text-white transition-colors">
              Комиссия 5% и безопасность
            </a>
          </nav>
        </div>

        {/* Правая часть: Переключатель демо-ролей и профиль */}
        <div className="flex items-center gap-4">
          {/* Демо-переключатель для удобной защиты курсовой перед комиссией */}
          <div className="relative group hidden sm:block">
            <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono bg-neutral-900 border border-neutral-700 hover:border-neutral-500 rounded-full text-neutral-300 transition-colors">
              <span>Демо-роли</span>
              <ChevronDown className="w-3 h-3 text-neutral-400" />
            </button>
            <div className="absolute right-0 top-full mt-2 w-56 bg-neutral-900 border border-neutral-800 rounded-xl shadow-2xl p-2 hidden group-hover:block z-50">
              <p className="text-[10px] uppercase font-mono text-neutral-500 px-3 py-1">
                Быстрый вход для проверки:
              </p>
              <button
                onClick={() => onSwitchUser('client')}
                className="w-full text-left px-3 py-2 text-xs text-neutral-200 hover:bg-neutral-800 rounded-lg flex items-center gap-2"
              >
                <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                👤 Заказчик (Ержан Сабитов)
              </button>
              <button
                onClick={() => onSwitchUser('designer')}
                className="w-full text-left px-3 py-2 text-xs text-neutral-200 hover:bg-neutral-800 rounded-lg flex items-center gap-2"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                🎨 Дизайнер (София Нестерова)
              </button>
              <button
                onClick={() => onSwitchUser('admin')}
                className="w-full text-left px-3 py-2 text-xs text-neutral-200 hover:bg-neutral-800 rounded-lg flex items-center gap-2"
              >
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                🛡️ Администратор системы
              </button>
            </div>
          </div>

          {currentUser ? (
            <div className="flex items-center gap-3">
              {currentUser.role === 'ADMIN' && (
                <button
                  onClick={onOpenAdmin}
                  className="px-3 py-1.5 text-xs font-mono bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  <Shield className="w-3.5 h-3.5" />
                  Панель админа
                </button>
              )}

              <button
                onClick={onOpenProfile}
                className="flex items-center gap-2 px-3 py-1.5 bg-neutral-900 border border-neutral-800 hover:border-neutral-600 rounded-full transition-colors cursor-pointer"
              >
                {currentUser.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.name}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-neutral-800 flex items-center justify-center text-xs font-bold text-white">
                    {currentUser.name[0]}
                  </div>
                )}
                <span className="text-xs font-medium text-neutral-200 max-w-[120px] truncate">
                  {currentUser.name}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-400 font-mono">
                  {currentUser.role === 'USER'
                    ? 'Заказчик'
                    : currentUser.role === 'DESIGNER'
                    ? 'Дизайнер'
                    : 'Админ'}
                </span>
              </button>

              <button
                onClick={onLogout}
                title="Выйти"
                className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-full transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-4 py-2 text-xs font-medium text-neutral-300 hover:text-white transition-colors"
              >
                Войти
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="px-4 py-2 text-xs font-semibold bg-white text-black hover:bg-neutral-200 rounded-full transition-transform active:scale-95"
              >
                Регистрация
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
