import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from 'react';
import {
  UserProfile,
  DuoProfile,
  StoryItem,
  ReelItem,
  ChatMessage,
  SharedAlbum,
  HangoutSpot,
  CallSession,
  PersonaId,
  DisappearingOption,
  AlbumPhoto,
  WallpaperId,
  DailyHighlightPost,
  HighlightReaction,
  ReactionType,
  SocialConnection,
  SocialPlatform,
  BroadcastNotification,
} from '../types';
import {
  INITIAL_PROFILES,
  INITIAL_DUO,
  INITIAL_STORIES,
  INITIAL_REELS,
  INITIAL_MESSAGES,
  INITIAL_ALBUMS,
  HANGOUT_SPOTS,
  INITIAL_HIGHLIGHTS,
  INITIAL_HIGHLIGHT_REACTIONS,
} from '../data/initialData';
import {
  startRingingSound,
  stopRingingSound,
  playCallConnectedSound,
  playCallEndedSound,
  playHeartSound,
  playMessageSentSound,
} from '../utils/audio';
import {
  db,
  auth,
  googleProvider,
  testFirestoreConnection,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import { signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import {
  getCachedHighlights,
  cacheHighlights,
  upsertCachedHighlight,
  getCachedHighlightReactions,
  cacheHighlightReactions,
  upsertCachedHighlightReaction,
  deleteCachedHighlightReaction,
  getCachedMessages,
  cacheMessages,
  upsertCachedMessage,
} from '../utils/offlineCache';

interface AppContextType {
  // Online / Auth
  firebaseUser: FirebaseUser | null;
  isOnlineSynced: boolean;
  isOffline: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;

  // Theme & Wallpaper
  isDarkMode: boolean;
  toggleTheme: () => void;
  wallpaperId: WallpaperId;
  customWallpaperUrl: string | null;
  setWallpaper: (id: WallpaperId, customUrl?: string) => void;
  isWallpaperModalOpen: boolean;
  setIsWallpaperModalOpen: (open: boolean) => void;

  // Active view tab
  activeTab: 'highlights' | 'stories' | 'reels' | 'chat' | 'location' | 'albums' | 'connect';
  setActiveTab: (
    tab: 'highlights' | 'stories' | 'reels' | 'chat' | 'location' | 'albums' | 'connect'
  ) => void;

  // Persona switching
  currentUserId: PersonaId;
  currentUser: UserProfile;
  otherUser: UserProfile;
  switchPersona: () => void;
  updateUserStatus: (statusText: string, vibe: string) => void;
  setRadarPresence: (isViewing: boolean, isAvailable?: boolean) => void;

  // Duo Profile
  duo: DuoProfile;
  submitPromptAnswer: (answer: string) => void;

  // Stories
  stories: StoryItem[];
  activeStoryIndex: number | null;
  openStoryViewer: (index: number) => void;
  closeStoryViewer: () => void;
  createStory: (story: Omit<StoryItem, 'id' | 'authorId' | 'createdAt' | 'expiresAt' | 'likes' | 'hasLiked'>) => void;
  likeStory: (storyId: string) => void;

  // Reels
  reels: ReelItem[];
  likeReel: (reelId: string) => void;
  addReelComment: (reelId: string, commentText: string) => void;
  createReel: (newReel: { caption: string; musicTitle: string; artist: string; thumbnailUrl: string }) => void;

  // Chat
  messages: ChatMessage[];
  disappearingSetting: DisappearingOption;
  setDisappearingSetting: (setting: DisappearingOption) => void;
  sendMessage: (payload: {
    text?: string;
    mediaType?: 'image' | 'voice' | 'location' | 'prompt';
    mediaUrl?: string;
    voiceDurationSeconds?: number;
    locationData?: any;
  }) => void;
  addMessageReaction: (messageId: string, emoji: string) => void;

  // Calling
  callSession: CallSession;
  startCall: (type: 'voice' | 'video', isCoPresence?: boolean) => void;
  answerCall: () => void;
  endCall: () => void;
  toggleMute: () => void;
  toggleVideo: () => void;
  toggleSpeaker: () => void;
  toggleCallMinimize: () => void;

  // Location & Meetup
  hangoutSpots: HangoutSpot[];
  selectedSpot: HangoutSpot | null;
  setSelectedSpot: (spot: HangoutSpot | null) => void;
  sendMeetupInvite: (spot: HangoutSpot) => void;

  // Shared Albums
  albums: SharedAlbum[];
  createAlbum: (title: string, description: string, coverUrl: string, themeColor: string) => void;
  addPhotoToAlbum: (albumId: string, photo: Omit<AlbumPhoto, 'id' | 'addedBy' | 'date' | 'favorited'>) => void;
  togglePhotoFavorite: (albumId: string, photoId: string) => void;

  // Daily Highlights & Custom Reactions
  highlights: DailyHighlightPost[];
  highlightReactions: HighlightReaction[];
  createHighlight: (
    post: Omit<DailyHighlightPost, 'id' | 'authorId' | 'timestamp' | 'createdAt'>
  ) => void;
  setHighlightReaction: (
    highlightId: string,
    payload: {
      type: ReactionType;
      reactionId: string;
      label: string;
      emoji?: string;
    }
  ) => void;
  removeHighlightReaction: (highlightId: string) => void;

  // Social Connect (Instagram / Facebook) & All-User Broadcast Notifications
  socialConnections: SocialConnection[];
  broadcastNotifications: BroadcastNotification[];
  unreadBroadcastCount: number;
  activeToastBroadcast: BroadcastNotification | null;
  dismissToastBroadcast: () => void;
  connectSocialAccount: (payload: {
    platform: SocialPlatform;
    displayName: string;
    handle: string;
    profileUrl?: string;
    avatarUrl?: string;
    authSource: 'oauth' | 'profile_link';
    notificationsEnabled?: boolean;
    userId?: string;
  }) => void;
  toggleConnectionNotifications: (connectionId: string) => void;
  disconnectSocialAccount: (connectionId: string) => void;
  sendBroadcastNotification: (payload: {
    title: string;
    message: string;
    targetAudience: 'all' | SocialPlatform;
  }) => BroadcastNotification;
  markBroadcastRead: (notificationId: string) => void;
  markAllBroadcastsRead: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('bestie_theme') === 'dark';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('bestie_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('bestie_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(prev => !prev);

  // Wallpaper state
  const [wallpaperId, setWallpaperId] = useState<WallpaperId>(() => {
    const saved = localStorage.getItem('bestie_wallpaper_id') as WallpaperId | null;
    return saved || 'sunset-bloom';
  });
  const [customWallpaperUrl, setCustomWallpaperUrl] = useState<string | null>(() => {
    return localStorage.getItem('bestie_custom_wallpaper');
  });
  const [isWallpaperModalOpen, setIsWallpaperModalOpen] = useState(false);

  const setWallpaper = (id: WallpaperId, customUrl?: string) => {
    setWallpaperId(id);
    localStorage.setItem('bestie_wallpaper_id', id);

    if (customUrl) {
      setCustomWallpaperUrl(customUrl);
      try {
        localStorage.setItem('bestie_custom_wallpaper', customUrl);
      } catch {
        // ignore storage quota errors
      }
    }

    if (id !== 'custom') {
      try {
        setDoc(doc(db, 'duo', 'main'), { wallpaperId: id }, { merge: true }).catch(err =>
          handleFirestoreError(err, OperationType.WRITE, 'duo/main')
        );
      } catch {
        // offline safe
      }
    }
  };

  // Online platform & Firebase state
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isOnlineSynced, setIsOnlineSynced] = useState<boolean>(false);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      testFirestoreConnection().then(connected => {
        setIsOnlineSynced(connected);
      });
    };
    const handleOffline = () => {
      setIsOffline(true);
      setIsOnlineSynced(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const unsub = onAuthStateChanged(auth, u => {
      setFirebaseUser(u);
    });

    if (typeof navigator === 'undefined' || navigator.onLine) {
      testFirestoreConnection().then(connected => {
        setIsOnlineSynced(connected);
      });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsub();
    };
  }, []);

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Google sign-in error:', err);
    }
  };

  const signOutUser = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  // Tab
  const [activeTab, setActiveTab] = useState<
    'highlights' | 'stories' | 'reels' | 'chat' | 'location' | 'albums' | 'connect'
  >('highlights');

  // Persona
  const [currentUserId, setCurrentUserId] = useState<PersonaId>('alex');
  const [profiles, setProfiles] = useState(INITIAL_PROFILES);

  const currentUser = profiles[currentUserId];
  const otherUserId = currentUserId === 'alex' ? 'maya' : 'alex';
  const otherUser = profiles[otherUserId];

  const switchPersona = () => {
    setCurrentUserId(prev => (prev === 'alex' ? 'maya' : 'alex'));
  };

  const updateUserStatus = (statusText: string, vibe: string) => {
    const updated = {
      ...currentUser,
      statusText,
      vibe,
      lastActive: 'Just now',
    };

    setProfiles(prev => ({
      ...prev,
      [currentUserId]: updated,
    }));

    // Sync to Firestore online
    try {
      setDoc(doc(db, 'users', currentUserId), updated, { merge: true }).catch(err =>
        handleFirestoreError(err, OperationType.WRITE, `users/${currentUserId}`)
      );
    } catch (e) {
      // offline safe
    }
  };

  const setRadarPresence = (isViewing: boolean, isAvailable?: boolean) => {
    const updated = {
      ...currentUser,
      isViewingRadar: isViewing,
      radarLastSeen: Date.now(),
      ...(isAvailable !== undefined ? { isAvailableForMeetup: isAvailable } : {}),
      lastActive: 'Just now',
    };

    setProfiles(prev => ({
      ...prev,
      [currentUserId]: updated,
    }));

    try {
      setDoc(doc(db, 'users', currentUserId), updated, { merge: true }).catch(err =>
        handleFirestoreError(err, OperationType.WRITE, `users/${currentUserId}`)
      );
    } catch (e) {
      // offline safe
    }
  };

  useEffect(() => {
    try {
      const unsub = onSnapshot(
        collection(db, 'users'),
        snapshot => {
          if (!snapshot.empty) {
            setProfiles(prev => {
              const updated = { ...prev };
              snapshot.forEach(docSnap => {
                const data = docSnap.data() as UserProfile;
                if (data.id && (data.id === 'alex' || data.id === 'maya')) {
                  updated[data.id] = { ...prev[data.id], ...data };
                }
              });
              return updated;
            });
          }
        },
        error => {
          handleFirestoreError(error, OperationType.GET, 'users');
        }
      );
      return () => unsub();
    } catch {
      // offline safe
    }
  }, []);

  // Duo Profile
  const [duo, setDuo] = useState<DuoProfile>(INITIAL_DUO);

  useEffect(() => {
    // Listen to live Duo profile from Firestore
    try {
      const unsub = onSnapshot(
        doc(db, 'duo', 'main'),
        snapshot => {
          if (snapshot.exists()) {
            const data = snapshot.data() as DuoProfile;
            setDuo(prev => ({ ...prev, ...data }));
            if (data.wallpaperId && data.wallpaperId !== 'custom' && !localStorage.getItem('bestie_wallpaper_override')) {
              setWallpaperId(data.wallpaperId);
            }
          }
        },
        error => {
          handleFirestoreError(error, OperationType.GET, 'duo/main');
        }
      );
      return () => unsub();
    } catch {
      // ignore
    }
  }, []);

  const submitPromptAnswer = (answer: string) => {
    const updated = {
      ...duo,
      [currentUserId === 'alex' ? 'alexAnswer' : 'mayaAnswer']: answer,
    };
    setDuo(updated);
    playHeartSound();

    try {
      setDoc(doc(db, 'duo', 'main'), updated, { merge: true }).catch(err =>
        handleFirestoreError(err, OperationType.WRITE, 'duo/main')
      );
    } catch {
      // ignore
    }
  };

  // Stories
  const [stories, setStories] = useState<StoryItem[]>(INITIAL_STORIES);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);

  useEffect(() => {
    try {
      const unsub = onSnapshot(
        collection(db, 'stories'),
        snapshot => {
          if (!snapshot.empty) {
            const byId = new Map<string, StoryItem>();
            INITIAL_STORIES.forEach(s => byId.set(s.id, s));
            snapshot.forEach(docSnap => {
              const data = docSnap.data() as Partial<StoryItem>;
              const id = data.id || docSnap.id;
              const base = byId.get(id);
              if (base) {
                byId.set(id, { ...base, ...data, id });
              } else if (data.mediaUrl && data.authorId && data.expiresAt) {
                byId.set(id, { ...data, id } as StoryItem);
              }
            });
            const now = Date.now();
            const active = Array.from(byId.values()).filter(s => s.expiresAt > now);
            if (active.length > 0) {
              setStories(active);
            }
          }
        },
        error => {
          handleFirestoreError(error, OperationType.GET, 'stories');
        }
      );
      return () => unsub();
    } catch {
      // ignore
    }
  }, []);

  const openStoryViewer = (index: number) => {
    setActiveStoryIndex(index);
  };

  const closeStoryViewer = () => {
    setActiveStoryIndex(null);
  };

  const createStory = (
    storyData: Omit<StoryItem, 'id' | 'authorId' | 'createdAt' | 'expiresAt' | 'likes' | 'hasLiked'>
  ) => {
    const now = Date.now();
    const newStory: StoryItem = {
      id: `story-${now}`,
      authorId: currentUserId,
      createdAt: now,
      expiresAt: now + 24 * 60 * 60 * 1000,
      likes: 0,
      hasLiked: false,
      ...storyData,
    };
    setStories(prev => [newStory, ...prev]);
    playHeartSound();

    try {
      setDoc(doc(db, 'stories', newStory.id), newStory).catch(err =>
        handleFirestoreError(err, OperationType.WRITE, `stories/${newStory.id}`)
      );
    } catch {
      // ignore
    }
  };

  const likeStory = (storyId: string) => {
    playHeartSound();
    setStories(prev =>
      prev.map(story => {
        if (story.id === storyId) {
          const hasLiked = !story.hasLiked;
          const updatedLikes = hasLiked ? story.likes + 1 : Math.max(0, story.likes - 1);
          const updated = { ...story, hasLiked, likes: updatedLikes };

          try {
            setDoc(doc(db, 'stories', storyId), updated, { merge: true }).catch(
              err => handleFirestoreError(err, OperationType.UPDATE, `stories/${storyId}`)
            );
          } catch {
            // ignore
          }

          return updated;
        }
        return story;
      })
    );
  };

  // Reels
  const [reels, setReels] = useState<ReelItem[]>(INITIAL_REELS);

  useEffect(() => {
    try {
      const unsub = onSnapshot(
        collection(db, 'reels'),
        snapshot => {
          if (!snapshot.empty) {
            const byId = new Map<string, ReelItem>();
            INITIAL_REELS.forEach(r => byId.set(r.id, r));
            snapshot.forEach(docSnap => {
              const data = docSnap.data() as Partial<ReelItem>;
              const id = data.id || docSnap.id;
              const base = byId.get(id);
              if (base) {
                byId.set(id, {
                  ...base,
                  ...data,
                  id,
                  comments: Array.isArray(data.comments) ? data.comments : base.comments,
                });
              } else if (data.caption && data.thumbnailUrl && data.authorId) {
                byId.set(id, {
                  videoUrl: '',
                  musicTitle: 'Bestie Energy (Original Sound)',
                  artist: 'Bestie Duo',
                  likes: 0,
                  hasLiked: false,
                  shares: 0,
                  createdAt: 'Recently',
                  ...data,
                  id,
                  comments: Array.isArray(data.comments) ? data.comments : [],
                } as ReelItem);
              }
            });
            setReels(Array.from(byId.values()));
          }
        },
        error => {
          handleFirestoreError(error, OperationType.GET, 'reels');
        }
      );
      return () => unsub();
    } catch {
      // ignore
    }
  }, []);

  const likeReel = (reelId: string) => {
    playHeartSound();
    setReels(prev =>
      prev.map(reel => {
        if (reel.id === reelId) {
          const hasLiked = !reel.hasLiked;
          const updatedLikes = hasLiked ? reel.likes + 1 : Math.max(0, reel.likes - 1);
          const updated: ReelItem = {
            ...reel,
            hasLiked,
            likes: updatedLikes,
            comments: Array.isArray(reel.comments) ? reel.comments : [],
          };

          try {
            setDoc(doc(db, 'reels', reelId), updated, { merge: true }).catch(err =>
              handleFirestoreError(err, OperationType.UPDATE, `reels/${reelId}`)
            );
          } catch {
            // ignore
          }

          return updated;
        }
        return reel;
      })
    );
  };

  const addReelComment = (reelId: string, commentText: string) => {
    if (!commentText.trim()) return;
    const newComment = {
      id: `c-${Date.now()}`,
      authorId: currentUserId,
      authorName: currentUser.name.split(' ')[0],
      text: commentText.trim(),
      timestamp: 'Just now',
    };

    setReels(prev =>
      prev.map(reel => {
        if (reel.id === reelId) {
          const existingComments = Array.isArray(reel.comments) ? reel.comments : [];
          const updatedComments = [...existingComments, newComment];
          const updated: ReelItem = {
            ...reel,
            comments: updatedComments,
          };
          try {
            setDoc(doc(db, 'reels', reelId), updated, { merge: true }).catch(
              err => handleFirestoreError(err, OperationType.UPDATE, `reels/${reelId}`)
            );
          } catch {
            // ignore
          }
          return updated;
        }
        return reel;
      })
    );
    playMessageSentSound();
  };

  const createReel = (newReelData: {
    caption: string;
    musicTitle: string;
    artist: string;
    thumbnailUrl: string;
  }) => {
    const newReel: ReelItem = {
      id: `reel-${Date.now()}`,
      authorId: currentUserId,
      videoUrl: '',
      thumbnailUrl:
        newReelData.thumbnailUrl || '/src/assets/images/bestie_reels_poster_1794491515788.jpg',
      caption: newReelData.caption,
      musicTitle: newReelData.musicTitle || 'Bestie Energy (Original Sound)',
      artist:
        newReelData.artist ||
        `${currentUser.name.split(' ')[0]} & ${otherUser.name.split(' ')[0]}`,
      likes: 1,
      hasLiked: true,
      shares: 0,
      createdAt: 'Just now',
      comments: [],
    };
    setReels(prev => [newReel, ...prev]);
    playHeartSound();

    try {
      setDoc(doc(db, 'reels', newReel.id), newReel).catch(err =>
        handleFirestoreError(err, OperationType.WRITE, `reels/${newReel.id}`)
      );
    } catch {
      // ignore
    }
  };

  // Messages with live online Firestore sync + IndexedDB offline cache
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [disappearingSetting, setDisappearingSetting] = useState<DisappearingOption>('off');
  const hasLiveMessagesRef = useRef(false);

  useEffect(() => {
    let active = true;
    getCachedMessages().then(cached => {
      if (active && cached && cached.length > 0 && !hasLiveMessagesRef.current) {
        setMessages(cached);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      const q = query(collection(db, 'messages'));
      const unsub = onSnapshot(
        q,
        snapshot => {
          if (!snapshot.empty) {
            hasLiveMessagesRef.current = true;
            const byId = new Map<string, ChatMessage>();
            INITIAL_MESSAGES.forEach(m => byId.set(m.id, m));
            snapshot.forEach(docSnap => {
              const data = docSnap.data() as Partial<ChatMessage>;
              const id = data.id || docSnap.id;
              const base = byId.get(id);
              if (base) {
                byId.set(id, {
                  ...base,
                  ...data,
                  id,
                  reactions: Array.isArray(data.reactions) ? data.reactions : base.reactions,
                });
              } else if (data.senderId && data.recipientId) {
                byId.set(id, {
                  timestamp: 'Just now',
                  status: 'delivered',
                  disappearing: 'off',
                  ...data,
                  id,
                  reactions: Array.isArray(data.reactions) ? data.reactions : [],
                } as ChatMessage);
              }
            });
            const merged = Array.from(byId.values()).sort((a, b) => (a.id > b.id ? 1 : -1));
            setMessages(merged);
            cacheMessages(merged);
          }
        },
        error => {
          handleFirestoreError(error, OperationType.GET, 'messages');
        }
      );
      return () => unsub();
    } catch {
      // ignore
    }
  }, []);

  const sendMessage = useCallback(
    (payload: {
      text?: string;
      mediaType?: 'image' | 'voice' | 'location' | 'prompt';
      mediaUrl?: string;
      voiceDurationSeconds?: number;
      locationData?: any;
    }) => {
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const newMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        senderId: currentUserId,
        recipientId: otherUserId,
        timestamp: nowTime,
        status: 'delivered',
        reactions: [],
        disappearing: disappearingSetting,
        ...(disappearingSetting === '24h'
          ? { expiresAt: Date.now() + 24 * 3600 * 1000 }
          : {}),
        ...payload,
      };

      setMessages(prev => [...prev, newMsg]);
      upsertCachedMessage(newMsg);
      playMessageSentSound();

      // Persist to Firestore
      try {
        setDoc(doc(db, 'messages', newMsg.id), newMsg).catch(err =>
          handleFirestoreError(err, OperationType.WRITE, `messages/${newMsg.id}`)
        );
      } catch {
        // ignore
      }
    },
    [currentUserId, otherUserId, disappearingSetting]
  );

  const addMessageReaction = (messageId: string, emoji: string) => {
    playHeartSound();
    setMessages(prev =>
      prev.map(msg => {
        if (msg.id === messageId) {
          const currentReactions = Array.isArray(msg.reactions) ? msg.reactions : [];
          const existing = currentReactions.find(r => r.by === currentUserId && r.emoji === emoji);
          let updatedReactions = currentReactions;
          if (existing) {
            updatedReactions = currentReactions.filter(
              r => !(r.by === currentUserId && r.emoji === emoji)
            );
          } else {
            updatedReactions = [
              ...currentReactions.filter(r => r.by !== currentUserId),
              { emoji, by: currentUserId },
            ];
          }

          const updatedMsg: ChatMessage = {
            ...msg,
            reactions: updatedReactions,
          };
          upsertCachedMessage(updatedMsg);

          try {
            setDoc(doc(db, 'messages', messageId), updatedMsg, { merge: true }).catch(err =>
              handleFirestoreError(err, OperationType.UPDATE, `messages/${messageId}`)
            );
          } catch {
            // ignore
          }

          return updatedMsg;
        }
        return msg;
      })
    );
  };

  // Calling Session
  const [callSession, setCallSession] = useState<CallSession>({
    isActive: false,
    isMinimized: false,
    type: 'voice',
    callerId: 'alex',
    receiverId: 'maya',
    status: 'ended',
    isMuted: false,
    isVideoEnabled: false,
    isSpeakerOn: true,
    durationSeconds: 0,
    isCoPresenceRoom: false,
  });

  useEffect(() => {
    let interval: number | null = null;
    if (callSession.isActive && callSession.status === 'connected') {
      interval = window.setInterval(() => {
        setCallSession(prev => ({
          ...prev,
          durationSeconds: prev.durationSeconds + 1,
        }));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [callSession.isActive, callSession.status]);

  const startCall = (type: 'voice' | 'video', isCoPresence = false) => {
    startRingingSound();
    setCallSession({
      isActive: true,
      isMinimized: false,
      type,
      callerId: currentUserId,
      receiverId: otherUserId,
      status: 'ringing',
      isMuted: false,
      isVideoEnabled: type === 'video',
      isSpeakerOn: true,
      durationSeconds: 0,
      isCoPresenceRoom: isCoPresence,
    });

    const autoAnswerTimer = window.setTimeout(() => {
      setCallSession(curr => {
        if (curr.isActive && curr.status === 'ringing') {
          playCallConnectedSound();
          return { ...curr, status: 'connected' };
        }
        return curr;
      });
    }, 3200);

    return () => clearTimeout(autoAnswerTimer);
  };

  const answerCall = () => {
    stopRingingSound();
    playCallConnectedSound();
    setCallSession(prev => ({
      ...prev,
      status: 'connected',
    }));
  };

  const endCall = () => {
    stopRingingSound();
    playCallEndedSound();
    setCallSession(prev => ({
      ...prev,
      isActive: false,
      status: 'ended',
    }));
  };

  const toggleMute = () => {
    setCallSession(prev => ({ ...prev, isMuted: !prev.isMuted }));
  };

  const toggleVideo = () => {
    setCallSession(prev => ({ ...prev, isVideoEnabled: !prev.isVideoEnabled }));
  };

  const toggleSpeaker = () => {
    setCallSession(prev => ({ ...prev, isSpeakerOn: !prev.isSpeakerOn }));
  };

  const toggleCallMinimize = () => {
    setCallSession(prev => ({ ...prev, isMinimized: !prev.isMinimized }));
  };

  // Location & Meetups
  const [hangoutSpots] = useState<HangoutSpot[]>(HANGOUT_SPOTS);
  const [selectedSpot, setSelectedSpot] = useState<HangoutSpot | null>(HANGOUT_SPOTS[0]);

  const sendMeetupInvite = (spot: HangoutSpot) => {
    sendMessage({
      text: `Hey Bestu! How about meeting up at ${spot.name}? It's halfway for both of us (${spot.walkingMinutes} min walk)! 🧋✨`,
      mediaType: 'location',
      locationData: {
        name: spot.name,
        distance: `${spot.distanceFromAlex} from Alex · ${spot.distanceFromMaya} from Maya`,
        lat: 37.778,
        lng: -122.415,
      },
    });
    setActiveTab('chat');
  };

  // Albums
  const [albums, setAlbums] = useState<SharedAlbum[]>(INITIAL_ALBUMS);

  useEffect(() => {
    try {
      const unsub = onSnapshot(
        collection(db, 'albums'),
        snapshot => {
          if (!snapshot.empty) {
            const byId = new Map<string, SharedAlbum>();
            INITIAL_ALBUMS.forEach(a => byId.set(a.id, a));
            snapshot.forEach(docSnap => {
              const data = docSnap.data() as Partial<SharedAlbum>;
              const id = data.id || docSnap.id;
              const base = byId.get(id);
              if (base) {
                byId.set(id, {
                  ...base,
                  ...data,
                  id,
                  photos: Array.isArray(data.photos) ? data.photos : base.photos,
                });
              } else if (data.title) {
                byId.set(id, {
                  description: '',
                  coverUrl: '/src/assets/images/album_roadtrip_cover_1794491516132.jpg',
                  themeColor: 'from-rose-400 to-amber-500',
                  createdAt: 'Recently',
                  ...data,
                  id,
                  photos: Array.isArray(data.photos) ? data.photos : [],
                } as SharedAlbum);
              }
            });
            setAlbums(Array.from(byId.values()));
          }
        },
        error => {
          handleFirestoreError(error, OperationType.GET, 'albums');
        }
      );
      return () => unsub();
    } catch {
      // ignore
    }
  }, []);

  const createAlbum = (
    title: string,
    description: string,
    coverUrl: string,
    themeColor: string
  ) => {
    const newAlbum: SharedAlbum = {
      id: `album-${Date.now()}`,
      title,
      description,
      coverUrl: coverUrl || '/src/assets/images/album_roadtrip_cover_1794491516132.jpg',
      themeColor: themeColor || 'from-rose-400 to-amber-500',
      createdAt: 'Just now',
      photos: [],
    };
    setAlbums(prev => [newAlbum, ...prev]);
    playHeartSound();

    try {
      setDoc(doc(db, 'albums', newAlbum.id), newAlbum).catch(err =>
        handleFirestoreError(err, OperationType.WRITE, `albums/${newAlbum.id}`)
      );
    } catch {
      // ignore
    }
  };

  const addPhotoToAlbum = (
    albumId: string,
    photoData: Omit<AlbumPhoto, 'id' | 'addedBy' | 'date' | 'favorited'>
  ) => {
    const newPhoto: AlbumPhoto = {
      id: `p-${Date.now()}`,
      addedBy: currentUserId,
      date: 'Today',
      favorited: false,
      ...photoData,
    };

    setAlbums(prev =>
      prev.map(album => {
        if (album.id === albumId) {
          const existingPhotos = Array.isArray(album.photos) ? album.photos : [];
          const updatedPhotos = [newPhoto, ...existingPhotos];
          const updatedAlbum: SharedAlbum = {
            ...album,
            photos: updatedPhotos,
          };
          try {
            setDoc(doc(db, 'albums', albumId), updatedAlbum, { merge: true }).catch(
              err => handleFirestoreError(err, OperationType.UPDATE, `albums/${albumId}`)
            );
          } catch {
            // ignore
          }
          return updatedAlbum;
        }
        return album;
      })
    );
    playHeartSound();
  };

  const togglePhotoFavorite = (albumId: string, photoId: string) => {
    playHeartSound();
    setAlbums(prev =>
      prev.map(album => {
        if (album.id === albumId) {
          const existingPhotos = Array.isArray(album.photos) ? album.photos : [];
          const updatedPhotos = existingPhotos.map(p => {
            if (p.id === photoId) {
              return { ...p, favorited: !p.favorited };
            }
            return p;
          });
          const updatedAlbum: SharedAlbum = {
            ...album,
            photos: updatedPhotos,
          };

          try {
            setDoc(doc(db, 'albums', albumId), updatedAlbum, { merge: true }).catch(
              err => handleFirestoreError(err, OperationType.UPDATE, `albums/${albumId}`)
            );
          } catch {
            // ignore
          }

          return updatedAlbum;
        }
        return album;
      })
    );
  };

  // Daily Highlights & Custom Reactions with IndexedDB Offline Cache
  const [highlights, setHighlights] = useState<DailyHighlightPost[]>(INITIAL_HIGHLIGHTS);
  const [highlightReactions, setHighlightReactions] = useState<HighlightReaction[]>(
    INITIAL_HIGHLIGHT_REACTIONS
  );
  const hasLiveHighlightsRef = useRef(false);
  const hasLiveReactionsRef = useRef(false);

  useEffect(() => {
    let active = true;
    getCachedHighlights().then(cached => {
      if (active && cached && cached.length > 0 && !hasLiveHighlightsRef.current) {
        setHighlights(cached);
      }
    });
    getCachedHighlightReactions().then(cached => {
      if (active && cached && cached.length > 0 && !hasLiveReactionsRef.current) {
        setHighlightReactions(cached);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      const unsub = onSnapshot(
        collection(db, 'highlights'),
        snapshot => {
          if (!snapshot.empty) {
            hasLiveHighlightsRef.current = true;
            const byId = new Map<string, DailyHighlightPost>();
            INITIAL_HIGHLIGHTS.forEach(item => byId.set(item.id, item));
            snapshot.forEach(docSnap => {
              const data = docSnap.data() as DailyHighlightPost;
              if (data.id) {
                byId.set(data.id, data);
              }
            });
            const merged = Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt);
            setHighlights(merged);
            cacheHighlights(merged);
          }
        },
        error => {
          handleFirestoreError(error, OperationType.GET, 'highlights');
        }
      );
      return () => unsub();
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      const unsub = onSnapshot(
        collection(db, 'reactions'),
        snapshot => {
          if (!snapshot.empty) {
            hasLiveReactionsRef.current = true;
            let removedIds: string[] = [];
            try {
              const raw = localStorage.getItem('bestie_removed_reactions');
              if (raw) removedIds = JSON.parse(raw) as string[];
            } catch {
              removedIds = [];
            }

            const byId = new Map<string, HighlightReaction>();
            INITIAL_HIGHLIGHT_REACTIONS.forEach(item => {
              if (!removedIds.includes(item.id)) {
                byId.set(item.id, item);
              }
            });
            snapshot.forEach(docSnap => {
              const data = docSnap.data() as HighlightReaction;
              if (data.id) {
                byId.set(data.id, data);
              }
            });
            const merged = Array.from(byId.values());
            setHighlightReactions(merged);
            cacheHighlightReactions(merged);
          }
        },
        error => {
          handleFirestoreError(error, OperationType.GET, 'reactions');
        }
      );
      return () => unsub();
    } catch {
      // ignore
    }
  }, []);

  const createHighlight = (
    post: Omit<DailyHighlightPost, 'id' | 'authorId' | 'timestamp' | 'createdAt'>
  ) => {
    const now = Date.now();
    const nowTime = new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newPost: DailyHighlightPost = {
      id: `hl-${now}`,
      authorId: currentUserId,
      title: post.title.trim(),
      caption: post.caption.trim(),
      category: post.category || 'Daily Check-in',
      timestamp: `Today · ${nowTime}`,
      createdAt: now,
      ...(post.mediaUrl ? { mediaUrl: post.mediaUrl } : {}),
    };

    setHighlights(prev => [newPost, ...prev]);
    upsertCachedHighlight(newPost);
    playHeartSound();

    try {
      setDoc(doc(db, 'highlights', newPost.id), newPost).catch(err =>
        handleFirestoreError(err, OperationType.WRITE, `highlights/${newPost.id}`)
      );
    } catch {
      // ignore
    }
  };

  const setHighlightReaction = (
    highlightId: string,
    payload: {
      type: ReactionType;
      reactionId: string;
      label: string;
      emoji?: string;
    }
  ) => {
    const docId = `${highlightId}_${currentUserId}`;
    const newReaction: HighlightReaction = {
      id: docId,
      highlightId,
      userId: currentUserId,
      type: payload.type,
      reactionId: payload.reactionId,
      label: payload.label,
      createdAt: Date.now(),
      ...(payload.emoji ? { emoji: payload.emoji } : {}),
    };

    try {
      const raw = localStorage.getItem('bestie_removed_reactions');
      if (raw) {
        const list = (JSON.parse(raw) as string[]).filter(id => id !== docId);
        localStorage.setItem('bestie_removed_reactions', JSON.stringify(list));
      }
    } catch {
      // ignore
    }

    setHighlightReactions(prev => [...prev.filter(r => r.id !== docId), newReaction]);
    upsertCachedHighlightReaction(newReaction);
    playHeartSound();

    try {
      setDoc(doc(db, 'reactions', docId), newReaction).catch(err =>
        handleFirestoreError(err, OperationType.WRITE, `reactions/${docId}`)
      );
    } catch {
      // ignore
    }
  };

  const removeHighlightReaction = (highlightId: string) => {
    const docId = `${highlightId}_${currentUserId}`;

    try {
      const raw = localStorage.getItem('bestie_removed_reactions');
      const list = raw ? (JSON.parse(raw) as string[]) : [];
      if (!list.includes(docId)) {
        list.push(docId);
        localStorage.setItem('bestie_removed_reactions', JSON.stringify(list));
      }
    } catch {
      // ignore
    }

    setHighlightReactions(prev => prev.filter(r => r.id !== docId));
    deleteCachedHighlightReaction(docId);

    try {
      deleteDoc(doc(db, 'reactions', docId)).catch(err =>
        handleFirestoreError(err, OperationType.DELETE, `reactions/${docId}`)
      );
    } catch {
      // ignore
    }
  };

  // Social Connect (Instagram / Facebook) & All-User Broadcast Notifications
  const [socialConnections, setSocialConnections] = useState<SocialConnection[]>([]);
  const [broadcastNotifications, setBroadcastNotifications] = useState<BroadcastNotification[]>([]);
  const [activeToastBroadcast, setActiveToastBroadcast] = useState<BroadcastNotification | null>(
    null
  );
  const seenBroadcastIdsRef = useRef<Set<string>>(new Set());
  const hasInitializedBroadcastsRef = useRef(false);

  useEffect(() => {
    try {
      const unsub = onSnapshot(
        collection(db, 'socialConnections'),
        snapshot => {
          const list: SocialConnection[] = [];
          snapshot.forEach(docSnap => {
            const data = docSnap.data() as SocialConnection;
            if (data && data.id) {
              list.push(data);
            }
          });
          list.sort((a, b) => (b.connectedAt || 0) - (a.connectedAt || 0));
          setSocialConnections(list);
        },
        error => {
          handleFirestoreError(error, OperationType.GET, 'socialConnections');
        }
      );
      return () => unsub();
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      const unsub = onSnapshot(
        collection(db, 'broadcastNotifications'),
        snapshot => {
          const list: BroadcastNotification[] = [];
          snapshot.forEach(docSnap => {
            const data = docSnap.data() as Partial<BroadcastNotification>;
            if (data && data.id) {
              list.push({
                senderId: data.senderId || 'system',
                senderName: data.senderName || 'Bestie Member',
                targetAudience: data.targetAudience || 'all',
                title: data.title || 'New Notification',
                message: data.message || '',
                recipientCount: typeof data.recipientCount === 'number' ? data.recipientCount : 0,
                createdAt: typeof data.createdAt === 'number' ? data.createdAt : Date.now(),
                readBy: Array.isArray(data.readBy) ? data.readBy : [],
                id: data.id,
              });
            }
          });
          list.sort((a, b) => b.createdAt - a.createdAt);
          setBroadcastNotifications(list);

          if (!hasInitializedBroadcastsRef.current) {
            list.forEach(item => seenBroadcastIdsRef.current.add(item.id));
            hasInitializedBroadcastsRef.current = true;
          } else {
            const newestUnseen = list.find(item => !seenBroadcastIdsRef.current.has(item.id));
            if (newestUnseen) {
              seenBroadcastIdsRef.current.add(newestUnseen.id);
              setActiveToastBroadcast(newestUnseen);
              playMessageSentSound();
              if (
                typeof window !== 'undefined' &&
                'Notification' in window &&
                Notification.permission === 'granted'
              ) {
                try {
                  new Notification(newestUnseen.title, {
                    body: `${newestUnseen.senderName}: ${newestUnseen.message}`,
                  });
                } catch {
                  // ignore browser notification restriction
                }
              }
            }
          }
        },
        error => {
          handleFirestoreError(error, OperationType.GET, 'broadcastNotifications');
        }
      );
      return () => unsub();
    } catch {
      // ignore
    }
  }, []);

  const dismissToastBroadcast = () => setActiveToastBroadcast(null);

  const connectSocialAccount = (payload: {
    platform: SocialPlatform;
    displayName: string;
    handle: string;
    profileUrl?: string;
    avatarUrl?: string;
    authSource: 'oauth' | 'profile_link';
    notificationsEnabled?: boolean;
    userId?: string;
  }) => {
    const cleanHandle = payload.handle.trim();
    const ownerId = payload.userId || firebaseUser?.uid || currentUserId;
    const slugHandle = cleanHandle.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase() || 'user';
    const docId = `${ownerId}_${payload.platform}_${slugHandle}`.slice(0, 120);

    const connection: SocialConnection = {
      id: docId,
      userId: ownerId,
      displayName: payload.displayName.trim() || currentUser.name,
      platform: payload.platform,
      handle:
        payload.platform === 'instagram' && !cleanHandle.startsWith('@')
          ? `@${cleanHandle}`
          : cleanHandle,
      authSource: payload.authSource,
      notificationsEnabled: payload.notificationsEnabled ?? true,
      connectedAt: Date.now(),
      ...(payload.profileUrl?.trim() ? { profileUrl: payload.profileUrl.trim() } : {}),
      ...(payload.avatarUrl?.trim() ? { avatarUrl: payload.avatarUrl.trim() } : {}),
    };

    setSocialConnections(prev => [connection, ...prev.filter(c => c.id !== connection.id)]);
    playHeartSound();

    try {
      setDoc(doc(db, 'socialConnections', connection.id), connection, { merge: true }).catch(err =>
        handleFirestoreError(err, OperationType.WRITE, `socialConnections/${connection.id}`)
      );
    } catch {
      // ignore
    }
  };

  const toggleConnectionNotifications = (connectionId: string) => {
    setSocialConnections(prev =>
      prev.map(conn => {
        if (conn.id === connectionId) {
          const updated: SocialConnection = {
            ...conn,
            notificationsEnabled: !conn.notificationsEnabled,
          };
          try {
            setDoc(doc(db, 'socialConnections', connectionId), updated, { merge: true }).catch(
              err => handleFirestoreError(err, OperationType.UPDATE, `socialConnections/${connectionId}`)
            );
          } catch {
            // ignore
          }
          return updated;
        }
        return conn;
      })
    );
  };

  const disconnectSocialAccount = (connectionId: string) => {
    setSocialConnections(prev => prev.filter(c => c.id !== connectionId));
    try {
      deleteDoc(doc(db, 'socialConnections', connectionId)).catch(err =>
        handleFirestoreError(err, OperationType.DELETE, `socialConnections/${connectionId}`)
      );
    } catch {
      // ignore
    }
  };

  const sendBroadcastNotification = (payload: {
    title: string;
    message: string;
    targetAudience: 'all' | SocialPlatform;
  }): BroadcastNotification => {
    const now = Date.now();
    const matchingRecipients = socialConnections.filter(
      c =>
        c.notificationsEnabled &&
        (payload.targetAudience === 'all' || c.platform === payload.targetAudience)
    );
    const activeViewerId = firebaseUser?.uid || currentUserId;

    const notification: BroadcastNotification = {
      id: `notif-${now}`,
      senderId: activeViewerId,
      senderName: currentUser.name,
      targetAudience: payload.targetAudience,
      title: payload.title.trim(),
      message: payload.message.trim(),
      recipientCount: matchingRecipients.length,
      createdAt: now,
      readBy: [activeViewerId],
    };

    seenBroadcastIdsRef.current.add(notification.id);
    setBroadcastNotifications(prev => [notification, ...prev]);
    setActiveToastBroadcast(notification);
    playMessageSentSound();

    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      try {
        new Notification(notification.title, {
          body: `${notification.senderName} · Sent to ${notification.recipientCount} connected user(s): ${notification.message}`,
        });
      } catch {
        // ignore browser notification restriction
      }
    }

    try {
      setDoc(doc(db, 'broadcastNotifications', notification.id), notification).catch(err =>
        handleFirestoreError(err, OperationType.WRITE, `broadcastNotifications/${notification.id}`)
      );
    } catch {
      // ignore
    }

    return notification;
  };

  const markBroadcastRead = (notificationId: string) => {
    const activeViewerId = firebaseUser?.uid || currentUserId;
    setBroadcastNotifications(prev =>
      prev.map(item => {
        if (item.id === notificationId && !item.readBy.includes(activeViewerId)) {
          const updated: BroadcastNotification = {
            ...item,
            readBy: [...item.readBy, activeViewerId],
          };
          try {
            setDoc(doc(db, 'broadcastNotifications', notificationId), updated, {
              merge: true,
            }).catch(err =>
              handleFirestoreError(
                err,
                OperationType.UPDATE,
                `broadcastNotifications/${notificationId}`
              )
            );
          } catch {
            // ignore
          }
          return updated;
        }
        return item;
      })
    );
  };

  const markAllBroadcastsRead = () => {
    const activeViewerId = firebaseUser?.uid || currentUserId;
    setBroadcastNotifications(prev =>
      prev.map(item => {
        if (!item.readBy.includes(activeViewerId)) {
          const updated: BroadcastNotification = {
            ...item,
            readBy: [...item.readBy, activeViewerId],
          };
          try {
            setDoc(doc(db, 'broadcastNotifications', item.id), updated, { merge: true }).catch(
              err =>
                handleFirestoreError(err, OperationType.UPDATE, `broadcastNotifications/${item.id}`)
            );
          } catch {
            // ignore
          }
          return updated;
        }
        return item;
      })
    );
  };

  const activeViewerIdForUnread = firebaseUser?.uid || currentUserId;
  const unreadBroadcastCount = broadcastNotifications.filter(
    item => !item.readBy.includes(activeViewerIdForUnread)
  ).length;

  return (
    <AppContext.Provider
      value={{
        firebaseUser,
        isOnlineSynced,
        isOffline,
        signInWithGoogle,
        signOutUser,
        isDarkMode,
        toggleTheme,
        wallpaperId,
        customWallpaperUrl,
        setWallpaper,
        isWallpaperModalOpen,
        setIsWallpaperModalOpen,
        activeTab,
        setActiveTab,
        currentUserId,
        currentUser,
        otherUser,
        switchPersona,
        updateUserStatus,
        setRadarPresence,
        duo,
        submitPromptAnswer,
        stories,
        activeStoryIndex,
        openStoryViewer,
        closeStoryViewer,
        createStory,
        likeStory,
        reels,
        likeReel,
        addReelComment,
        createReel,
        messages,
        disappearingSetting,
        setDisappearingSetting,
        sendMessage,
        addMessageReaction,
        callSession,
        startCall,
        answerCall,
        endCall,
        toggleMute,
        toggleVideo,
        toggleSpeaker,
        toggleCallMinimize,
        hangoutSpots,
        selectedSpot,
        setSelectedSpot,
        sendMeetupInvite,
        albums,
        createAlbum,
        addPhotoToAlbum,
        togglePhotoFavorite,
        highlights,
        highlightReactions,
        createHighlight,
        setHighlightReaction,
        removeHighlightReaction,
        socialConnections,
        broadcastNotifications,
        unreadBroadcastCount,
        activeToastBroadcast,
        dismissToastBroadcast,
        connectSocialAccount,
        toggleConnectionNotifications,
        disconnectSocialAccount,
        sendBroadcastNotification,
        markBroadcastRead,
        markAllBroadcastsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
