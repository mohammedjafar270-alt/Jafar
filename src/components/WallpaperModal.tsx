import React, { useRef } from 'react';
import { useApp } from '../context/AppContext';
import { WALLPAPER_PRESETS } from '../data/wallpapers';
import { X, Check, Upload, Image as ImageIcon, Moon, Sun, Sparkles } from 'lucide-react';

export const WallpaperModal: React.FC = () => {
  const {
    isWallpaperModalOpen,
    setIsWallpaperModalOpen,
    wallpaperId,
    customWallpaperUrl,
    setWallpaper,
    isDarkMode,
    toggleTheme,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isWallpaperModalOpen) return null;

  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        localStorage.setItem('bestie_wallpaper_override', 'true');
        setWallpaper('custom', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSelectPreset = (id: (typeof WALLPAPER_PRESETS)[number]['id']) => {
    localStorage.removeItem('bestie_wallpaper_override');
    setWallpaper(id);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => setIsWallpaperModalOpen(false)}
    >
      <div
        className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-rose-100 dark:border-slate-800 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                Wallpaper & Atmosphere Studio
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Customize the shared backdrop for your Bestie & Bestu space
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsWallpaperModalOpen(false)}
            aria-label="Close wallpaper studio"
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Theme Mode Bar */}
          <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 rounded-2xl p-3.5">
            <div className="flex items-center gap-3">
              {isDarkMode ? (
                <Moon className="w-5 h-5 text-indigo-400" />
              ) : (
                <Sun className="w-5 h-5 text-amber-500" />
              )}
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Surface Contrast Mode
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isDarkMode ? 'Twilight frosted dark cards' : 'Daylight frosted glass cards'}
                </p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-rose-300 transition-colors"
            >
              Switch to {isDarkMode ? 'Light' : 'Dark'}
            </button>
          </div>

          {/* Curated Wallpapers Grid */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                <span>Curated Backdrops</span>
              </h4>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Your Own Photo</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleCustomUpload}
                className="hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {WALLPAPER_PRESETS.map(preset => {
                const isSelected = wallpaperId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`group text-left rounded-2xl overflow-hidden border transition-all ${
                      isSelected
                        ? 'border-rose-500 ring-2 ring-rose-400/30 shadow-md'
                        : 'border-slate-200 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-700'
                    }`}
                  >
                    <div
                      className={`relative h-28 w-full bg-gradient-to-br ${preset.gradientClass} overflow-hidden`}
                    >
                      {preset.imageUrl && (
                        <img
                          src={preset.imageUrl}
                          alt={preset.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                      {isSelected && (
                        <div className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shadow">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      )}
                    </div>
                    <div className="p-3 bg-white dark:bg-slate-900">
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {preset.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {preset.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}

              {/* Custom Uploaded Wallpaper Card (if user uploaded one) */}
              {customWallpaperUrl && (
                <button
                  type="button"
                  onClick={() => setWallpaper('custom', customWallpaperUrl)}
                  className={`group text-left rounded-2xl overflow-hidden border transition-all ${
                    wallpaperId === 'custom'
                      ? 'border-rose-500 ring-2 ring-rose-400/30 shadow-md'
                      : 'border-slate-200 dark:border-slate-800 hover:border-rose-300'
                  }`}
                >
                  <div className="relative h-28 w-full bg-slate-900 overflow-hidden">
                    <img
                      src={customWallpaperUrl}
                      alt="Custom uploaded wallpaper"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {wallpaperId === 'custom' && (
                      <div className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shadow">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-900">
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      Custom Photo
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      Uploaded from your device
                    </p>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-900/70">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Preset themes sync across your shared Bestie & Bestu space
          </span>
          <button
            onClick={() => setIsWallpaperModalOpen(false)}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-all active:scale-95"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
