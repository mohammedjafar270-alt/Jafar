import React from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Clock, Film, MessageCircle, Navigation, Image as ImageIcon, Bell } from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const { activeTab, setActiveTab, unreadBroadcastCount } = useApp();

  const navItems = [
    { id: 'highlights', label: 'Highlights', icon: Sparkles },
    { id: 'stories', label: 'Stories', icon: Clock },
    { id: 'reels', label: 'Reels', icon: Film },
    { id: 'chat', label: 'Chat', icon: MessageCircle },
    { id: 'location', label: 'Radar', icon: Navigation },
    { id: 'albums', label: 'Albums', icon: ImageIcon },
    { id: 'connect', label: 'Connect', icon: Bell },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 pb-safe">
      <div className="grid grid-cols-7 h-16 items-center px-0.5">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`relative flex flex-col items-center justify-center py-1 transition-colors min-h-[44px] ${
                isActive
                  ? 'text-rose-600 dark:text-rose-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <span className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
                {item.id === 'connect' && unreadBroadcastCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 min-w-[14px] h-3.5 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {unreadBroadcastCount > 9 ? '9+' : unreadBroadcastCount}
                  </span>
                )}
              </span>
              <span className="text-[10px] tracking-tight mt-1 truncate max-w-[48px]">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
