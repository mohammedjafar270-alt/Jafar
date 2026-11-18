import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Lock,
  Send,
  Mic,
  Square,
  Image as ImageIcon,
  Clock,
  Sparkles,
  Phone,
  Video,
  Play,
  Pause,
  MapPin,
  CheckCheck,
  Smile,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import { playHeartSound, playMessageSentSound } from '../../utils/audio';

const QUICK_REACTS = ['❤️', '😂', '🔥', '🥹', '🫂'];

export const EncryptedChat: React.FC = () => {
  const {
    messages,
    sendMessage,
    addMessageReaction,
    currentUser,
    otherUser,
    disappearingSetting,
    setDisappearingSetting,
    startCall,
    duo,
    submitPromptAnswer,
  } = useApp();

  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [activeVoicePlaying, setActiveVoicePlaying] = useState<string | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [showDisappearingMenu, setShowDisappearingMenu] = useState(false);
  const [promptAnswerInput, setPromptAnswerInput] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // Voice recording timer
  useEffect(() => {
    let interval: number | null = null;
    if (isRecording) {
      interval = window.setInterval(() => {
        setRecordingSeconds(s => s + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedPhoto) return;

    if (selectedPhoto) {
      sendMessage({
        text: inputText.trim() || undefined,
        mediaType: 'image',
        mediaUrl: selectedPhoto,
      });
      setSelectedPhoto(null);
    } else {
      sendMessage({
        text: inputText.trim(),
      });
    }
    setInputText('');
  };

  const handleStartVoiceRecord = () => {
    setIsRecording(true);
  };

  const handleStopAndSendVoice = () => {
    setIsRecording(false);
    const duration = Math.max(3, recordingSeconds);
    sendMessage({
      mediaType: 'voice',
      voiceDurationSeconds: duration,
    });
  };

  const handleCancelVoiceRecord = () => {
    setIsRecording(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setSelectedPhoto(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleVoicePlayback = (id: string) => {
    if (activeVoicePlaying === id) {
      setActiveVoicePlaying(null);
    } else {
      setActiveVoicePlaying(id);
      setTimeout(() => {
        setActiveVoicePlaying(null);
      }, 4000);
    }
  };

  const handleAnswerDailyPrompt = () => {
    if (!promptAnswerInput.trim()) return;
    submitPromptAnswer(promptAnswerInput.trim());
    sendMessage({
      text: `Answered our daily prompt: "${promptAnswerInput.trim()}" ✨`,
    });
    setPromptAnswerInput('');
  };

  return (
    <div className="max-w-3xl mx-auto h-[calc(100vh-8rem)] flex flex-col bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl overflow-hidden shadow-sm">
      {/* Top Chat Header */}
      <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={otherUser.avatar}
              alt={otherUser.name}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border-2 border-rose-400"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                {otherUser.name}
              </h3>
              <span className="text-[10px] text-rose-600 dark:text-rose-400 font-semibold bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded-full">
                {otherUser.nickname}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[200px] sm:max-w-xs">
              {otherUser.statusText}
            </p>
          </div>
        </div>

        {/* Right call actions & disappearing settings */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Disappearing Messages Pill */}
          <div className="relative">
            <button
              onClick={() => setShowDisappearingMenu(!showDisappearingMenu)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1"
            >
              <Clock className="w-3.5 h-3.5 text-rose-500" />
              <span className="hidden sm:inline">Timer:</span>
              <span className="font-semibold">{disappearingSetting}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {showDisappearingMenu && (
              <div className="absolute right-0 top-full mt-1.5 w-44 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-1.5 z-30">
                <p className="text-[10px] font-semibold text-slate-400 px-2 py-1">Disappearing Messages</p>
                {[
                  { id: 'off', label: 'Off (Saved)' },
                  { id: '24h', label: '24 Hours' },
                  { id: '1h', label: '1 Hour' },
                  { id: 'once', label: 'View Once' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setDisappearingSetting(opt.id as any);
                      setShowDisappearingMenu(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 text-xs rounded-lg transition-colors ${
                      disappearingSetting === opt.id
                        ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 font-bold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Voice Call */}
          <button
            onClick={() => startCall('voice')}
            title="Start voice call"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Phone className="w-4 h-4" />
          </button>

          {/* Quick Video Call */}
          <button
            onClick={() => startCall('video')}
            title="Start video call"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Video className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Encryption Banner */}
      <div className="bg-rose-50/60 dark:bg-rose-950/30 border-b border-rose-100 dark:border-slate-800 px-4 py-2 flex items-center justify-center gap-2 text-[11px] text-slate-600 dark:text-slate-400 text-center">
        <Lock className="w-3.5 h-3.5 text-rose-500 shrink-0" />
        <span>End-to-End Encrypted Duo Channel</span>
        <span className="text-slate-300 dark:text-slate-600">·</span>
        <span className="text-rose-600 dark:text-rose-400 font-medium">Verified AES-256</span>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/40 dark:bg-slate-950/40">
        {/* Daily Prompt Interactive Card */}
        <div className="bg-gradient-to-r from-rose-50 to-amber-50 dark:from-slate-800 dark:to-slate-800/80 border border-rose-200 dark:border-slate-700 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Today&apos;s Bestie Question
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white mb-3">
            &ldquo;{duo.todayPrompt}&rdquo;
          </p>

          <div className="space-y-2 text-xs">
            {duo.alexAnswer && (
              <div className="bg-white/80 dark:bg-slate-900/80 rounded-xl p-2.5 border border-slate-100 dark:border-slate-800">
                <span className="font-bold text-rose-600 dark:text-rose-400">Alex: </span>
                <span className="text-slate-700 dark:text-slate-300">{duo.alexAnswer}</span>
              </div>
            )}
            {duo.mayaAnswer && (
              <div className="bg-white/80 dark:bg-slate-900/80 rounded-xl p-2.5 border border-slate-100 dark:border-slate-800">
                <span className="font-bold text-purple-600 dark:text-purple-400">Maya: </span>
                <span className="text-slate-700 dark:text-slate-300">{duo.mayaAnswer}</span>
              </div>
            )}

            {/* If current user hasn't answered */}
            {((currentUser.id === 'alex' && !duo.alexAnswer) ||
              (currentUser.id === 'maya' && !duo.mayaAnswer)) && (
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={promptAnswerInput}
                  onChange={e => setPromptAnswerInput(e.target.value)}
                  placeholder="Answer to complete today's prompt..."
                  className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
                <button
                  onClick={handleAnswerDailyPrompt}
                  className="px-3 py-1.5 bg-rose-600 text-white rounded-xl text-xs font-semibold hover:bg-rose-700 shadow-sm"
                >
                  Share
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Messages List */}
        {messages.map(msg => {
          const isMe = msg.senderId === currentUser.id;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group`}
            >
              <div
                className={`relative max-w-[82%] sm:max-w-md rounded-2xl p-3 shadow-xs transition-all ${
                  isMe
                    ? 'bg-rose-600 text-white rounded-tr-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-tl-xs'
                }`}
              >
                {/* Image Attachment */}
                {msg.mediaType === 'image' && msg.mediaUrl && (
                  <div className="rounded-xl overflow-hidden mb-2 max-h-60 border border-black/10">
                    <img
                      src={msg.mediaUrl}
                      alt="Shared media"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {/* Voice Note Attachment */}
                {msg.mediaType === 'voice' && (
                  <div className="flex items-center gap-3 py-1 min-w-[200px]">
                    <button
                      onClick={() => toggleVoicePlayback(msg.id)}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform active:scale-95 ${
                        isMe
                          ? 'bg-white/20 text-white hover:bg-white/30'
                          : 'bg-rose-100 dark:bg-rose-950 text-rose-600'
                      }`}
                    >
                      {activeVoicePlaying === msg.id ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      )}
                    </button>

                    {/* Audio Waveform Bars */}
                    <div className="flex-1 flex items-center gap-0.5 h-6">
                      {[30, 60, 90, 45, 75, 100, 50, 80, 40, 65, 85, 35].map((h, i) => (
                        <div
                          key={i}
                          className={`flex-1 rounded-full ${
                            isMe ? 'bg-white/70' : 'bg-rose-400/80'
                          } ${activeVoicePlaying === msg.id ? 'animate-pulse' : ''}`}
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>

                    <span
                      className={`text-[10px] font-mono-numbers font-medium ${
                        isMe ? 'text-white/80' : 'text-slate-500'
                      }`}
                    >
                      0:{msg.voiceDurationSeconds?.toString().padStart(2, '0') || '14'}
                    </span>
                  </div>
                )}

                {/* Location Attachment */}
                {msg.mediaType === 'location' && msg.locationData && (
                  <div
                    className={`rounded-xl p-2.5 mb-1.5 flex items-start gap-2.5 ${
                      isMe ? 'bg-white/10' : 'bg-rose-50 dark:bg-slate-700/60'
                    }`}
                  >
                    <MapPin className={`w-5 h-5 mt-0.5 shrink-0 ${isMe ? 'text-white' : 'text-rose-500'}`} />
                    <div className="text-xs">
                      <p className="font-bold">{msg.locationData.name}</p>
                      <p className={`text-[11px] ${isMe ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>
                        {msg.locationData.distance}
                      </p>
                    </div>
                  </div>
                )}

                {/* Text Body */}
                {msg.text && (
                  <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap select-text">
                    {msg.text}
                  </p>
                )}

                {/* Metadata row: timestamp, read receipt, timer */}
                <div
                  className={`flex items-center justify-end gap-1.5 mt-1.5 text-[10px] ${
                    isMe ? 'text-white/70' : 'text-slate-400'
                  }`}
                >
                  {msg.disappearing !== 'off' && (
                    <Clock className="w-3 h-3 text-rose-300" />
                  )}
                  <span>{msg.timestamp}</span>
                  {isMe && <CheckCheck className="w-3.5 h-3.5 text-white/90" />}
                </div>

                {/* Attached Reactions */}
                {Array.isArray(msg.reactions) && msg.reactions.length > 0 && (
                  <div className="absolute -bottom-2.5 right-2 flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-2 py-0.5 shadow-sm">
                    {msg.reactions.map((r, i) => (
                      <span key={i} className="text-xs">
                        {r.emoji}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Hover Quick Emoji React Bar */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 mt-1 px-1">
                {QUICK_REACTS.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => addMessageReaction(msg.id, emoji)}
                    className="hover:scale-125 transition-transform text-xs p-1"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Photo preview tray before sending */}
      {selectedPhoto && (
        <div className="px-4 py-2 bg-slate-100 dark:bg-slate-800 flex items-center justify-between border-t border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <img
              src={selectedPhoto}
              alt="Preview"
              className="w-12 h-12 rounded-lg object-cover border"
            />
            <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
              Photo attached
            </span>
          </div>
          <button
            onClick={() => setSelectedPhoto(null)}
            className="text-xs text-rose-600 hover:underline font-semibold"
          >
            Remove
          </button>
        </div>
      )}

      {/* Input bar */}
      <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
        {isRecording ? (
          /* Live Voice Recording Bar */
          <div className="flex items-center justify-between bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-2.5 px-4 animate-pulse">
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-rose-600 animate-ping" />
              <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
                Recording Voice Note...
              </span>
              <span className="text-xs font-mono-numbers text-slate-600 dark:text-slate-300">
                0:{recordingSeconds.toString().padStart(2, '0')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCancelVoiceRecord}
                className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-medium px-2 py-1"
              >
                Cancel
              </button>
              <button
                onClick={handleStopAndSendVoice}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </div>
          </div>
        ) : (
          /* Standard Message Input Form */
          <form onSubmit={handleSendText} className="flex items-center gap-2">
            {/* Attachment Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach photo"
              className="p-2 text-slate-500 hover:text-rose-600 dark:text-slate-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ImageIcon className="w-5 h-5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />

            {/* Input field */}
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder={`Message ${otherUser.name.split(' ')[0]} securely...`}
              className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />

            {/* Mic / Send Button */}
            {inputText.trim() || selectedPhoto ? (
              <button
                type="submit"
                className="w-10 h-10 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-md transition-transform active:scale-95"
              >
                <Send className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStartVoiceRecord}
                title="Hold or click to record voice note"
                className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors"
              >
                <Mic className="w-4 h-4" />
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
