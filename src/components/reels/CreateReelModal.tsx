import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Film, Music, Sparkles } from 'lucide-react';

interface CreateReelModalProps {
  onClose: () => void;
}

const MUSIC_OPTIONS = [
  { title: 'Golden Hour (Sunset Mix)', artist: 'JVKE ft. Bestie Vibes' },
  { title: 'Midnight Lo-Fi Beats', artist: 'Komorebi Sound' },
  { title: 'Coastline Roadtrip Jam', artist: 'Summer Waves Duo' },
  { title: 'Coffee Shop Acoustic Chill', artist: 'Indie Duo Sessions' },
];

export const CreateReelModal: React.FC<CreateReelModalProps> = ({ onClose }) => {
  const { createReel } = useApp();
  const [caption, setCaption] = useState('');
  const [selectedMusic, setSelectedMusic] = useState(MUSIC_OPTIONS[0]);
  const [thumbnailUrl, setThumbnailUrl] = useState('/src/assets/images/bestie_reels_poster_1794491515788.jpg');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setThumbnailUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim()) return;

    createReel({
      caption: caption.trim(),
      musicTitle: selectedMusic.title,
      artist: selectedMusic.artist,
      thumbnailUrl,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-rose-100 dark:border-slate-800 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl animate-fade-in flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Film className="w-5 h-5 text-rose-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
              Create Bestie Reel
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4 overflow-y-auto">
          {/* Reel preview */}
          <div className="relative aspect-9/16 max-h-64 mx-auto rounded-2xl overflow-hidden bg-slate-950 border border-slate-700 shadow">
            <img
              src={thumbnailUrl}
              alt="Reel preview"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex flex-col justify-end p-3 text-white">
              <p className="text-xs font-semibold truncate">{caption || 'Your reel caption...'}</p>
              <p className="text-[10px] text-rose-300 flex items-center gap-1 mt-1 truncate">
                <Music className="w-3 h-3" />
                <span>{selectedMusic.title}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute top-2 right-2 px-2 py-1 bg-black/60 backdrop-blur text-white rounded text-[10px] font-medium"
            >
              Change Video/Photo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          {/* Caption */}
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Caption & Tags
            </label>
            <textarea
              rows={3}
              value={caption}
              onChange={e => setCaption(e.target.value)}
              placeholder="Tell the story behind this spontaneous clip with bestie... #bestiecore"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          {/* Audio Track */}
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5 flex items-center gap-1">
              <Music className="w-3.5 h-3.5 text-rose-500" />
              <span>Select Soundtrack</span>
            </label>
            <div className="space-y-1.5">
              {MUSIC_OPTIONS.map((m, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedMusic(m)}
                  className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between text-xs transition-colors ${
                    selectedMusic.title === m.title
                      ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-semibold'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="truncate">
                    <p className="font-medium truncate">{m.title}</p>
                    <p className="text-[10px] text-slate-400 truncate">{m.artist}</p>
                  </div>
                  {selectedMusic.title === m.title && (
                    <span className="text-[10px] bg-rose-600 text-white px-2 py-0.5 rounded-full shrink-0">
                      Selected
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={!caption.trim()}
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-md transition-all active:scale-98 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Post Reel to Bestie Feed</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
