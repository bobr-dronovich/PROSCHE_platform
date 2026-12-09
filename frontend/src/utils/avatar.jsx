import React from 'react';

// Все аватары используют один спокойный монохромный тон.
export const getAvatarColor = () => '#202020';

const demoImagePatterns = [
  'photo-1534528741775', 'photo-1507003211169', 'photo-1517841905240',
  'photo-1500648767791', 'photo-1472099645785', 'photo-1494790108377',
  'photo-1618005182384', 'photo-1634017839464', 'photo-1579783900882',
  'photo-1550745165',
];

export const isDemoImage = (url) =>
  typeof url === 'string' && url.length > 0 && demoImagePatterns.some((pattern) => url.includes(pattern));

// Общий круглый аватар с первой буквой имени или фото пользователя.
export const Avatar = ({ name = 'U', imageUrl = '', size = 'md', className = '' }) => {
  const sizes = {
    xs: 'w-5 h-5 text-[10px]',
    sm: 'w-7 h-7 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 text-3xl',
  };

  return (
    <div
      className={`avatar-mark relative overflow-hidden rounded-full ${sizes[size]} flex items-center justify-center font-bold text-white uppercase select-none shrink-0 ${className}`}
      style={{ background: getAvatarColor(name) }}
    >
      <span className="relative z-0">{(name || 'U')[0]}</span>
      {imageUrl && !isDemoImage(imageUrl) && (
        <img
          src={imageUrl}
          alt=""
          className="absolute inset-0 h-full w-full rounded-full object-cover"
          onError={(event) => { event.currentTarget.style.display = 'none'; }}
        />
      )}
    </div>
  );
};
