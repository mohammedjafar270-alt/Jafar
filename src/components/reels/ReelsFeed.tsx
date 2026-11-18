import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Heart,
  MessageCircle,
  Share2,
  Music,
  Plus,
  ChevronUp,
  ChevronDown,
  X,
  Send,
  Sparkles,
} from 'lucide-react';
import { playHeartSound } from '../../utils/audio';
import { CreateReelModal } from './CreateReelModal';

export const ReelsFeed: React.FC = () => {
  const {
    reels,
    likeReel,
    addReelComment,
    sendMessage,
    setActiveTab,
    currentUser,
  } = useApp();

  const [activeReelIndex, setActiveReelIndex] = useState(0);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [showHeartBurst, setShowHeartBurst] = useState(false);

  const currentReel = reels[activeReelIndex] || reels[0];
  const currentComments = Array.isArray(currentReel?.comments) ? currentReel.comments : [];

  const handleNext = () => {
    if (activeReelIndex < reels.length - 1) {
      setActiveReelIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (activeReelIndex > 0) {
      setActiveReelIndex(prev => prev - 1);
    }
  };

  const handleDoubleTap = () => {
    if (!currentReel.hasLiked) {
      likeReel(currentReel.id);
    }
    playHeartSound();
    setShowHeartBurst(true);
    setTimeout(() => setShowHeartBurst(false), 900);
  };

  const handleShareToChat = () => {
    sendMessage({
      text: `Sent a Reel: "${currentReel.caption.slice(0, 60)}..." 🎬 Look at this memory!`,
      mediaType: 'image',
      mediaUrl: currentReel.thumbnailUrl,
    });
    setActiveTab('chat');
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addReelComment(currentReel.id, commentText);
    setCommentText('');
  };

  if (!currentReel) {
    return (
      <div className="text-center py-16 text-slate-500">
        <p>No reels posted yet. Share the first one!</p>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="mt-4 px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-semibold"
        >
          Create Reel
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto py-2">
      {/* Top Bar for Reels */}
      <div className="flex items-center justify-between px-2 mb-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
            <span>Bestie Reels</span>
            <span className="text-xs font-normal text-slate-400">
              ({activeReelIndex + 1} of {reels.length})
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Short spontaneous clips and fun moments
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Reel</span>
        </button>
      </div>

      {/* Main Vertical Reel Viewport */}
      <div className="relative aspect-9/16 max-h-[750px] w-full rounded-3xl overflow-hidden bg-slate-950 shadow-2xl border border-slate-800">
        {/* Reel Media / Thumbnail */}
        <div
          className="w-full h-full relative cursor-pointer select-none"
          onDoubleClick={handleDoubleTap}
        >
          <img
            src={currentReel.thumbnailUrl}
            alt={currentReel.caption}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover scale-102 transition-transform duration-700 ease-out"
          />

          {/* Dark Gradient Overlay for legible typography */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80 pointer-events-none" />

          {/* Double tap heart burst */}
          {showHeartBurst && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-ping">
              <Heart className="w-24 h-24 fill-rose-500 text-rose-500 drop-shadow-2xl" />
            </div>
          )}

          {/* Up/Down Navigation Arrows */}
          <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-black/40 backdrop-blur-md rounded-full p-1 text-white z-10">
            <button
              onClick={e => {
                e.stopPropagation();
                handlePrev();
              }}
              disabled={activeReelIndex === 0}
              className="p-1.5 hover:bg-white/20 disabled:opacity-30 rounded-full transition-opacity"
              title="Previous reel"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <button
              onClick={e => {
                e.stopPropagation();
                handleNext();
              }}
              disabled={activeReelIndex === reels.length - 1}
              className="p-1.5 hover:bg-white/20 disabled:opacity-30 rounded-full transition-opacity"
              title="Next reel"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Right Action Bar (Heart, Comments, Share, Music Disc) */}
          <div className="absolute right-3 bottom-20 z-20 flex flex-col items-center gap-4">
            {/* Heart / Like */}
            <button
              onClick={e => {
                e.stopPropagation();
                likeReel(currentReel.id);
              }}
              className="flex flex-col items-center gap-1 group"
            >
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md transition-transform active:scale-125 ${
                  currentReel.hasLiked
                    ? 'bg-rose-600 text-white'
                    : 'bg-black/40 text-white hover:bg-black/60'
                }`}
              >
                <Heart
                  className={`w-5 h-5 ${
                    currentReel.hasLiked ? 'fill-white' : ''
                  }`}
                />
              </div>
              <span className="text-[11px] font-mono-numbers text-white font-semibold drop-shadow">
                {currentReel.likes}
              </span>
            </button>

            {/* Comments */}
            <button
              onClick={e => {
                e.stopPropagation();
                setIsCommentsOpen(true);
              }}
              className="flex flex-col items-center gap-1 group"
            >
              <div className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-black/60 flex items-center justify-center transition-transform active:scale-95">
                <MessageCircle className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-mono-numbers text-white font-semibold drop-shadow">
                {currentComments.length}
              </span>
            </button>

            {/* Share to Chat */}
            <button
              onClick={e => {
                e.stopPropagation();
                handleShareToChat();
              }}
              className="flex flex-col items-center gap-1 group"
              title="Share to Bestie Chat"
            >
              <div className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-black/60 flex items-center justify-center transition-transform active:scale-95">
                <Share2 className="w-5 h-5" />
              </div>
              <span className="text-[10px] text-white font-medium drop-shadow">Share</span>
            </button>

            {/* Rotating Vinyl Disc */}
            <div className="w-10 h-10 rounded-full border-2 border-white/40 bg-slate-900 overflow-hidden flex items-center justify-center animate-spin duration-3000 shadow">
              <img
                src={currentReel.thumbnailUrl}
                alt="music cover"
                referrerPolicy="no-referrer"
                className="w-5 h-5 rounded-full object-cover"
              />
            </div>
          </div>

          {/* Bottom Left Info / Creator / Caption / Music */}
          <div className="absolute left-4 right-16 bottom-4 z-20 text-white space-y-2 pointer-events-auto">
            {/* Author */}
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white drop-shadow">
                {currentReel.authorId === 'alex' ? 'Alex' : 'Maya'}
              </span>
              <span className="text-[10px] bg-rose-500/80 backdrop-blur-sm px-2 py-0.5 rounded-full font-semibold">
                Duo Reel
              </span>
              <span className="text-xs text-white/70">· {currentReel.createdAt}</span>
            </div>

            {/* Caption */}
            <p className="text-xs sm:text-sm text-white/95 line-clamp-3 leading-snug drop-shadow font-normal">
              {currentReel.caption}
            </p>

            {/* Audio Track marquee */}
            <div className="flex items-center gap-2 text-xs text-rose-200">
              <Music className="w-3.5 h-3.5 shrink-0" />
              <p className="truncate font-medium text-[11px]">
                {currentReel.musicTitle} · {currentReel.artist}
              </p>
            </div>
          </div>
        </div>

        {/* Sliding Comments Sheet */}
        {isCommentsOpen && (
          <div className="absolute inset-0 z-30 bg-black/60 backdrop-blur-sm flex flex-col justify-end animate-fade-in">
            <div className="bg-white dark:bg-slate-900 rounded-t-3xl p-4 max-h-[70%] flex flex-col shadow-2xl border-t border-slate-200 dark:border-slate-800">
              {/* Sheet header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="w-8 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto absolute top-2 left-1/2 -translate-x-1/2" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white font-display pt-1">
                  Comments ({currentComments.length})
                </h4>
                <button
                  onClick={() => setIsCommentsOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Comments list */}
              <div className="flex-1 overflow-y-auto py-3 space-y-3">
                {currentComments.length === 0 ? (
                  <p className="text-xs text-center text-slate-400 py-6">
                    No comments yet. Leave a loving note for your bestie!
                  </p>
                ) : (
                  currentComments.map(comment => (
                    <div key={comment.id} className="flex items-start gap-2.5 text-xs">
                      <div className="w-7 h-7 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center font-bold shrink-0">
                        {comment.authorName[0]}
                      </div>
                      <div className="flex-1 bg-slate-50 dark:bg-slate-800/60 rounded-xl p-2.5">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {comment.authorName}
                          </span>
                          <span className="text-[10px] text-slate-400">{comment.timestamp}</span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300">{comment.text}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add comment form */}
              <form onSubmit={handleAddComment} className="pt-2 flex items-center gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  placeholder={`Comment as ${currentUser.name.split(' ')[0]}...`}
                  className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="w-8 h-8 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white flex items-center justify-center transition-colors shadow"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {isCreateOpen && <CreateReelModal onClose={() => setIsCreateOpen(false)} />}
    </div>
  );
};
