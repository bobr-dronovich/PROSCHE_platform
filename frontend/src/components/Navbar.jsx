import React from 'react';
import { LogOut, Shield } from 'lucide-react';
import { Avatar } from '../utils/avatar.jsx';

export const Navbar = ({
  currentUser,
  onOpenAuth,
  onLogout,
  onOpenAdmin,
  onOpenProfile,
  onScrollToCatalog,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-neutral-900 px-6 py-5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Логотип */}
        <div className="flex items-center gap-8">
          <a href="#" className="flex items-center">
            <img
              src="/logo-black.png"
              alt="ПРОЩЕ"
              className="h-7 object-contain"
            />
          </a>

          <nav className="site-nav hidden md:flex items-center gap-6 text-xs font-mono text-neutral-500 uppercase tracking-wider">
            <button onClick={onScrollToCatalog} className="site-nav-link transition-colors cursor-pointer">
              Каталог
            </button>
            <a href="#workflow" className="site-nav-link transition-colors">
              Как работает
            </a>
            <a href="#guarantee" className="site-nav-link transition-colors">
              Комиссия 5%
            </a>
          </nav>
        </div>

        {/* Правая часть */}
        <div className="flex items-center gap-4">
          {currentUser ? (
            <div className="flex items-center gap-3">
              {currentUser.role === 'ADMIN' && (
                <button
                  onClick={onOpenAdmin}
                  className="px-3 py-1.5 text-[11px] font-mono border border-neutral-300 text-neutral-800 hover:text-black hover:border-neutral-900 flex items-center gap-1.5 transition-colors"
                >
                  <Shield className="w-3.5 h-3.5" />
                  Админ
                </button>
              )}

              {currentUser.role === 'ADMIN' ? (
                <div className="flex items-center gap-2 px-3 py-1.5 border border-neutral-200">
                  <span className="text-xs font-medium text-neutral-900 max-w-[120px] truncate">
                    {currentUser.name}
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500">Администратор</span>
                </div>
              ) : (
                <button
                  onClick={onOpenProfile}
                  className="flex items-center gap-2 px-3 py-1.5 border border-neutral-800 hover:border-neutral-600 transition-colors cursor-pointer"
                >
                  <Avatar name={currentUser.name} imageUrl={currentUser.avatarUrl} size="xs" />
                  <span className="text-xs font-medium text-neutral-300 max-w-[100px] truncate">
                    {currentUser.name}
                  </span>
                  <span className="text-[10px] font-mono text-neutral-600">
                    {currentUser.role === 'USER' ? 'Заказчик' : 'Дизайнер'}
                  </span>
                </button>
              )}

              <button
                onClick={onLogout}
                title="Выйти"
                className="p-2 text-neutral-600 hover:text-white transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={() => onOpenAuth('login')}
                className="text-xs font-mono text-neutral-500 hover:text-white transition-colors"
              >
                Войти
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="px-5 py-2 text-xs font-bold bg-white text-black hover:bg-neutral-200 uppercase tracking-wider transition-colors active:scale-95"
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
