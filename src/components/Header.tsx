import React from 'react';
import { useApp } from '../context/AppContext';
import { Phone, Moon, Sun, ArrowLeftRight, Heart, Video, Palette, Bell } from 'lucide-react';

export const Header: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    currentUserId,
    currentUser,
    otherUser,
    switchPersona,
    isDarkMode,
    toggleTheme,
    startCall,
    firebaseUser,
    isOnlineSynced,
    isOffline,
    signInWithGoogle,
    signOutUser,
    setIsWallpaperModalOpen,
    unreadBroadcastCount,
  } = useApp();

  return (
    <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-white/60 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 md:gap-8 h-16">
          {/* Zone 1: Single text element wordmark */}
          <button
            onClick={() => setActiveTab('highlights')}
            className="text-xl md:text-2xl font-bold tracking-tight text-rose-600 dark:text-rose-400 font-display flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            <span>Bestie &amp; Bestu</span>
            <Heart className="w-5 h-5 fill-rose-500 text-rose-500 inline-block" />
          </button>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {[
              { id: 'highlights', label: 'Highlights' },
              { id: 'stories', label: '24h Stories' },
              { id: 'reels', label: 'Reels' },
              { id: 'chat', label: 'Encrypted Chat' },
              { id: 'location', label: 'Meetup Radar' },
              { id: 'albums', label: 'Shared Albums' },
              { id: 'connect', label: 'Connect' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 text-xs lg:text-sm font-medium rounded-xl whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-rose-600 text-white shadow-sm font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Actions & Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Live Cloud / Offline Cache Status */}
            <div
              title={
                isOffline
                  ? 'Offline mode: viewing cached highlights and messages from IndexedDB'
                  : isOnlineSynced
                  ? 'Online platform: Firestore synced in real time & cached offline'
                  : 'Connecting to online platform...'
              }
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-white/70 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 whitespace-nowrap"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isOffline
                    ? 'bg-slate-400'
                    : isOnlineSynced
                    ? 'bg-emerald-500'
                    : 'bg-amber-500 animate-ping'
                }`}
              />
              <span>
                {isOffline ? 'Offline · Cached' : isOnlineSynced ? 'Cloud Online' : 'Connecting'}
              </span>
            </div>

            {/* Notifications & Social Connect Trigger */}
            <button
              onClick={() => setActiveTab('connect')}
              title="Instagram & Facebook Connect · All-User Notifications"
              aria-label="Open Social Connect and Notifications"
              className={`relative p-2 rounded-xl border transition-colors ${
                activeTab === 'connect'
                  ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                  : 'border-slate-200/80 dark:border-slate-700/80 bg-white/75 dark:bg-slate-800/75 text-slate-700 dark:text-slate-200 hover:border-rose-300 dark:hover:border-rose-700'
              }`}
            >
              <Bell className="w-4 h-4" />
              {unreadBroadcastCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadBroadcastCount > 9 ? '9+' : unreadBroadcastCount}
                </span>
              )}
            </button>

            {/* Wallpaper Studio Trigger */}
            <button
              onClick={() => setIsWallpaperModalOpen(true)}
              title="Change App Wallpaper & Atmosphere"
              className="px-2.5 py-1.5 text-xs font-medium rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/75 dark:bg-slate-800/75 text-slate-700 dark:text-slate-200 hover:border-rose-300 dark:hover:border-rose-700 transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Palette className="w-3.5 h-3.5 text-rose-500" />
              <span className="hidden lg:inline">Wallpaper</span>
            </button>

            {/* Google Auth / Sign-in */}
            {firebaseUser ? (
              <div className="flex items-center gap-1.5">
                <img
                  src={firebaseUser.photoURL || currentUser.avatar}
                  alt={firebaseUser.displayName || 'User'}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover border border-rose-300"
                  title={`Signed in as ${firebaseUser.displayName || firebaseUser.email}`}
                />
                <button
                  onClick={signOutUser}
                  className="hidden sm:inline text-[11px] text-slate-500 hover:text-rose-600 transition-colors whitespace-nowrap"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                onClick={signInWithGoogle}
                className="hidden sm:flex items-center gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:text-rose-600 px-2.5 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/75 dark:bg-slate-800/75 hover:border-rose-300 transition-colors whitespace-nowrap"
              >
                <span>Google Sign-in</span>
              </button>
            )}

            {/* Persona Switcher */}
            <button
              onClick={switchPersona}
              title={`Switch perspective to ${otherUser.name}`}
              className="px-2.5 py-1.5 text-xs font-medium rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/75 dark:bg-slate-800/75 text-slate-700 dark:text-slate-200 hover:border-rose-300 dark:hover:border-rose-700 transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                referrerPolicy="no-referrer"
                className="w-4 h-4 rounded-full object-cover"
              />
              <span className="hidden sm:inline">You:</span>
              <span className="font-semibold text-rose-600 dark:text-rose-400">
                {currentUserId === 'alex' ? 'Alex' : 'Maya'}
              </span>
              <ArrowLeftRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Quick Call Button */}
            <button
              onClick={() => startCall('voice')}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm hover:shadow transition-all flex items-center gap-1.5 whitespace-nowrap active:scale-95"
            >
              <Phone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Call Bestu</span>
              <span className="sm:hidden">Call</span>
            </button>

            {/* Video Call Quick button */}
            <button
              onClick={() => startCall('video')}
              title="Start Video Call"
              className="p-2 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50/80 dark:hover:bg-slate-800 rounded-xl transition-colors hidden sm:flex"
            >
              <Video className="w-4 h-4" />
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              title="Toggle theme"
              className="p-2 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white rounded-xl hover:bg-slate-100/70 dark:hover:bg-slate-800 transition-colors"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
