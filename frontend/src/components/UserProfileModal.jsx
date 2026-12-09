import React, { useEffect, useState } from 'react';
import { X, MessageSquare, Image, Save } from 'lucide-react';
import { Avatar, isDemoImage } from '../utils/avatar.jsx';

export const UserProfileModal = ({ currentUser, orders, onClose, onOpenChatWithOrder, onUpdateAvatar, onUpdateProfile }) => {
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const [isSavingAvatar, setIsSavingAvatar] = useState(false);
  const [name, setName] = useState(currentUser?.name || '');
  const [nameError, setNameError] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);

  useEffect(() => {
    if (!avatarFile) return undefined;
    const previewUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [avatarFile]);

  useEffect(() => {
    setAvatarPreview(isDemoImage(currentUser?.avatarUrl) ? '' : currentUser?.avatarUrl || '');
  }, [currentUser?.avatarUrl]);

  useEffect(() => setName(currentUser?.name || ''), [currentUser?.name]);

  if (!currentUser) return null;

  const userOrders = (Array.isArray(orders) ? orders : []).filter((o) => o && o.clientId === currentUser.id);
  const completedOrders = userOrders.filter((o) => o.paymentStatus === 'PAID');

  const handleAvatarSave = async () => {
    if (!avatarFile || !onUpdateAvatar) return;
    setIsSavingAvatar(true);
    setAvatarError('');
    try {
      const updated = await onUpdateAvatar(avatarFile);
      setAvatarFile(null);
      setAvatarPreview(updated.avatarUrl || '');
    } catch (error) {
      setAvatarError(error.message || 'Не удалось сохранить аватар');
    } finally {
      setIsSavingAvatar(false);
    }
  };

  const handleNameSave = async (event) => {
    event.preventDefault();
    if (!onUpdateProfile) return;
    setIsSavingName(true);
    setNameError('');
    try {
      const updated = await onUpdateProfile(name);
      setName(updated.name || name.trim());
    } catch (error) {
      setNameError(error.message || 'Не удалось сохранить ник');
    } finally {
      setIsSavingName(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="relative w-full max-w-md rounded-3xl bg-[#0a0a0a] border border-neutral-800 overflow-hidden">
        {/* Шапка */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-900">
          <span className="text-xs font-mono uppercase tracking-widest text-neutral-500">
            Личный кабинет
          </span>
          <button onClick={onClose} className="p-1.5 text-neutral-600 hover:text-white transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Аватар и инфо */}
        <div className="px-6 py-6 flex items-center gap-4 border-b border-neutral-900">
          <Avatar name={currentUser.name} imageUrl={avatarPreview} size="xl" />
          <div className="min-w-0 flex-1">
            <h4 className="max-w-full text-xl font-black uppercase leading-tight tracking-tight text-white break-words [overflow-wrap:anywhere]">{currentUser.name}</h4>
            <p className="text-xs font-mono text-neutral-600 mt-0.5">{currentUser.email}</p>
            <span className="inline-block mt-2 px-2 py-0.5 border border-neutral-800 text-[10px] font-mono text-neutral-500">
              Заказчик
            </span>
          </div>
        </div>

        <form onSubmit={handleNameSave} className="px-6 py-4 border-b border-neutral-900">
          <label htmlFor="user-profile-name" className="block text-xs font-mono text-neutral-400 mb-2">Ваше имя или никнейм</label>
          <div className="flex gap-2">
            <input
              id="user-profile-name"
              type="text"
              value={name}
              maxLength={40}
              required
              onChange={(event) => setName(event.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white outline-none focus:border-neutral-400"
              placeholder="Ваш ник"
            />
            <button type="submit" disabled={isSavingName || name.trim() === currentUser.name} className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black disabled:opacity-40">
              {isSavingName ? 'Сохранение…' : 'Сохранить'}
            </button>
          </div>
          {nameError && <p role="alert" className="mt-2 text-xs text-red-400">{nameError}</p>}
        </form>

        <div className="px-6 py-4 border-b border-neutral-900 flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 border border-neutral-300 text-sm text-neutral-800 hover:bg-neutral-100 cursor-pointer transition-colors">
            <Image className="w-4 h-4" />
            Выбрать аватар
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                if (file.size > 8 * 1024 * 1024) {
                  setAvatarError('Размер изображения должен быть не больше 8 МБ.');
                  return;
                }
                setAvatarError('');
                setAvatarFile(file);
              }}
            />
          </label>
          <button
            type="button"
            onClick={handleAvatarSave}
            disabled={!avatarFile || isSavingAvatar}
            className="profile-save-button inline-flex items-center gap-2 rounded-xl px-4 py-2 bg-black text-white text-sm disabled:opacity-40"
          >
            <Save className="w-4 h-4" />
            {isSavingAvatar ? 'Сохранение…' : 'Сохранить'}
          </button>
          <span className="text-xs text-neutral-600">JPG, PNG или WEBP · до 8 МБ</span>
          {avatarError && <p className="w-full text-xs text-neutral-800">{avatarError}</p>}
        </div>

        {/* Метрики */}
        <div className="grid grid-cols-2 divide-x divide-neutral-900 border-b border-neutral-900">
          <div className="p-5">
            <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-700">Всего проектов</div>
            <div className="text-3xl font-black text-white mt-1">{userOrders.length}</div>
          </div>
          <div className="p-5">
            <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-700">Завершено</div>
            <div className="text-3xl font-black text-white mt-1">{completedOrders.length}</div>
          </div>
        </div>

        {/* Список заказов */}
        <div className="px-6 py-5">
          <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-700 mb-3">
            Мои проекты:
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {userOrders.length === 0 ? (
              <div className="py-6 text-center text-xs font-mono text-neutral-800 border border-neutral-900">
                У вас пока нет заказов
              </div>
            ) : (
              userOrders.map((o) => (
                <div
                  key={o.id}
                  onClick={() => { onOpenChatWithOrder(o.id); onClose(); }}
                  className="px-4 py-3 border border-neutral-900 hover:border-neutral-700 flex items-center justify-between cursor-pointer transition-colors"
                >
                  <div>
                    <div className="text-xs font-bold text-white">{o.title}</div>
                    <div className="text-[10px] text-neutral-700 font-mono mt-0.5">
                      {o.designer?.name} · {o.totalAmount > 0 ? `${o.totalAmount.toLocaleString()} ₸` : 'В обсуждении'}
                    </div>
                  </div>
                  <MessageSquare className="w-4 h-4 text-neutral-700" />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
