import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  PhoneOff,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  Minimize2,
  Maximize2,
  Sparkles,
  PhoneCall,
  UserCheck,
} from 'lucide-react';

export const CallModal: React.FC = () => {
  const {
    callSession,
    currentUser,
    otherUser,
    answerCall,
    endCall,
    toggleMute,
    toggleVideo,
    toggleSpeaker,
    toggleCallMinimize,
    startCall,
  } = useApp();

  const [webcamActive, setWebcamActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // If video is enabled, attempt user webcam or simulate gracefully
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (callSession.isActive && callSession.isVideoEnabled && !callSession.isMinimized) {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices
          .getUserMedia({ video: true, audio: false })
          .then(s => {
            stream = s;
            if (videoRef.current) {
              videoRef.current.srcObject = s;
            }
            setWebcamActive(true);
          })
          .catch(() => {
            setWebcamActive(false);
          });
      }
    } else {
      setWebcamActive(false);
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }
    };
  }, [callSession.isActive, callSession.isVideoEnabled, callSession.isMinimized]);

  if (!callSession.isActive) return null;

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const isOutgoing = callSession.callerId === currentUser.id;

  // Mini Floating Call Dock
  if (callSession.isMinimized) {
    return (
      <div className="fixed bottom-20 md:bottom-6 right-4 z-50 bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 shadow-xl rounded-2xl p-3 flex items-center gap-3 animate-fade-in">
        <div className="relative">
          <img
            src={otherUser.avatar}
            alt={otherUser.name}
            className="w-10 h-10 rounded-full object-cover border-2 border-rose-500"
          />
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full animate-ping" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1">
            <span>{otherUser.name.split(' ')[0]}</span>
            <span className="text-rose-500">· {callSession.type === 'video' ? 'Video' : 'Voice'}</span>
          </p>
          <p className="text-[11px] font-mono-numbers text-slate-500">
            {callSession.status === 'connected' ? formatDuration(callSession.durationSeconds) : 'Calling...'}
          </p>
        </div>
        <div className="flex items-center gap-1 ml-2">
          <button
            onClick={toggleCallMinimize}
            title="Maximize call"
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={endCall}
            title="End call"
            className="p-1.5 bg-rose-600 text-white hover:bg-rose-700 rounded-lg"
          >
            <PhoneOff className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Incoming Call Ringing Screen
  if (callSession.status === 'ringing' && !isOutgoing) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-slate-800 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-rose-400 via-pink-500 to-amber-400 animate-pulse" />
          <div className="relative mx-auto w-24 h-24 mb-4">
            <div className="absolute inset-0 rounded-full bg-rose-400/20 animate-ping" />
            <img
              src={otherUser.avatar}
              alt={otherUser.name}
              className="w-24 h-24 rounded-full object-cover border-4 border-rose-500 relative z-10 shadow-lg"
            />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">{otherUser.name}</h3>
          <p className="text-sm text-rose-600 dark:text-rose-400 font-medium mt-1">
            Incoming {callSession.type === 'video' ? 'Video' : 'Voice'} Call...
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Your bestie is calling you to talk throughout the day!
          </p>

          <div className="flex items-center justify-center gap-6 mt-8">
            <button
              onClick={endCall}
              className="flex flex-col items-center gap-1.5 group"
            >
              <div className="w-14 h-14 rounded-full bg-slate-200 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-rose-950/50 flex items-center justify-center text-rose-600 transition-transform active:scale-90">
                <PhoneOff className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-500 font-medium">Decline</span>
            </button>
            <button
              onClick={answerCall}
              className="flex flex-col items-center gap-1.5 group"
            >
              <div className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 transition-transform active:scale-90 animate-bounce">
                <PhoneCall className="w-6 h-6" />
              </div>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">Answer</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Active / Outgoing Ringing Screen
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-8 animate-fade-in text-white">
      {/* Top Header */}
      <div className="flex items-center justify-between max-w-2xl mx-auto w-full pt-2">
        <button
          onClick={toggleCallMinimize}
          className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors flex items-center gap-2 text-xs font-medium"
        >
          <Minimize2 className="w-4 h-4" />
          <span>Minimize</span>
        </button>

        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-300 flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            {callSession.isCoPresenceRoom ? 'Study & Hangout Voice Room' : 'Encrypted Bestie Call'}
          </span>
          <p className="text-sm font-mono-numbers text-slate-300 mt-0.5">
            {callSession.status === 'ringing'
              ? 'Calling Bestu...'
              : formatDuration(callSession.durationSeconds)}
          </p>
        </div>

        <div className="w-10" />
      </div>

      {/* Main Content Stage */}
      <div className="max-w-xl mx-auto w-full flex-1 flex flex-col items-center justify-center my-6">
        {callSession.isVideoEnabled ? (
          <div className="relative w-full aspect-4/3 max-w-md bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-white/10">
            {/* Primary friend feed */}
            <img
              src={otherUser.avatar}
              alt={otherUser.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 bg-black/40 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{otherUser.name}</span>
            </div>

            {/* Self picture-in-picture */}
            <div className="absolute bottom-4 right-4 w-28 h-36 bg-slate-800 rounded-2xl overflow-hidden shadow-lg border-2 border-white/30">
              {webcamActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              ) : (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-full h-full object-cover"
                />
              )}
              <span className="absolute bottom-1 right-2 text-[10px] bg-black/50 px-1 rounded text-white/90">
                You
              </span>
            </div>
          </div>
        ) : (
          /* Voice Call Stage with Dynamic Waveform */
          <div className="flex flex-col items-center text-center">
            <div className="relative mb-6">
              <div
                className={`absolute -inset-4 rounded-full bg-rose-500/20 blur-xl ${
                  callSession.status === 'connected' ? 'animate-pulse' : ''
                }`}
              />
              <img
                src={otherUser.avatar}
                alt={otherUser.name}
                className="w-32 h-32 sm:w-40 sm:h-40 rounded-full object-cover border-4 border-rose-400 relative z-10 shadow-2xl"
              />
              {callSession.status === 'connected' && (
                <div className="absolute -bottom-2 right-4 z-20 bg-emerald-500 text-white p-1.5 rounded-full border-2 border-slate-900 shadow">
                  <UserCheck className="w-4 h-4" />
                </div>
              )}
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold font-display text-white">{otherUser.name}</h2>
            <p className="text-sm text-rose-300 mt-1 font-medium">{otherUser.statusText}</p>

            {/* Simulated Live Audio Spectrum Waves */}
            <div className="flex items-center justify-center gap-1.5 h-12 my-6">
              {[40, 80, 55, 95, 30, 70, 100, 60, 45, 90, 65, 35, 75].map((height, idx) => (
                <div
                  key={idx}
                  className={`w-1.5 rounded-full transition-all duration-300 ${
                    callSession.isMuted
                      ? 'bg-slate-600 h-2'
                      : 'bg-rose-400/90'
                  }`}
                  style={{
                    height: callSession.isMuted
                      ? '6px'
                      : `${Math.max(12, Math.sin((idx + callSession.durationSeconds * 2) * 0.8) * height * 0.4 + height * 0.4)}px`,
                  }}
                />
              ))}
            </div>

            <p className="text-xs text-slate-400 max-w-xs">
              {callSession.isMuted
                ? 'Your microphone is muted'
                : 'Co-presence active · Audio connected'}
            </p>
          </div>
        )}
      </div>

      {/* In-Call Bottom Controls Bar */}
      <div className="max-w-md mx-auto w-full pb-4">
        <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl p-4 flex items-center justify-around shadow-2xl">
          {/* Mute */}
          <button
            onClick={toggleMute}
            title={callSession.isMuted ? 'Unmute' : 'Mute'}
            className={`w-13 h-13 rounded-full flex items-center justify-center transition-all ${
              callSession.isMuted
                ? 'bg-rose-600 text-white'
                : 'bg-white/20 text-white hover:bg-white/30'
            }`}
          >
            {callSession.isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          {/* Video Toggle */}
          <button
            onClick={toggleVideo}
            title={callSession.isVideoEnabled ? 'Turn off video' : 'Turn on video'}
            className={`w-13 h-13 rounded-full flex items-center justify-center transition-all ${
              callSession.isVideoEnabled
                ? 'bg-emerald-500 text-white'
                : 'bg-white/20 text-white hover:bg-white/30'
            }`}
          >
            {callSession.isVideoEnabled ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
          </button>

          {/* Speaker */}
          <button
            onClick={toggleSpeaker}
            title={callSession.isSpeakerOn ? 'Speakerphone on' : 'Speakerphone off'}
            className={`w-13 h-13 rounded-full flex items-center justify-center transition-all ${
              callSession.isSpeakerOn
                ? 'bg-white/30 text-white'
                : 'bg-white/10 text-slate-400'
            }`}
          >
            {callSession.isSpeakerOn ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
          </button>

          {/* End Call */}
          <button
            onClick={endCall}
            title="End Call"
            className="w-14 h-14 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-lg shadow-rose-600/40 active:scale-95 transition-transform"
          >
            <PhoneOff className="w-7 h-7" />
          </button>
        </div>
      </div>
    </div>
  );
};
