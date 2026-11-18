import React, { useEffect, useState } from 'react';
import { CUSTOM_EMOJI_SET, FRIEND_STICKERS } from '../../data/initialData';
import { HighlightReaction, ReactionType } from '../../types';
import { StickerBadge } from './StickerBadge';
import { X, Plus, Sparkles, Smile, Trash2 } from 'lucide-react';

interface CustomEmojiItem {
  id: string;
  emoji: string;
  label: string;
}

interface ReactionPickerProps {
  isOpen: boolean;
  postTitle: string;
  currentUserReaction?: HighlightReaction;
  onSelect: (payload: {
    type: ReactionType;
    reactionId: string;
    label: string;
    emoji?: string;
  }) => void;
  onRemove: () => void;
  onClose: () => void;
}

const CUSTOM_EMOJIS_STORAGE_KEY = 'bestie_custom_emoji_palette';

export const ReactionPicker: React.FC<ReactionPickerProps> = ({
  isOpen,
  postTitle,
  currentUserReaction,
  onSelect,
  onRemove,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'emoji' | 'sticker'>('emoji');
  const [customEmojis, setCustomEmojis] = useState<CustomEmojiItem[]>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_EMOJIS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CustomEmojiItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [newEmojiInput, setNewEmojiInput] = useState('');
  const [newLabelInput, setNewLabelInput] = useState('');
  const [isAddingCustom, setIsAddingCustom] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (currentUserReaction?.type === 'sticker') {
      setActiveTab('sticker');
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentUserReaction?.type, onClose]);

  if (!isOpen) return null;

  const allEmojis = [...CUSTOM_EMOJI_SET, ...customEmojis];

  const handleAddCustomEmoji = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmoji = newEmojiInput.trim();
    if (!trimmedEmoji) return;

    const item: CustomEmojiItem = {
      id: `emoji-custom-${Date.now()}`,
      emoji: Array.from(trimmedEmoji).slice(0, 2).join(''),
      label: newLabelInput.trim() || 'Custom Vibe',
    };

    const next = [...customEmojis, item].slice(-8);
    setCustomEmojis(next);
    try {
      localStorage.setItem(CUSTOM_EMOJIS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }

    setNewEmojiInput('');
    setNewLabelInput('');
    setIsAddingCustom(false);

    onSelect({
      type: 'emoji',
      reactionId: item.id,
      label: item.label,
      emoji: item.emoji,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/45 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="React to daily highlight"
    >
      <div
        className="w-full sm:max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-white/80 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 pt-5 pb-3 border-b border-slate-200/70 dark:border-slate-800 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              React to Highlight
            </p>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5 font-display">
              {postTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors shrink-0"
            aria-label="Close reaction picker"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented Mode Tabs */}
        <div className="px-5 pt-3">
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100/90 dark:bg-slate-800/90 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab('emoji')}
              className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                activeTab === 'emoji'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Smile className="w-3.5 h-3.5 text-rose-500" />
              <span>Custom Emojis</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sticker')}
              className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                activeTab === 'sticker'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Friend Stickers</span>
            </button>
          </div>
        </div>

        {/* Picker Body */}
        <div className="p-5 max-h-[60vh] overflow-y-auto">
          {activeTab === 'emoji' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-2.5">
                {allEmojis.map(item => {
                  const isSelected =
                    currentUserReaction?.type === 'emoji' &&
                    currentUserReaction.reactionId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          onRemove();
                        } else {
                          onSelect({
                            type: 'emoji',
                            reactionId: item.id,
                            label: item.label,
                            emoji: item.emoji,
                          });
                        }
                      }}
                      className={`min-h-[76px] p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all active:scale-95 ${
                        isSelected
                          ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 dark:border-rose-500 ring-2 ring-rose-500/20'
                          : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/80 hover:border-rose-300 dark:hover:border-rose-600'
                      }`}
                    >
                      <span className="text-2xl leading-none">{item.emoji}</span>
                      <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate max-w-full">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Custom Emoji Creator */}
              {isAddingCustom ? (
                <form
                  onSubmit={handleAddCustomEmoji}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newEmojiInput}
                      onChange={e => setNewEmojiInput(e.target.value)}
                      placeholder="🦋"
                      aria-label="Emoji symbol"
                      className="w-16 text-center text-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
                      required
                    />
                    <input
                      type="text"
                      value={newLabelInput}
                      onChange={e => setNewLabelInput(e.target.value)}
                      placeholder="Short label (e.g. Cozy)"
                      maxLength={24}
                      aria-label="Emoji label"
                      className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingCustom(false)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold whitespace-nowrap"
                    >
                      Save & React
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAddingCustom(true)}
                  className="w-full min-h-[42px] px-4 py-2 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-rose-400 dark:hover:border-rose-500 text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Plus className="w-4 h-4 text-rose-500" />
                  <span>Add Custom Emoji to Set</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {FRIEND_STICKERS.map(sticker => {
                const isSelected =
                  currentUserReaction?.type === 'sticker' &&
                  currentUserReaction.reactionId === sticker.id;
                const ownerLabel =
                  sticker.forFriend === 'maya'
                    ? 'Maya Sticker'
                    : sticker.forFriend === 'alex'
                    ? 'Alex Sticker'
                    : 'Duo Sticker';

                return (
                  <button
                    key={sticker.id}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        onRemove();
                      } else {
                        onSelect({
                          type: 'sticker',
                          reactionId: sticker.id,
                          label: sticker.label,
                        });
                      }
                    }}
                    className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all active:scale-95 ${
                      isSelected
                        ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 dark:border-rose-500 ring-2 ring-rose-500/20'
                        : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/80 hover:border-rose-300 dark:hover:border-rose-600'
                    }`}
                  >
                    <StickerBadge sticker={sticker} size="lg" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {sticker.label}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {sticker.subtitle}
                      </p>
                      <p className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 mt-0.5">
                        {ownerLabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50/80 dark:bg-slate-800/50 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {currentUserReaction
              ? 'Tap an active reaction to remove it'
              : 'Pick a custom emoji or friend sticker'}
          </span>
          {currentUserReaction && (
            <button
              type="button"
              onClick={onRemove}
              className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Mine</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
