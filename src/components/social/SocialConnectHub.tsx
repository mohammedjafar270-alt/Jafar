import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SocialPlatform } from '../../types';
import {
  Bell,
  BellOff,
  BellRing,
  Check,
  CheckCheck,
  Copy,
  ExternalLink,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  Link2,
} from 'lucide-react';

interface MetaOAuthStatus {
  facebookConfigured: boolean;
  instagramConfigured: boolean;
  callbackUrl: string;
}

const InstagramGlyph: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const FacebookGlyph: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M13.5 21v-7.8h2.6l.4-3h-3V8.3c0-.9.3-1.5 1.6-1.5h1.5V4.1c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 4v2.2H8v3h2.5V21h3z" />
  </svg>
);

export const SocialConnectHub: React.FC = () => {
  const {
    currentUser,
    currentUserId,
    firebaseUser,
    socialConnections,
    broadcastNotifications,
    unreadBroadcastCount,
    connectSocialAccount,
    toggleConnectionNotifications,
    disconnectSocialAccount,
    sendBroadcastNotification,
    markBroadcastRead,
    markAllBroadcastsRead,
  } = useApp();

  const [oauthStatus, setOauthStatus] = useState<MetaOAuthStatus | null>(null);
  const [oauthNotice, setOauthNotice] = useState<string | null>(null);
  const [linkingPlatform, setLinkingPlatform] = useState<SocialPlatform | null>(null);
  const [linkDisplayName, setLinkDisplayName] = useState(currentUser.name);
  const [linkHandle, setLinkHandle] = useState('');
  const [linkProfileUrl, setLinkProfileUrl] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Broadcast form state
  const [targetAudience, setTargetAudience] = useState<'all' | SocialPlatform>('all');
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [sentFeedback, setSentFeedback] = useState<string | null>(null);

  // Browser notification permission state
  const [browserPerm, setBrowserPerm] = useState<NotificationPermission>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'default'
  );

  useEffect(() => {
    setLinkDisplayName(currentUser.name);
  }, [currentUser.name]);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/meta/status')
      .then(res => (res.ok ? res.json() : null))
      .then((data: MetaOAuthStatus | null) => {
        if (active && data) {
          setOauthStatus(data);
        }
      })
      .catch(() => {
        // ignore if server status unavailable
      });

    return () => {
      active = false;
    };
  }, []);

  // Cross-origin OAuth popup postMessage listener
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }

      if (event.data?.type === 'OAUTH_META_SUCCESS') {
        const platform = event.data.platform === 'instagram' ? 'instagram' : 'facebook';
        const profile = event.data.profile as {
          id?: string;
          name?: string;
          handle?: string;
          avatarUrl?: string;
          profileUrl?: string;
        };
        connectSocialAccount({
          platform,
          displayName: profile?.name || currentUser.name,
          handle: profile?.handle || currentUser.name,
          avatarUrl: profile?.avatarUrl,
          profileUrl: profile?.profileUrl,
          authSource: 'oauth',
          notificationsEnabled: true,
          userId: profile?.id ? `${platform}_${profile.id}` : undefined,
        });
        setOauthNotice(
          `${platform === 'instagram' ? 'Instagram' : 'Facebook'} connected via Meta OAuth!`
        );
        setLinkingPlatform(null);
      } else if (event.data?.type === 'OAUTH_META_ERROR') {
        setOauthNotice(event.data.error || 'Could not complete Meta OAuth.');
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [connectSocialAccount, currentUser.name]);

  const handleOAuthConnect = async (platform: SocialPlatform) => {
    setOauthNotice(null);
    try {
      const response = await fetch(
        `/api/auth/meta/url?platform=${platform}&personaId=${encodeURIComponent(currentUserId)}`
      );
      const data = (await response.json()) as {
        configured?: boolean;
        url?: string;
        error?: string;
      };

      if (response.ok && data.configured && data.url) {
        const authWindow = window.open(data.url, 'meta_oauth', 'width=600,height=700');
        if (!authWindow) {
          setOauthNotice('Popup was blocked by the browser. Please allow popups and try again.');
        }
        return;
      }

      // Meta App credentials are not configured yet: open guided link + setup drawer
      setLinkingPlatform(platform);
      setOauthNotice(
        data.error ||
          'Add Meta App credentials in Secrets for OAuth popups, or link your profile below to receive broadcasts.'
      );
    } catch {
      setLinkingPlatform(platform);
      setOauthNotice('Link your profile below to connect and receive all-user notifications.');
    }
  };

  const handleProfileLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkingPlatform || !linkHandle.trim() || !linkDisplayName.trim()) return;

    const cleanHandle = linkHandle.trim().replace(/^@/, '');
    const defaultUrl =
      linkingPlatform === 'instagram'
        ? `https://instagram.com/${cleanHandle}`
        : `https://facebook.com/${encodeURIComponent(cleanHandle)}`;

    connectSocialAccount({
      platform: linkingPlatform,
      displayName: linkDisplayName.trim(),
      handle: linkHandle.trim(),
      profileUrl: linkProfileUrl.trim() || defaultUrl,
      authSource: 'profile_link',
      notificationsEnabled: true,
    });

    setLinkHandle('');
    setLinkProfileUrl('');
    setLinkingPlatform(null);
    setOauthNotice(null);
  };

  const handleRequestBrowserNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setOauthNotice('This browser does not support native push notifications.');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setBrowserPerm(perm);
    } catch {
      // ignore
    }
  };

  const handleCopyCallbackUrl = async () => {
    const callbackUrl = oauthStatus?.callbackUrl || `${window.location.origin}/auth/meta/callback`;
    try {
      await navigator.clipboard.writeText(callbackUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const instagramConnections = socialConnections.filter(c => c.platform === 'instagram');
  const facebookConnections = socialConnections.filter(c => c.platform === 'facebook');
  const optedInTotal = socialConnections.filter(c => c.notificationsEnabled).length;
  const targetRecipientCount = socialConnections.filter(
    c => c.notificationsEnabled && (targetAudience === 'all' || c.platform === targetAudience)
  ).length;

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) return;

    const sent = sendBroadcastNotification({
      title: broadcastTitle.trim(),
      message: broadcastMessage.trim(),
      targetAudience,
    });

    setBroadcastTitle('');
    setBroadcastMessage('');
    setSentFeedback(
      `Notification sent to ${sent.recipientCount} connected ${
        targetAudience === 'all'
          ? 'users'
          : targetAudience === 'instagram'
          ? 'Instagram users'
          : 'Facebook users'
      }.`
    );
    window.setTimeout(() => setSentFeedback(null), 3500);
  };

  const activeViewerId = firebaseUser?.uid || currentUserId;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Summary Card */}
      <section className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="text-rose-600 dark:text-rose-400 font-semibold">
                Social Connect &amp; Broadcasts
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{socialConnections.length} connected accounts</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{optedInTotal} receiving alerts</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-slate-900 dark:text-white tracking-tight text-balance">
              Instagram &amp; Facebook Community Alerts
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Every user can connect their Instagram or Facebook account here and receive instant real-time notifications whenever someone broadcasts an update to all users.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleRequestBrowserNotifications}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
                browserPerm === 'granted'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90'
              }`}
            >
              <BellRing className="w-4 h-4" />
              <span>
                {browserPerm === 'granted'
                  ? 'Browser Push Alerts On'
                  : 'Enable Browser Push Alerts'}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Connect Instagram & Facebook Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Instagram Connect Card */}
        <section className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 via-rose-500 to-fuchsia-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <InstagramGlyph className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white font-display">
                  Connect Instagram
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {instagramConnections.length} user{instagramConnections.length === 1 ? '' : 's'} connected
                  {' · '}
                  {oauthStatus?.instagramConfigured ? 'Meta OAuth Ready' : 'Profile Link / OAuth Setup'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleOAuthConnect('instagram')}
              className="min-h-[44px] px-4 py-2.5 bg-gradient-to-r from-rose-600 to-fuchsia-600 hover:opacity-95 text-white rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-95 flex items-center gap-2 whitespace-nowrap"
            >
              <InstagramGlyph className="w-4 h-4" />
              <span>Connect Instagram Account</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setLinkingPlatform(prev => (prev === 'instagram' ? null : 'instagram'))
              }
              className="min-h-[44px] px-3.5 py-2.5 bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-rose-300 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Link2 className="w-3.5 h-3.5 text-rose-500" />
              <span>Link Handle</span>
            </button>
          </div>
        </section>

        {/* Facebook Connect Card */}
        <section className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <FacebookGlyph className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white font-display">
                  Connect Facebook
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {facebookConnections.length} user{facebookConnections.length === 1 ? '' : 's'} connected
                  {' · '}
                  {oauthStatus?.facebookConfigured ? 'Meta OAuth Ready' : 'Profile Link / OAuth Setup'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleOAuthConnect('facebook')}
              className="min-h-[44px] px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-95 flex items-center gap-2 whitespace-nowrap"
            >
              <FacebookGlyph className="w-4 h-4" />
              <span>Connect Facebook Account</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setLinkingPlatform(prev => (prev === 'facebook' ? null : 'facebook'))
              }
              className="min-h-[44px] px-3.5 py-2.5 bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-300 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Link2 className="w-3.5 h-3.5 text-blue-500" />
              <span>Link Profile</span>
            </button>
          </div>
        </section>
      </div>

      {/* Guided Meta OAuth Callback / Profile Linking Panel */}
      {(linkingPlatform || oauthNotice) && (
        <section className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-rose-200/80 dark:border-rose-900/60 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          {oauthNotice && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-700 dark:text-slate-200 pb-3 border-b border-slate-200/70 dark:border-slate-800">
              <span className="font-medium">{oauthNotice}</span>
              <button
                type="button"
                onClick={handleCopyCallbackUrl}
                className="text-rose-600 dark:text-rose-400 font-semibold hover:underline flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedUrl ? 'Copied Callback URL' : 'Copy OAuth Callback URL'}</span>
              </button>
            </div>
          )}

          {linkingPlatform && (
            <form onSubmit={handleProfileLinkSubmit} className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                  Link {linkingPlatform === 'instagram' ? 'Instagram' : 'Facebook'} Account to Receive All-User Notifications
                </h3>
                <button
                  type="button"
                  onClick={() => setLinkingPlatform(null)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    User Display Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={linkDisplayName}
                    onChange={e => setLinkDisplayName(e.target.value)}
                    placeholder="e.g. Maya Chen"
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {linkingPlatform === 'instagram' ? 'Instagram Handle' : 'Facebook Username / Name'}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={linkHandle}
                    onChange={e => setLinkHandle(e.target.value)}
                    placeholder={linkingPlatform === 'instagram' ? '@maya.chen' : 'Maya Chen'}
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Profile Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={linkProfileUrl}
                    onChange={e => setLinkProfileUrl(e.target.value)}
                    placeholder={
                      linkingPlatform === 'instagram'
                        ? 'https://instagram.com/maya.chen'
                        : 'https://facebook.com/maya.chen'
                    }
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Callback URL for Meta Developer Console:{' '}
                  <code className="font-mono text-slate-700 dark:text-slate-200">
                    {oauthStatus?.callbackUrl || `${window.location.origin}/auth/meta/callback`}
                  </code>
                </p>
                <button
                  type="submit"
                  className="min-h-[42px] px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-95 whitespace-nowrap"
                >
                  Save Connection &amp; Opt In
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* Broadcast Composer + Connected Users & Inbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 5 Columns: Send Notification to All Users + Connected Users List */}
        <div className="lg:col-span-5 space-y-6">
          {/* Send Notification to All Users Composer */}
          <section className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-rose-500" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white font-display">
                  Send Notification to All Users
                </h2>
              </div>
              <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
                {targetRecipientCount} recipient{targetRecipientCount === 1 ? '' : 's'}
              </span>
            </div>

            <form onSubmit={handleSendBroadcast} className="space-y-3.5">
              {/* Target Audience Selector */}
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100/90 dark:bg-slate-800/90 rounded-2xl">
                {[
                  { id: 'all', label: 'All Users' },
                  { id: 'instagram', label: 'Instagram' },
                  { id: 'facebook', label: 'Facebook' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTargetAudience(opt.id as 'all' | SocialPlatform)}
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                      targetAudience === opt.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Notification Title
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={broadcastTitle}
                  onChange={e => setBroadcastTitle(e.target.value)}
                  placeholder="e.g. Weekend Hangout Alert!"
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Message for Everyone
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={450}
                  value={broadcastMessage}
                  onChange={e => setBroadcastMessage(e.target.value)}
                  placeholder="Write an announcement or meetup alert to send to all connected users..."
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              {sentFeedback && (
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {sentFeedback}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[44px] px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-95 flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Bell className="w-4 h-4" />
                <span>Send Notification to All Connected Users</span>
              </button>
            </form>
          </section>

          {/* Connected Users Directory */}
          <section className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-rose-500" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white font-display">
                  Connected Accounts
                </h2>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {socialConnections.length} total
              </span>
            </div>

            {socialConnections.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  No Instagram or Facebook accounts connected yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Use the Connect Instagram or Connect Facebook buttons above to opt in to all-user notifications.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {socialConnections.map(conn => (
                  <div
                    key={conn.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white shrink-0 ${
                          conn.platform === 'instagram'
                            ? 'bg-gradient-to-br from-amber-500 via-rose-500 to-fuchsia-600'
                            : 'bg-blue-600'
                        }`}
                      >
                        {conn.platform === 'instagram' ? (
                          <InstagramGlyph className="w-5 h-5" />
                        ) : (
                          <FacebookGlyph className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {conn.displayName}
                          </p>
                          {conn.authSource === 'oauth' && (
                            <ShieldCheck
                              className="w-3.5 h-3.5 text-emerald-500 shrink-0"
                              aria-label="Verified via Meta OAuth"
                            />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {conn.handle} · {conn.platform === 'instagram' ? 'Instagram' : 'Facebook'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {conn.profileUrl && (
                        <a
                          href={conn.profileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${conn.handle} profile`}
                          className="min-w-[36px] min-h-[36px] rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleConnectionNotifications(conn.id)}
                        title={
                          conn.notificationsEnabled
                            ? 'Receiving notifications (click to mute)'
                            : 'Notifications muted (click to enable)'
                        }
                        className={`min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center transition-colors ${
                          conn.notificationsEnabled
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                        }`}
                      >
                        {conn.notificationsEnabled ? (
                          <Bell className="w-3.5 h-3.5" />
                        ) : (
                          <BellOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => disconnectSocialAccount(conn.id)}
                        aria-label={`Disconnect ${conn.handle}`}
                        className="min-w-[36px] min-h-[36px] rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right 7 Columns: Live Notifications Feed for All Users */}
        <section className="lg:col-span-7 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/70 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-rose-500" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white font-display">
                  All-User Notification Feed
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {unreadBroadcastCount} unread · {broadcastNotifications.length} total broadcasts
              </p>
            </div>

            {unreadBroadcastCount > 0 && (
              <button
                type="button"
                onClick={markAllBroadcastsRead}
                className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1.5 whitespace-nowrap"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Mark All Read</span>
              </button>
            )}
          </div>

          {broadcastNotifications.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                No notifications sent yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                Send your first broadcast notification using the composer on the left. Every connected Instagram and Facebook user will see it immediately.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {broadcastNotifications.map(item => {
                const isUnread = !item.readBy.includes(activeViewerId);
                const audienceText =
                  item.targetAudience === 'all'
                    ? 'All Connected Users'
                    : item.targetAudience === 'instagram'
                    ? 'Instagram Users'
                    : 'Facebook Users';
                const timeLabel = new Date(item.createdAt).toLocaleString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <article
                    key={item.id}
                    className={`py-4 first:pt-1 last:pb-1 transition-colors ${
                      isUnread ? 'bg-rose-50/40 dark:bg-rose-950/20 -mx-3 px-3 rounded-2xl' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-rose-600 dark:text-rose-400">
                            {audienceText}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>From {item.senderName}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {item.recipientCount} notified
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{timeLabel}</span>
                        </div>

                        <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {item.message}
                        </p>
                      </div>

                      {isUnread ? (
                        <button
                          type="button"
                          onClick={() => markBroadcastRead(item.id)}
                          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold whitespace-nowrap shrink-0"
                        >
                          Mark Read
                        </button>
                      ) : (
                        <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1 shrink-0">
                          <Check className="w-3.5 h-3.5" />
                          <span>Read</span>
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
