import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Plus, Clock } from 'lucide-react';
import { CreateStoryModal } from './CreateStoryModal';

export const StoriesBar: React.FC = () => {
  const { stories, currentUser, openStoryViewer } = useApp();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const calculateHoursLeft = (expiresAt: number) => {
    const diff = expiresAt - Date.now();
    const hours = Math.max(1, Math.round(diff / (1000 * 60 * 60)));
    return `${hours}h left`;
  };

  return (
    <>
      <div className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              24-Hour Stories
            </span>
            <span className="text-slate-400">·</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Disappears daily
            </span>
          </div>
          <span className="text-xs font-mono-numbers text-slate-400">{stories.length} active</span>
        </div>

        <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-none">
          {/* Add Story Button */}
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-none"
          >
            <div className="relative w-16 h-16 rounded-full p-0.5 border-2 border-dashed border-rose-300 dark:border-rose-700 group-hover:border-rose-500 flex items-center justify-center transition-all bg-rose-50/50 dark:bg-slate-800/50">
              <div className="w-full h-full rounded-full overflow-hidden relative">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
              </div>
              <div className="absolute bottom-0 right-0 w-5 h-5 bg-rose-600 text-white rounded-full flex items-center justify-center shadow-md">
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
              </div>
            </div>
            <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate max-w-[64px]">
              Add Moment
            </span>
          </button>

          {/* Active Stories List */}
          {stories.map((story, index) => {
            const timeLeft = calculateHoursLeft(story.expiresAt);
            return (
              <button
                key={story.id}
                onClick={() => openStoryViewer(index)}
                className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-none"
              >
                <div className="relative w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 transition-transform group-hover:scale-105 active:scale-95 shadow-sm">
                  <div className="w-full h-full rounded-full overflow-hidden p-0.5 bg-white dark:bg-slate-900">
                    <img
                      src={story.mediaUrl}
                      alt={story.caption}
                      referrerPolicy="no-referrer"
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-rose-600 text-[9px] text-white px-1 py-0.2 rounded-full font-bold shadow">
                    {timeLeft}
                  </div>
                </div>
                <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate max-w-[68px]">
                  {story.tag || 'Moment'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {isCreateOpen && <CreateStoryModal onClose={() => setIsCreateOpen(false)} />}
    </>
  );
};
