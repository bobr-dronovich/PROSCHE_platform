import React, { useState } from 'react';
import { X, Lock, Mail, User, AlertCircle } from 'lucide-react';

export const AuthModal = ({ initialTab = 'login', onClose, onLogin, onRegister }) => {
  const [tab, setTab] = useState(initialTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('USER');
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

  const inputClass = "w-full bg-transparent border border-neutral-800 focus:border-neutral-500 pl-10 pr-4 py-3 text-xs text-white placeholder-neutral-700 focus:outline-none transition-colors font-mono";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="relative w-full max-w-sm bg-[#0a0a0a] border border-neutral-800 overflow-hidden">
        {/* Шапка */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-900">
          <img src="/logo-black.png" alt="ПРОЩЕ" className="h-6 object-contain" />
          <button onClick={onClose} className="p-1.5 text-neutral-700 hover:text-white transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Переключатель вкладок */}
        <div className="flex border-b border-neutral-900">
          <button
            type="button"
            onClick={() => setTab('login')}
            className={`flex-1 py-3 text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer ${
              tab === 'login' ? 'text-white border-b-2 border-white' : 'text-neutral-600 hover:text-neutral-400'
            }`}
          >
            Вход
          </button>
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`flex-1 py-3 text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer ${
              tab === 'register' ? 'text-white border-b-2 border-white' : 'text-neutral-600 hover:text-neutral-400'
            }`}
          >
            Регистрация
          </button>
        </div>

        <div className="p-6">
          {/* Ошибка */}
          {error && (
            <div className="mb-4 p-3 border border-neutral-800 text-xs text-neutral-400 flex items-center gap-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'register' && (
              <>
                {/* Имя */}
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-neutral-700 mb-2">Имя</label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-700" />
                    <input
                      type="text"
                      required
                      placeholder="Александр Иванов"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Роль */}
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-neutral-700 mb-2">Роль</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('USER')}
                      className={`py-3 px-4 text-xs font-mono border transition-colors cursor-pointer text-left ${
                        role === 'USER' ? 'bg-white text-black border-white' : 'border-neutral-800 text-neutral-500 hover:border-neutral-600 hover:text-white'
                      }`}
                    >
                      <div className="font-bold">Заказчик</div>
                      <div className="text-[10px] opacity-60 mt-0.5">Ищу дизайнера</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('DESIGNER')}
                      className={`py-3 px-4 text-xs font-mono border transition-colors cursor-pointer text-left ${
                        role === 'DESIGNER' ? 'bg-white text-black border-white' : 'border-neutral-800 text-neutral-500 hover:border-neutral-600 hover:text-white'
                      }`}
                    >
                      <div className="font-bold">Дизайнер</div>
                      <div className="text-[10px] opacity-60 mt-0.5">Беру заказы</div>
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* Email */}
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-neutral-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-700" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Пароль */}
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-neutral-700 mb-2">Пароль</label>
              <div className="relative">
                <Lock className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-700" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-neutral-200 active:scale-95 transition-all cursor-pointer disabled:opacity-50 mt-2"
            >
              {isLoading ? 'Загрузка...' : tab === 'login' ? 'Войти' : 'Зарегистрироваться'}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
};
