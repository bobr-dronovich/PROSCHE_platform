import React, { useState } from 'react';
import { X, Lock, Mail, User, Shield, AlertCircle } from 'lucide-react';

export const AuthModal = ({ initialTab = 'login', onClose, onLogin, onRegister }) => {
  const [tab, setTab] = useState(initialTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('USER'); // USER | DESIGNER
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (tab === 'login') {
        await onLogin({ email, password });
      } else {
        await onRegister({ email, password, name, role });
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Ошибка аутентификации');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setTab('login');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <img src="/logo-white.png" alt="ПРОЩЕ" className="h-6 object-contain" />
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Переключатель Вход / Регистрация */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-neutral-900 rounded-xl my-6">
          <button
            type="button"
            onClick={() => setTab('login')}
            className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              tab === 'login' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Вход в аккаунт
          </button>
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              tab === 'register' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Регистрация
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'register' && (
            <>
              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">Ваше имя:</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
                  <input
                    type="text"
                    required
                    placeholder="Александр Иванов"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-neutral-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">
                  Ваша роль на платформе:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('USER')}
                    className={`py-2 px-3 text-xs font-medium rounded-xl border transition-colors cursor-pointer text-left ${
                      role === 'USER'
                        ? 'bg-neutral-800 border-white text-white'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                    }`}
                  >
                    <div className="font-bold">👤 Заказчик</div>
                    <div className="text-[10px] text-neutral-500">Ищу дизайнера</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('DESIGNER')}
                    className={`py-2 px-3 text-xs font-medium rounded-xl border transition-colors cursor-pointer text-left ${
                      role === 'DESIGNER'
                        ? 'bg-neutral-800 border-white text-white'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                    }`}
                  >
                    <div className="font-bold">🎨 Дизайнер</div>
                    <div className="text-[10px] text-neutral-500">Беру заказы</div>
                  </button>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1">Email адрес:</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-neutral-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1">Пароль:</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-neutral-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 bg-white hover:bg-neutral-200 text-black text-xs font-bold uppercase rounded-xl transition-transform active:scale-95 cursor-pointer disabled:opacity-50 mt-2"
          >
            {isLoading
              ? 'Загрузка...'
              : tab === 'login'
              ? 'Войти в аккаунт'
              : 'Зарегистрироваться'}
          </button>
        </form>

        {/* Быстрые кнопки для преподавателя / комиссии */}
        <div className="mt-6 pt-4 border-t border-neutral-900 text-center">
          <p className="text-[10px] font-mono text-neutral-500 mb-2 uppercase">
            Быстрое тестирование (демо-аккаунты):
          </p>
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-mono">
            <button
              type="button"
              onClick={() => handleQuickLogin('erzhan@proshe.club', 'password123')}
              className="px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 rounded-md border border-neutral-800 cursor-pointer"
            >
              Заказчик
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('sofia@proshe.club', 'password123')}
              className="px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 rounded-md border border-neutral-800 cursor-pointer"
            >
              Дизайнер
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('admin@proshe.club', 'admin123')}
              className="px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 text-amber-300 rounded-md border border-amber-500/30 cursor-pointer"
            >
              Администратор
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
