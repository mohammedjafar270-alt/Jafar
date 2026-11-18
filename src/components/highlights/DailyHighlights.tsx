import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { StoriesBar } from '../stories/StoriesBar';
import { ReactionPicker } from './ReactionPicker';
import { StickerBadge } from './StickerBadge';
import { FRIEND_STICKERS, INITIAL_PROFILES } from '../../data/initialData';
import { DailyHighlightPost, HighlightReaction, ReactionType } from '../../types';
import {
  Flame,
  PhoneCall,
  Volume2,
  Navigation,
  Film,
  Image as ImageIcon,
  Heart,
  Smile,
  SmilePlus,
  ArrowRight,
  Palette,
  Send,
  MessageCircle,
  Plus,
  Sparkles,
  Upload,
} from 'lucide-react';

const QUICK_VIBES = [
  { text: 'Studying for finals 📚', vibe: 'Focused' },
  { text: 'Listening to indie tunes 🎧', vibe: 'Cozy Chill' },
  { text: 'Baking cookies in kitchen 🍪', vibe: 'Wholesome' },
  { text: 'Spontaneous energy ⚡', vibe: 'Chaotic Good' },
];

const HIGHLIGHT_CATEGORIES = ['Daily Check-in', 'Memory Drop', 'Foodie Note', 'Outfit & Vibe'];

const PHOTO_PRESETS = [
  {
    label: 'Sunset Cliffside',
    url: '/src/assets/images/bestie_reels_poster_1794491515788.jpg',
  },
  {
    label: 'Coastal Roadtrip',
    url: '/src/assets/images/album_roadtrip_cover_1794491516132.jpg',
  },
  {
    label: 'Midnight Diner',
    url: '/src/assets/images/album_latenight_cover_1794491516547.jpg',
  },
  {
    label: 'Text Only',
    url: '',
  },
];

