import React from 'react';
import { StickerPreset } from '../../types';
import { INITIAL_PROFILES } from '../../data/initialData';

interface StickerBadgeProps {
  sticker: StickerPreset;
  size?: 'sm' | 'lg';
}

export const StickerBadge: React.FC<StickerBadgeProps> = ({ sticker, size = 'lg' }) => {
  const isSmall = size === 'sm';

  const renderMotif = () => {
    switch (sticker.motif) {
      case 'bestu-seal':
        return (
          <div className="relative flex items-center justify-center w-full h-full">
            <img
              src={INITIAL_PROFILES.maya.avatar}
              alt="Maya"
              className={`${
                isSmall ? 'w-5 h-5' : 'w-8 h-8'
              } rounded-full object-cover border-2 border-white shadow-sm`}
            />
            <svg
              viewBox="0 0 24 24"
              className={`${
                isSmall ? 'w-3 h-3 -bottom-0.5 -right-0.5' : 'w-4 h-4 -bottom-1 -right-1'
              } absolute text-amber-300 drop-shadow`}
              fill="currentColor"
            >
              <path d="M12 2l2.6 5.3 5.9.8-4.2 4.1 1 5.8L12 15.2 6.7 18l1-5.8L3.5 8.1l5.9-.8L12 2z" />
            </svg>
          </div>
        );

      case 'alex-star':
        return (
          <div className="relative flex items-center justify-center w-full h-full">
            <img
              src={INITIAL_PROFILES.alex.avatar}
              alt="Alex"
              className={`${
                isSmall ? 'w-5 h-5' : 'w-8 h-8'
              } rounded-full object-cover border-2 border-white shadow-sm`}
            />
            <svg
              viewBox="0 0 24 24"
              className={`${
                isSmall ? 'w-3 h-3 -bottom-0.5 -right-0.5' : 'w-4 h-4 -bottom-1 -right-1'
              } absolute text-yellow-300 drop-shadow`}
              fill="currentColor"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
        );

      case 'coffee-run':
        return (
          <svg
            viewBox="0 0 32 32"
            className={isSmall ? 'w-4 h-4 text-white' : 'w-7 h-7 text-white'}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 13h11v7a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-7z" fill="white" fillOpacity="0.22" />
            <path d="M20 15h2.5a2.5 2.5 0 0 1 0 5H20" />
            <path d="M12 7c0 1.5 1.5 2 1.5 3.5" />
            <path d="M16.5 6.5c0 1.5 1.5 2 1.5 3.5" />
          </svg>
        );

      case 'big-hug':
        return (
          <div className="flex items-center -space-x-1.5">
            <img
              src={INITIAL_PROFILES.alex.avatar}
              alt="Alex"
              className={`${
                isSmall ? 'w-4 h-4' : 'w-6 h-6'
              } rounded-full object-cover border border-white`}
            />
            <img
              src={INITIAL_PROFILES.maya.avatar}
              alt="Maya"
              className={`${
                isSmall ? 'w-4 h-4' : 'w-6 h-6'
              } rounded-full object-cover border border-white`}
            />
          </div>
        );

      case 'roadtrip':
        return (
          <svg
            viewBox="0 0 32 32"
            className={isSmall ? 'w-4 h-4 text-white' : 'w-7 h-7 text-white'}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 19l2.5-6.5A2 2 0 0 1 9.4 11h13.2a2 2 0 0 1 1.9 1.5L27 19" fill="white" fillOpacity="0.2" />
            <rect x="4" y="18" width="24" height="5" rx="2" fill="white" fillOpacity="0.25" />
            <circle cx="9.5" cy="23.5" r="2" fill="white" />
            <circle cx="22.5" cy="23.5" r="2" fill="white" />
            <path d="M13 7l3-2 3 2" />
          </svg>
        );

      case 'main-character':
      default:
        return (
          <svg
            viewBox="0 0 32 32"
            className={isSmall ? 'w-4 h-4 text-white' : 'w-7 h-7 text-white'}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d="M16 4l2.4 6.6L25 13l-6.6 2.4L16 22l-2.4-6.6L7 13l6.6-2.4L16 4z"
              fill="white"
              fillOpacity="0.28"
            />
            <circle cx="24.5" cy="22.5" r="1.5" fill="white" />
            <circle cx="8" cy="23" r="1.2" fill="white" />
          </svg>
        );
    }
  };

  return (
    <span
      className={`inline-flex items-center justify-center bg-gradient-to-br ${
        sticker.accentGradient
      } text-white ring-2 ring-white dark:ring-slate-900 shadow-sm shrink-0 ${
        isSmall ? 'w-7 h-7 rounded-xl' : 'w-12 h-12 rounded-2xl'
      }`}
    >
      {renderMotif()}
    </span>
  );
};
