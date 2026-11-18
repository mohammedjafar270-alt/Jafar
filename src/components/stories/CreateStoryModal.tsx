import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Camera, Image as ImageIcon, Sparkles, Check } from 'lucide-react';

interface CreateStoryModalProps {
  onClose: () => void;
}

const PRESET_MOMENTS = [
  {
    url: '/src/assets/images/bestie_duo_avatar_2_1794491515378.jpg',
    label: 'Café Matcha',
  },
  {
    url: '/src/assets/images/bestie_duo_avatar_1_1794491514295.jpg',
    label: 'Golden Hour Selfie',
  },
  {
    url: '/src/assets/images/album_latenight_cover_1794491516547.jpg',
    label: 'Midnight Diner',
  },
  {
    url: '/src/assets/images/album_roadtrip_cover_1794491516132.jpg',
    label: 'Roadtrip Car',
  },
];

const TAGS = ['Daily Grind ☕', 'Study Mode 📚', 'Chaotic Vibe ⚡', 'Roadtrip 🚗', 'Foodie Run 🍟', 'Song on Repeat 🎵'];

export const CreateStoryModal: React.FC<CreateStoryModalProps> = ({ onClose }) => {
  const { createStory } = useApp();
  const [selectedMedia, setSelectedMedia] = useState<string>(PRESET_MOMENTS[0].url);
  const [caption, setCaption] = useState('');
  const [selectedTag, setSelectedTag] = useState(TAGS[0]);
  const [filter, setFilter] = useState<'normal' | 'warm' | 'vintage'>('normal');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setSelectedMedia(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMedia) return;

    createStory({
      mediaUrl: selectedMedia,
      mediaType: 'image',
      caption: caption.trim() || 'Daily highlight with bestie! ✨',
      tag: selectedTag,
      filter,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-rose-100 dark:border-slate-800 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl animate-fade-in flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
              Add 24-Hour Story
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4 overflow-y-auto">
          {/* Media Preview Frame */}
          <div className="relative aspect-4/3 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <img
              src={selectedMedia}
              alt="Selected story"
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-all ${
                filter === 'warm'
                  ? 'sepia-[0.25] saturate-125'
                  : filter === 'vintage'
                  ? 'contrast-110 brightness-95 hue-rotate-15'
                  : ''
              }`}
            />
            <div className="absolute bottom-2 right-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1.5 bg-black/60 hover:bg-black/80 text-white rounded-lg text-xs font-medium backdrop-blur-sm flex items-center gap-1.5 shadow"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Upload Custom</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          </div>

          {/* Quick Presets */}
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              Choose Moment or Upload
            </label>
            <div className="grid grid-cols-4 gap-2">
              {PRESET_MOMENTS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedMedia(preset.url)}
                  className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-transform active:scale-95 ${
                    selectedMedia === preset.url
                      ? 'border-rose-500 scale-102 ring-2 ring-rose-300'
                      : 'border-transparent hover:border-slate-300'
                  }`}
                >
                  <img
                    src={preset.url}
                    alt={preset.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {selectedMedia === preset.url && (
                    <div className="absolute inset-0 bg-rose-500/20 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white drop-shadow" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Caption */}
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              Caption
            </label>
            <input
              type="text"
              value={caption}
              onChange={e => setCaption(e.target.value)}
              placeholder="What are you up to right now? ✨"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          {/* Mood Tags */}
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              Mood Tag
            </label>
            <div className="flex flex-wrap gap-1.5">
              {TAGS.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    selectedTag === tag
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl shadow-md transition-all active:scale-98 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Share to 24h Stories</span>
            </button>
            <p className="text-[10px] text-center text-slate-400 mt-2">
              This moment will automatically disappear after 24 hours.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