export const DailyHighlights: React.FC = () => {
  const {
    duo,
    currentUser,
    currentUserId,
    otherUser,
    updateUserStatus,
    startCall,
    setActiveTab,
    reels,
    messages,
    albums,
    setIsWallpaperModalOpen,
    highlights,
    highlightReactions,
    createHighlight,
    setHighlightReaction,
    removeHighlightReaction,
  } = useApp();

  const [customStatus, setCustomStatus] = useState('');
  const [isEditingStatus, setIsEditingStatus] = useState(false);

  // Highlight composer state
  const [isComposingHighlight, setIsComposingHighlight] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newCategory, setNewCategory] = useState(HIGHLIGHT_CATEGORIES[0]);
  const [newMediaUrl, setNewMediaUrl] = useState(PHOTO_PRESETS[0].url);

  // Long-press & reaction picker state
  const [pickerPost, setPickerPost] = useState<DailyHighlightPost | null>(null);
  const [pressingPostId, setPressingPostId] = useState<string | null>(null);
  const [burstFeedback, setBurstFeedback] = useState<{
    postId: string;
    label: string;
    key: number;
  } | null>(null);

  const pressTimerRef = useRef<number | null>(null);
  const pressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const longPressTriggeredRef = useRef(false);

  useEffect(() => {
    return () => {
      if (pressTimerRef.current) {
        window.clearTimeout(pressTimerRef.current);
      }
    };
  }, []);

  const clearPressTimer = () => {
    if (pressTimerRef.current) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
    pressOriginRef.current = null;
    setPressingPostId(null);
  };

  const handlePointerDown = (
    e: React.PointerEvent<HTMLElement>,
    post: DailyHighlightPost
  ) => {
    // Ignore primary clicks on interactive buttons/links inside the card
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('a') || target.closest('input')) {
      return;
    }
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    longPressTriggeredRef.current = false;
    pressOriginRef.current = { x: e.clientX, y: e.clientY };
    setPressingPostId(post.id);

    pressTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      setPressingPostId(null);
      setPickerPost(post);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(18);
        } catch {
          // ignore
        }
      }
    }, 400);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!pressOriginRef.current) return;
    const dx = Math.abs(e.clientX - pressOriginRef.current.x);
    const dy = Math.abs(e.clientY - pressOriginRef.current.y);
    if (dx > 10 || dy > 10) {
      clearPressTimer();
    }
  };

  const handleUpdateVibe = (statusText: string, vibe: string) => {
    updateUserStatus(statusText, vibe);
    setCustomStatus('');
    setIsEditingStatus(false);
  };

  const handleCustomStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customStatus.trim()) return;
    handleUpdateVibe(customStatus.trim(), currentUser.vibe || 'Online');
  };

  const handleCreateHighlight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCaption.trim()) return;
    createHighlight({
      title: newTitle.trim(),
      caption: newCaption.trim(),
      category: newCategory,
      mediaUrl: newMediaUrl || undefined,
    });
    setNewTitle('');
    setNewCaption('');
    setIsComposingHighlight(false);
  };

  const handleUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewMediaUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSelectReaction = (payload: {
    type: ReactionType;
    reactionId: string;
    label: string;
    emoji?: string;
  }) => {
    if (!pickerPost) return;
    const targetId = pickerPost.id;
    setHighlightReaction(targetId, payload);
    setBurstFeedback({
      postId: targetId,
      label: payload.emoji ? `${payload.emoji} ${payload.label}` : payload.label,
      key: Date.now(),
    });
    setPickerPost(null);
    window.setTimeout(() => {
      setBurstFeedback(curr => (curr && curr.postId === targetId ? null : curr));
    }, 1800);
  };

  const handleRemoveReaction = () => {
    if (!pickerPost) return;
    removeHighlightReaction(pickerPost.id);
    setPickerPost(null);
  };

  const latestReel = reels[0];
  const latestMessage = messages[messages.length - 1];
  const featuredAlbum = albums[0];

  const renderReactionPill = (reaction: HighlightReaction, post: DailyHighlightPost) => {
    const reactorProfile = INITIAL_PROFILES[reaction.userId];
    const isMine = reaction.userId === currentUserId;
    const stickerPreset =
      reaction.type === 'sticker'
        ? FRIEND_STICKERS.find(s => s.id === reaction.reactionId)
        : undefined;

    return (
      <button
        key={reaction.id}
        type="button"
        onClick={() => setPickerPost(post)}
        title={isMine ? 'Tap to change or remove your reaction' : `${reactorProfile.name} reacted`}
        className={`group/rx inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-2xl border transition-all active:scale-95 ${
          isMine
            ? 'bg-rose-50/90 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-100'
            : 'bg-white/80 dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-100'
        }`}
      >
        {reaction.type === 'sticker' && stickerPreset ? (
          <StickerBadge sticker={stickerPreset} size="sm" />
        ) : (
          <span className="w-7 h-7 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 flex items-center justify-center text-base leading-none shadow-xs">
            {reaction.emoji || '✨'}
          </span>
        )}
        <span className="text-left leading-tight">
          <span className="block text-[11px] font-bold">
            {reaction.label}
          </span>
          <span className="block text-[10px] text-slate-500 dark:text-slate-400">
            {isMine ? 'You' : reactorProfile.name.split(' ')[0]}
          </span>
        </span>
      </button>
    );
  };

  const pickerCurrentReaction = pickerPost
    ? highlightReactions.find(
        r => r.highlightId === pickerPost.id && r.userId === currentUserId
      )
    : undefined;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* 24-Hour Stories Strip */}
      <StoriesBar />

      {/* Editorial Split Hero & Live Vibe Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 Columns: Duo Editorial Card */}
        <section className="lg:col-span-7 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
          <div className="space-y-5">
            {/* Unboxed Editorial Metadata Line */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                <span className="tabular-nums">{duo.streakDays}-Day Streak</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Day {duo.daysTogether} together</span>
              <span aria-hidden="true">·</span>
              <span>Since {duo.establishedDate}</span>
            </div>

            {/* Portraits + Headline */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="flex -space-x-4 shrink-0">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  referrerPolicy="no-referrer"
                  className="w-18 h-18 sm:w-20 sm:h-20 rounded-full object-cover border-4 border-white dark:border-slate-900 shadow-md"
                />
                <img
                  src={otherUser.avatar}
                  alt={otherUser.name}
                  referrerPolicy="no-referrer"
                  className="w-18 h-18 sm:w-20 sm:h-20 rounded-full object-cover border-4 border-rose-200 dark:border-rose-900 shadow-md"
                />
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-bold font-display text-slate-900 dark:text-white tracking-tight text-balance">
                  {duo.name}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed max-w-lg">
                  {duo.todayQuote}
                </p>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="mt-6 pt-5 border-t border-slate-200/70 dark:border-slate-800/80 flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => startCall('voice', true)}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-95 flex items-center gap-2 whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" />
              <span>Voice Lounge</span>
            </button>
            <button
              onClick={() => startCall('voice', false)}
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl text-xs font-semibold transition-all active:scale-95 flex items-center gap-2 whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Ring Bestu</span>
            </button>
            <button
              onClick={() => setIsWallpaperModalOpen(true)}
              className="px-3.5 py-2.5 bg-white/80 dark:bg-slate-800/80 hover:bg-rose-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ml-auto"
            >
              <Palette className="w-3.5 h-3.5 text-rose-500" />
              <span>Change Wallpaper</span>
            </button>
          </div>
        </section>

        {/* Right 5 Columns: Live Vibe & Status Check */}
        <section className="lg:col-span-5 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Smile className="w-4 h-4 text-rose-500" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white font-display">
                  Live Vibe Check
                </h2>
              </div>
              <button
                onClick={() => setIsEditingStatus(!isEditingStatus)}
                className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline whitespace-nowrap"
              >
                {isEditingStatus ? 'Close' : 'Update Vibe'}
              </button>
            </div>

            {/* Clean Hairline List instead of Nested Cards */}
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {/* Current User Row */}
              <div className="py-3 first:pt-0 flex items-center gap-3">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border-2 border-rose-400 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-slate-900 dark:text-white truncate">
                      {currentUser.name.split(' ')[0]} (You)
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-rose-600 dark:text-rose-400 font-medium truncate">
                      {currentUser.vibe}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                    {currentUser.statusText}
                  </p>
                </div>
              </div>

              {/* Bestu Row */}
              <div className="py-3 last:pb-0 flex items-center gap-3">
                <img
                  src={otherUser.avatar}
                  alt={otherUser.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border-2 border-indigo-400 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-slate-900 dark:text-white truncate">
                      {otherUser.name.split(' ')[0]} (Bestu)
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-medium truncate">
                      {otherUser.vibe}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                    {otherUser.statusText}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {isEditingStatus ? (
            <div className="pt-4 mt-3 border-t border-slate-200/70 dark:border-slate-800 space-y-2.5">
              <form onSubmit={handleCustomStatusSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={customStatus}
                  onChange={e => setCustomStatus(e.target.value)}
                  placeholder="Share what you're doing right now..."
                  className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <button
                  type="submit"
                  className="p-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition-colors"
                  aria-label="Save status"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_VIBES.map((v, i) => (
                  <button
                    key={i}
                    onClick={() => handleUpdateVibe(v.text, v.vibe)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-rose-400 text-[11px] font-medium text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-slate-800 transition-colors"
                  >
                    {v.text}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="pt-4 mt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                {latestMessage?.text ? `Latest chat: "${latestMessage.text}"` : 'Encrypted channel ready'}
              </span>
              <button
                onClick={() => setActiveTab('chat')}
                className="font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Reply</span>
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Today's Daily Highlights Feed with Long-Press Custom Reaction Picker */}
      <section className="space-y-4">
        <div className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl px-6 py-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-rose-500" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white font-display">
                Today&apos;s Daily Highlights
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Long-press any post to react with custom emojis or friend-specific stickers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsComposingHighlight(prev => !prev)}
            className="min-h-[40px] px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-95 flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>{isComposingHighlight ? 'Close Composer' : 'Share Highlight'}</span>
          </button>
        </div>

        {/* Collapsible Highlight Composer */}
        {isComposingHighlight && (
          <form
            onSubmit={handleCreateHighlight}
            className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-rose-200/80 dark:border-rose-900/60 rounded-3xl p-5 sm:p-6 shadow-md space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Highlight Title
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Afternoon Boba Run 🧋"
                  maxLength={120}
                  required
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Category
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {HIGHLIGHT_CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNewCategory(cat)}
                      className={`px-3 py-2 rounded-xl text-[11px] font-semibold border transition-colors whitespace-nowrap ${
                        newCategory === cat
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Story / Note
              </label>
              <textarea
                value={newCaption}
                onChange={e => setNewCaption(e.target.value)}
                placeholder="Share a quick moment for your bestie to react to..."
                rows={2}
                maxLength={500}
                required
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {PHOTO_PRESETS.map(preset => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setNewMediaUrl(preset.url)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium border transition-colors whitespace-nowrap ${
                      newMediaUrl === preset.url
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                        : 'bg-white/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
                <label className="px-2.5 py-1.5 rounded-xl text-[11px] font-medium border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-rose-400 cursor-pointer flex items-center gap-1 whitespace-nowrap">
                  <Upload className="w-3 h-3" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadPhoto}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="min-h-[40px] px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post Highlight</span>
              </button>
            </div>
          </form>
        )}

        {/* Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {highlights.map(post => {
            const author = INITIAL_PROFILES[post.authorId];
            const postReactions = highlightReactions.filter(r => r.highlightId === post.id);
            const myReaction = postReactions.find(r => r.userId === currentUserId);
            const isPressing = pressingPostId === post.id;
            const isBursting = burstFeedback?.postId === post.id;

            return (
              <article
                key={post.id}
                onPointerDown={e => handlePointerDown(e, post)}
                onPointerMove={handlePointerMove}
                onPointerUp={clearPressTimer}
                onPointerLeave={clearPressTimer}
                onPointerCancel={clearPressTimer}
                onContextMenu={e => {
                  e.preventDefault();
                  clearPressTimer();
                  setPickerPost(post);
                }}
                className={`relative select-none cursor-pointer bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border rounded-3xl overflow-hidden shadow-sm transition-all duration-200 flex flex-col justify-between ${
                  isPressing
                    ? 'scale-[0.98] border-rose-400 dark:border-rose-500 ring-4 ring-rose-500/20'
                    : 'border-white/70 dark:border-slate-800/80 hover:border-rose-300/90 dark:hover:border-rose-700/80'
                }`}
              >
                {/* Floating Reaction Confirmation */}
                {isBursting && burstFeedback && (
                  <div
                    key={burstFeedback.key}
                    className="absolute top-3 right-3 z-20 px-3 py-1.5 rounded-2xl bg-slate-900/90 dark:bg-white/95 text-white dark:text-slate-900 text-xs font-bold shadow-lg animate-bounce pointer-events-none"
                  >
                    Reacted: {burstFeedback.label}
                  </div>
                )}

                <div>
                  {/* Optional Photo Header */}
                  {post.mediaUrl && (
                    <div className="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <img
                        src={post.mediaUrl}
                        alt={post.title}
                        draggable={false}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent pointer-events-none" />
                      <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between text-[11px] font-medium text-white/95 pointer-events-none">
                        <span>{post.category}</span>
                        <span>Hold to react</span>
                      </div>
                    </div>
                  )}

                  {/* Body */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={author.avatar}
                          alt={author.name}
                          draggable={false}
                          className="w-8 h-8 rounded-full object-cover border-2 border-white dark:border-slate-800 shadow-xs shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {author.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {post.timestamp}
                            {!post.mediaUrl ? ` · ${post.category}` : ''}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPickerPost(post)}
                        aria-label={`React to ${post.title}`}
                        className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition-colors shrink-0 ${
                          myReaction
                            ? 'bg-rose-100/90 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                            : 'bg-slate-100/90 dark:bg-slate-800/90 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-600 dark:text-slate-300 hover:text-rose-600'
                        }`}
                      >
                        <SmilePlus className="w-4 h-4" />
                      </button>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display leading-snug">
                        {post.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                        {post.caption}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Applied Reactions Footer */}
                <div className="px-5 pb-4 pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                  {postReactions.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-2">
                      {postReactions.map(rx => renderReactionPill(rx, post))}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPickerPost(post)}
                      className="text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                    >
                      Hold card or tap + to add emoji or sticker
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Bento Feature Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Meetup Radar Quick Preview */}
        <button
          type="button"
          onClick={() => setActiveTab('location')}
          className="text-left bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm hover:border-rose-300 dark:hover:border-rose-700 hover:-translate-y-0.5 transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-xs text-rose-600 dark:text-rose-400 font-semibold mb-2">
              <span className="flex items-center gap-1.5">
                <Navigation className="w-4 h-4" />
                <span>Meetup Radar</span>
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-slate-900 dark:text-white font-mono-numbers">
                0.8 miles away
              </p>
              {otherUser.isViewingRadar ? (
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Available Now</span>
                </span>
              ) : (
                <span className="text-[11px] text-slate-400">
                  {otherUser.radarLastSeen ? 'Active recently' : 'Offline'}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
              {otherUser.name.split(' ')[0]} is at {otherUser.locationName}. Find halfway spots to meet up.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-rose-600 dark:text-rose-400">
            <span>Open Meetup Radar</span>
            <span>→</span>
          </div>
        </button>

        {/* Card 2: Latest Reel Teaser */}
        <button
          type="button"
          onClick={() => setActiveTab('reels')}
          className="text-left bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm hover:border-rose-300 dark:hover:border-rose-700 hover:-translate-y-0.5 transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-xs text-indigo-600 dark:text-indigo-400 font-semibold mb-2">
              <span className="flex items-center gap-1.5">
                <Film className="w-4 h-4" />
                <span>Latest Bestie Reel</span>
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
            {latestReel && (
              <>
                <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 leading-relaxed">
                  &ldquo;{latestReel.caption}&rdquo;
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 truncate">
                  {latestReel.musicTitle}
                </p>
              </>
            )}
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <span>Watch in Reels Feed</span>
            <span className="flex items-center gap-1 font-mono-numbers">
              <Heart className="w-3.5 h-3.5 fill-current" />
              {latestReel?.likes || 0}
            </span>
          </div>
        </button>

        {/* Card 3: Shared Memories Album Flashback */}
        <button
          type="button"
          onClick={() => setActiveTab('albums')}
          className="text-left bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm hover:border-rose-300 dark:hover:border-rose-700 hover:-translate-y-0.5 transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-xs text-amber-600 dark:text-amber-400 font-semibold mb-2">
              <span className="flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4" />
                <span>Featured Album</span>
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
            {featuredAlbum && (
              <>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {featuredAlbum.title}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                  {featuredAlbum.description}
                </p>
              </>
            )}
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-amber-600 dark:text-amber-400">
            <span>View {featuredAlbum?.photos?.length || 0} Memories</span>
            <span>Play Recap →</span>
          </div>
        </button>
      </div>

      {/* Long-Press Custom Reaction Picker Modal */}
      <ReactionPicker
        isOpen={Boolean(pickerPost)}
        postTitle={pickerPost?.title || ''}
        currentUserReaction={pickerCurrentReaction}
        onSelect={handleSelectReaction}
        onRemove={handleRemoveReaction}
        onClose={() => setPickerPost(null)}
      />
    </div>
  );
};
