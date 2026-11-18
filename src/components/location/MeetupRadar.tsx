import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Navigation,
  MapPin,
  Battery,
  BatteryCharging,
  Compass,
  Coffee,
  Sparkles,
  Send,
  CheckCircle,
  Clock,
  Radio,
  Eye,
  Check,
} from 'lucide-react';
import { HangoutSpot } from '../../types';

export const MeetupRadar: React.FC = () => {
  const {
    currentUser,
    otherUser,
    hangoutSpots,
    selectedSpot,
    setSelectedSpot,
    sendMeetupInvite,
    setRadarPresence,
    switchPersona,
  } = useApp();

  const [simulatedDistance] = useState('0.8 miles');
  const [walkingTime] = useState('11 min walk');
  const [checkInDone, setCheckInDone] = useState(false);
  const [nowTimestamp, setNowTimestamp] = useState(Date.now());

  // Update current user's radar presence while viewing this tab
  useEffect(() => {
    // Mark as viewing map on mount
    setRadarPresence(true);

    // Heartbeat every 25 seconds
    const heartbeatInterval = window.setInterval(() => {
      setRadarPresence(true);
      setNowTimestamp(Date.now());
    }, 25000);

    // Clock ticker every 10s for smooth relative time displays
    const clockInterval = window.setInterval(() => {
      setNowTimestamp(Date.now());
    }, 10000);

    // Document visibility change listener
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setRadarPresence(false);
      } else {
        setRadarPresence(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      // Mark as not viewing map on unmount
      setRadarPresence(false);
      clearInterval(heartbeatInterval);
      clearInterval(clockInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [setRadarPresence]);

  const handleCheckIn = () => {
    setCheckInDone(true);
    setTimeout(() => setCheckInDone(false), 4000);
  };

  // Helper to determine if otherUser is actively looking at the radar map right now
  const isOtherAvailableNow =
    Boolean(otherUser.isViewingRadar) &&
    Boolean(otherUser.radarLastSeen && nowTimestamp - otherUser.radarLastSeen < 90000);

  // Formatter for relative last seen
  const formatLastSeen = (timestamp?: number, fallback = '3 min ago') => {
    if (!timestamp) return fallback;
    const diff = Math.max(0, nowTimestamp - timestamp);
    const seconds = Math.floor(diff / 1000);
    if (seconds < 45) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  const toggleMyAvailability = () => {
    const nextAvailability = !currentUser.isAvailableForMeetup;
    setRadarPresence(true, nextAvailability);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Banner with Proximity */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <Navigation className="w-5 h-5 text-rose-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white font-display">
              Bestie Meetup Radar
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time proximity, live map presence & smart halfway meetup spots
          </p>
        </div>

        {/* Proximity Pill */}
        <div className="flex items-center gap-4 bg-rose-50/60 dark:bg-rose-950/40 border border-rose-200/60 dark:border-rose-900/60 rounded-2xl px-4 py-2.5">
          <div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">
              Proximity
            </p>
            <p className="text-sm font-bold text-rose-600 dark:text-rose-400 font-mono-numbers">
              {simulatedDistance}
            </p>
          </div>
          <div className="h-7 w-[1px] bg-rose-200 dark:bg-rose-800" />
          <div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">
              Walking Time
            </p>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 font-mono-numbers">
              {walkingTime}
            </p>
          </div>
        </div>
      </div>

      {/* Prominent Live Radar Presence Status Strip */}
      <div
        className={`border rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all shadow-sm backdrop-blur-xl ${
          isOtherAvailableNow
            ? 'bg-emerald-50/85 dark:bg-emerald-950/45 border-emerald-200 dark:border-emerald-800/60'
            : 'bg-white/85 dark:bg-slate-900/85 border-white/70 dark:border-slate-800/80'
        }`}
      >
        <div className="flex items-center gap-3.5">
          {/* Avatar with dynamic presence ring */}
          <div className="relative shrink-0">
            {isOtherAvailableNow && (
              <span className="absolute -inset-1 rounded-full bg-emerald-400/40 animate-ping pointer-events-none" />
            )}
            <img
              src={otherUser.avatar}
              alt={otherUser.name}
              referrerPolicy="no-referrer"
              className={`w-12 h-12 rounded-full object-cover relative z-10 border-2 ${
                isOtherAvailableNow
                  ? 'border-emerald-500 ring-2 ring-emerald-300 dark:ring-emerald-800'
                  : 'border-slate-300 dark:border-slate-700'
              }`}
            />
            {isOtherAvailableNow ? (
              <span
                title="Available Now"
                className="absolute bottom-0 right-0 z-20 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full"
              />
            ) : (
              <span
                title="Last Seen"
                className="absolute bottom-0 right-0 z-20 w-3.5 h-3.5 bg-slate-400 border-2 border-white dark:border-slate-900 rounded-full"
              />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {otherUser.name}
              </span>
              <span className="text-[10px] text-slate-400">· {otherUser.nickname}</span>
            </div>

            {/* Presence status description */}
            <div className="flex items-center gap-2 mt-0.5">
              {isOtherAvailableNow ? (
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Available Now · Actively checking the map</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    Last seen on map: {formatLastSeen(otherUser.radarLastSeen, otherUser.lastActive)}
                  </span>
                </div>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Current spot: {otherUser.locationName}
            </p>
          </div>
        </div>

        {/* Presence controls / Quick actions */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          {/* Availability Toggle for You */}
          <button
            onClick={toggleMyAvailability}
            title="Toggle your availability for meetups"
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all ${
              currentUser.isAvailableForMeetup !== false
                ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-50'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                currentUser.isAvailableForMeetup !== false
                  ? 'bg-emerald-500 animate-pulse'
                  : 'bg-slate-400'
              }`}
            />
            <span>
              You: {currentUser.isAvailableForMeetup !== false ? 'Available Now' : 'Busy / Later'}
            </span>
          </button>

          {/* Switch Persona Quick Test */}
          <button
            onClick={switchPersona}
            title="Switch to Bestu to test presence from both sides"
            className="px-2.5 py-1.5 rounded-xl text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
          >
            Switch to {otherUser.name.split(' ')[0]}
          </button>
        </div>
      </div>

      {/* Grid: Visual Radar Canvas & Bestie Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Live Radar / Map Visualizer (2 cols) */}
        <div className="lg:col-span-2 bg-slate-950 rounded-3xl p-6 relative overflow-hidden shadow-xl min-h-[380px] flex flex-col justify-between border border-slate-800 text-white">
          {/* Subtle Radar concentric circles */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
            <div className="w-[120px] h-[120px] rounded-full border border-rose-500 animate-ping" />
            <div className="absolute w-[220px] h-[220px] rounded-full border border-slate-600" />
            <div className="absolute w-[340px] h-[340px] rounded-full border border-slate-700" />
            <div className="absolute w-[460px] h-[460px] rounded-full border border-slate-800" />
            {/* Crosshairs */}
            <div className="absolute w-full h-[1px] bg-slate-800" />
            <div className="absolute h-full w-[1px] bg-slate-800" />
          </div>

          {/* Top radar info */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-xs">
              <Radio className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              <span>Live Duo Radar Active</span>
            </div>
            <button
              onClick={handleCheckIn}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                checkInDone
                  ? 'bg-emerald-500 text-white'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{checkInDone ? 'Checked In! ✅' : 'Quick Safety Check-in'}</span>
            </button>
          </div>

          {/* Radar Map Graphic with Pins */}
          <div className="relative z-10 my-8 h-48 flex items-center justify-around px-4">
            {/* Alex Pin (You) */}
            <div className="flex flex-col items-center gap-2 group cursor-pointer animate-pulse">
              <div className="relative">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-full object-cover border-3 border-rose-500 shadow-lg shadow-rose-500/40"
                />
                <span className="absolute -bottom-1 -right-1 bg-rose-600 text-[10px] px-1.5 rounded-full font-bold">
                  You
                </span>
              </div>
              <div className="text-center bg-black/60 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-white/10 space-y-0.5">
                <p className="text-xs font-bold text-white">{currentUser.name.split(' ')[0]}</p>
                <div className="flex items-center gap-1 justify-center text-[10px] text-emerald-400 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Available Now</span>
                </div>
                <p className="text-[10px] text-slate-300 flex items-center gap-1 justify-center">
                  {currentUser.isCharging ? (
                    <BatteryCharging className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Battery className="w-3 h-3 text-emerald-400" />
                  )}
                  <span>{currentUser.battery}%</span>
                </p>
              </div>
            </div>

            {/* Selected Halfway Meeting Point Spot */}
            {selectedSpot && (
              <div className="flex flex-col items-center gap-2 animate-bounce">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-400 to-rose-500 flex items-center justify-center shadow-xl border-2 border-white">
                  <Coffee className="w-6 h-6 text-white" />
                </div>
                <div className="text-center bg-rose-950/80 backdrop-blur-md px-3 py-1 rounded-xl border border-rose-500/40">
                  <p className="text-xs font-bold text-rose-300">Halfway Point</p>
                  <p className="text-[10px] text-white truncate max-w-[120px]">
                    {selectedSpot.name}
                  </p>
                </div>
              </div>
            )}

            {/* Maya Pin (Bestu) with Last Seen or Available Now */}
            <div className="flex flex-col items-center gap-2 group cursor-pointer">
              <div className="relative">
                {isOtherAvailableNow && (
                  <span className="absolute -inset-2 rounded-full bg-emerald-400/30 animate-ping pointer-events-none" />
                )}
                <img
                  src={otherUser.avatar}
                  alt={otherUser.name}
                  referrerPolicy="no-referrer"
                  className={`w-14 h-14 rounded-full object-cover border-3 relative z-10 shadow-lg ${
                    isOtherAvailableNow
                      ? 'border-emerald-400 shadow-emerald-500/50'
                      : 'border-purple-500 shadow-purple-500/40'
                  }`}
                />
                <span className="absolute -bottom-1 -right-1 z-20 bg-purple-600 text-[10px] px-1.5 rounded-full font-bold">
                  Bestu
                </span>
              </div>
              <div className="text-center bg-black/60 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-white/10 space-y-0.5">
                <p className="text-xs font-bold text-white">{otherUser.name.split(' ')[0]}</p>

                {/* Available Now or Last Seen Tag */}
                {isOtherAvailableNow ? (
                  <div className="flex items-center gap-1 justify-center text-[10px] text-emerald-400 font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    <span>Available Now</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 justify-center text-[10px] text-slate-300">
                    <Clock className="w-2.5 h-2.5 text-slate-400" />
                    <span>{formatLastSeen(otherUser.radarLastSeen, otherUser.lastActive)}</span>
                  </div>
                )}

                <p className="text-[10px] text-slate-300 flex items-center gap-1 justify-center">
                  {otherUser.isCharging ? (
                    <BatteryCharging className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Battery className="w-3 h-3 text-emerald-400" />
                  )}
                  <span>{otherUser.battery}%</span>
                </p>
              </div>
            </div>
          </div>

          {/* Bottom radar status bar */}
          <div className="relative z-10 bg-white/5 backdrop-blur-md rounded-2xl p-3 border border-white/10 flex items-center justify-between text-xs">
            <div>
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isOtherAvailableNow ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'
                  }`}
                />
                <p className="text-slate-300 font-medium">
                  {isOtherAvailableNow
                    ? `${otherUser.name.split(' ')[0]} is actively on the radar now!`
                    : `Last on map: ${formatLastSeen(otherUser.radarLastSeen, otherUser.lastActive)}`}
                </p>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">{otherUser.locationName}</p>
            </div>
            <button
              onClick={() => {
                if (selectedSpot) sendMeetupInvite(selectedSpot);
              }}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Ping to Meetup</span>
            </button>
          </div>
        </div>

        {/* Right Column: Curated Halfway Spots */}
        <div className="bg-white dark:bg-slate-900 border border-rose-100 dark:border-slate-800 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                Curated Halfway Spots
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Equidistant meeting spots calculated for the quickest meetup.
            </p>

            <div className="space-y-2.5">
              {hangoutSpots.map(spot => {
                const isSelected = selectedSpot?.id === spot.id;
                return (
                  <div
                    key={spot.id}
                    onClick={() => setSelectedSpot(spot)}
                    className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-rose-500 bg-rose-50/60 dark:bg-rose-950/40 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                          {spot.name}
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {spot.vibe}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 shrink-0">
                        ★ {spot.rating}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span>{spot.walkingMinutes} min walk</span>
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          sendMeetupInvite(spot);
                        }}
                        className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1"
                      >
                        Invite Bestu →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 text-center">
            🔒 Location & map presence data are encrypted and shared only with your bestie.
          </div>
        </div>
      </div>
    </div>
  );
};
