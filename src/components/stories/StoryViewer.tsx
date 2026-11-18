import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Heart, Send, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { playHeartSound } from '../../utils/audio';

export const StoryViewer: React.FC = () => {
  const {
    stories,
    activeStoryIndex,
    closeStoryViewer,
    likeStory,
    sendMessage,
    currentUser,
  } = useApp();

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [quickReply, setQuickReply] = useState('');
  const [flyingHearts, setFlyingHearts] = useState<{ id: number; x: number }[]>([]);

  useEffect(() => {
    if (activeStoryIndex !== null) {
      setCurrentIndex(activeStoryIndex);
      setProgress(0);
    }
  }, [activeStoryIndex]);

  // Story progression timer (5s per story)
  useEffect(() => {
    if (activeStoryIndex === null || isPaused) return;

    const interval = window.setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          // Advance to next story
          if (currentIndex < stories.length - 1) {
            setCurrentIndex(c => c + 1);
            return 0;
          } else {
            closeStoryViewer();
            return 100;
          }
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [activeStoryIndex, isPaused, currentIndex, stories.length, closeStoryViewer]);

  if (activeStoryIndex === null) return null;

  const currentStory = stories[currentIndex];
  if (!currentStory) return null;

  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex(c => c + 1);
      setProgress(0);
    } else {
      closeStoryViewer();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(c => c - 1);
      setProgress(0);
    }
  };

  const handleLike = () => {
    likeStory(currentStory.id);
    playHeartSound();
    const id = Date.now();
    setFlyingHearts(prev => [...prev, { id, x: Math.random() * 80 - 40 }]);
    setTimeout(() => {
      setFlyingHearts(prev => prev.filter(h => h.id !== id));
    }, 1000);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickReply.trim()) return;

    sendMessage({
      text: `Replied to 24h story "${currentStory.tag}": ${quickReply.trim()}`,
      mediaType: 'image',
      mediaUrl: currentStory.mediaUrl,
    });
    setQuickReply('');
    closeStoryViewer();
  };

  const timeRemainingHours = Math.max(
    1,
    Math.round((currentStory.expiresAt - Date.now()) / (1000 * 60 * 60))
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      {/* Container simulating vertical mobile story viewport */}
      <div
        className="relative w-full max-w-md h-[92vh] max-h-[820px] rounded-3xl overflow-hidden bg-slate-900 shadow-2xl flex flex-col justify-between"
        onMouseDown={() => setIsPaused(true)}
        onMouseUp={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        {/* Story Background Media */}
        <div className="absolute inset-0">
          <img
            src={currentStory.mediaUrl}
            alt={currentStory.caption}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />
        </div>

        {/* Top Progress Bars & Header */}
        <div className="relative z-20 p-4">
          {/* Segments */}
          <div className="flex items-center gap-1.5 mb-3">
            {stories.map((s, idx) => (
              <div
                key={s.id}
                className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden"
              >
                <div
                  className="h-full bg-white transition-all duration-100 ease-linear"
                  style={{
                    width:
                      idx === currentIndex
                        ? `${progress}%`
                        : idx < currentIndex
                        ? '100%'
                        : '0%',
                  }}
                />
              </div>
            ))}
          </div>

          {/* User info & Disappearing timer */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-white shadow">
                <img
                  src={
                    currentStory.authorId === 'alex'
                      ? '/src/assets/images/bestie_duo_avatar_1_1794491514295.jpg'
                      : '/src/assets/images/bestie_duo_avatar_2_1794491515378.jpg'
                  }
                  alt="Author"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>{currentStory.authorId === 'alex' ? 'Alex' : 'Maya'}</span>
                  <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded-full font-medium">
                    {currentStory.tag}
                  </span>
                </p>
                <p className="text-[10px] text-white/70 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-rose-300" />
                  <span>Expires in {timeRemainingHours}h</span>
                </p>
              </div>
            </div>

            <button
              onClick={closeStoryViewer}
              className="p-2 rounded-full bg-black/40 hover:bg-black/60 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tap areas for next/prev navigation */}
        <div className="absolute inset-y-20 left-0 w-1/3 z-10 cursor-pointer" onClick={handlePrev} />
        <div className="absolute inset-y-20 right-0 w-1/3 z-10 cursor-pointer" onClick={handleNext} />

        {/* Flying hearts layer */}
        {flyingHearts.map(h => (
          <div
            key={h.id}
            className="absolute bottom-24 right-12 z-30 pointer-events-none animate-bounce"
            style={{ transform: `translateX(${h.x}px)` }}
          >
            <Heart className="w-8 h-8 fill-rose-500 text-rose-500 drop-shadow-lg" />
          </div>
        ))}

        {/* Bottom Story Caption & Quick DM Reply */}
        <div className="relative z-20 p-4 pb-6 space-y-3">
          <p className="text-white text-sm font-medium drop-shadow bg-black/30 backdrop-blur-sm p-3 rounded-2xl">
            {currentStory.caption}
          </p>

          <form onSubmit={handleSendReply} className="flex items-center gap-2">
            <input
              type="text"
              value={quickReply}
              onChange={e => setQuickReply(e.target.value)}
              placeholder="Send private bestie reply..."
              className="flex-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-full px-4 py-2.5 text-xs text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
            {quickReply.trim() ? (
              <button
                type="submit"
                className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center hover:bg-rose-700 transition-colors shadow"
              >
                <Send className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLike}
                className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-white/30 flex items-center justify-center transition-transform active:scale-125"
              >
                <Heart
                  className={`w-5 h-5 ${
                    currentStory.hasLiked
                      ? 'fill-rose-500 text-rose-500'
                      : 'text-white'
                  }`}
                />
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
