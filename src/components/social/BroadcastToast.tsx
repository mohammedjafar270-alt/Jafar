import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Bell, X, ArrowRight } from 'lucide-react';

export const BroadcastToast: React.FC = () => {
  const {
    activeToastBroadcast,
    dismissToastBroadcast,
    setActiveTab,
    markBroadcastRead,
  } = useApp();

  useEffect(() => {
    if (!activeToastBroadcast) return;
    const timer = window.setTimeout(() => {
      dismissToastBroadcast();
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [activeToastBroadcast, dismissToastBroadcast]);

  if (!activeToastBroadcast) return null;

  const audienceLabel =
    activeToastBroadcast.targetAudience === 'all'
      ? 'All Connected Users'
      : activeToastBroadcast.targetAudience === 'instagram'
      ? 'Instagram Users'
      : 'Facebook Users';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 right-4 left-4 sm:left-auto sm:w-96 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-rose-200 dark:border-rose-900/70 rounded-3xl p-4 shadow-2xl animate-in fade-in slide-in-from-top-3 duration-200"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-sm">
          <Bell className="w-5 h-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 truncate">
              {audienceLabel} · {activeToastBroadcast.recipientCount} notified
            </span>
            <button
              type="button"
              onClick={dismissToastBroadcast}
              aria-label="Dismiss notification"
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5 font-display">
            {activeToastBroadcast.title}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mt-0.5 leading-relaxed">
            {activeToastBroadcast.message}
          </p>

          <div className="mt-2.5 flex items-center justify-between text-[11px]">
            <span className="text-slate-500 dark:text-slate-400 truncate">
              From {activeToastBroadcast.senderName}
            </span>
            <button
              type="button"
              onClick={() => {
                markBroadcastRead(activeToastBroadcast.id);
                setActiveTab('connect');
                dismissToastBroadcast();
              }}
              className="font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Open Inbox</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
