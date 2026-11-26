import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { DailyHighlights } from './components/highlights/DailyHighlights';
import { StoriesBar } from './components/stories/StoriesBar';
import { StoryViewer } from './components/stories/StoryViewer';
import { ReelsFeed } from './components/reels/ReelsFeed';
import { EncryptedChat } from './components/chat/EncryptedChat';
import { MeetupRadar } from './components/location/MeetupRadar';
import { SharedAlbums } from './components/albums/SharedAlbums';
import { CallModal } from './components/calling/CallModal';
import { WallpaperModal } from './components/WallpaperModal';
import { SocialConnectHub } from './components/social/SocialConnectHub';
import { BroadcastToast } from './components/social/BroadcastToast';
import { WALLPAPER_PRESETS } from './data/wallpapers';

const MainContent: React.FC = () => {
  const { activeTab, wallpaperId, customWallpaperUrl } = useApp();

  const activePreset = WALLPAPER_PRESETS.find(w => w.id === wallpaperId);
  const activeWallpaperImage =
    wallpaperId === 'custom' && customWallpaperUrl
      ? customWallpaperUrl
      : activePreset?.imageUrl;

  return (
    <div className="relative min-h-screen text-slate-800 dark:text-slate-100 flex flex-col transition-colors">
      {/* App Wallpaper Backdrop Layer */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div
          className={`absolute inset-0 bg-gradient-to-br ${
            activePreset?.gradientClass || 'from-rose-50 via-amber-50/40 to-purple-50'
          } dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 transition-colors duration-500`}
        />
        {activeWallpaperImage && (
          <img
            src={activeWallpaperImage}
            alt="App backdrop"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover scale-102 transition-opacity duration-700"
          />
        )}
        {/* Measured contrast scrim so foreground content remains crisp and legible */}
        <div className="absolute inset-0 bg-white/45 dark:bg-slate-950/65 backdrop-blur-[2px] transition-colors duration-300" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 md:pb-12">
          {activeTab === 'highlights' && <DailyHighlights />}
          {activeTab === 'stories' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <StoriesBar />
              <div className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/60 dark:border-slate-800 rounded-3xl p-6 shadow-sm text-center space-y-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                  About 24-Hour Stories
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                  Stories are meant to be candid, unfiltered, and spontaneous. Tap any circle above to watch, or click &ldquo;Add Moment&rdquo; to share what you&apos;re doing right now. Everything vanishes after twenty-four hours.
                </p>
              </div>
            </div>
          )}
          {activeTab === 'reels' && <ReelsFeed />}
          {activeTab === 'chat' && <EncryptedChat />}
          {activeTab === 'location' && <MeetupRadar />}
          {activeTab === 'albums' && <SharedAlbums />}
          {activeTab === 'connect' && <SocialConnectHub />}
        </main>

        <MobileBottomNav />
      </div>

      <BroadcastToast />
      <CallModal />
      <StoryViewer />
      <WallpaperModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
