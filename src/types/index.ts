export type PersonaId = 'alex' | 'maya';

export interface UserProfile {
  id: PersonaId;
  name: string;
  nickname: string;
  avatar: string;
  statusText: string;
  battery: number;
  isCharging: boolean;
  locationName: string;
  lat: number;
  lng: number;
  lastActive: string;
  vibe: string;
  isViewingRadar?: boolean;
  radarLastSeen?: number;
  isAvailableForMeetup?: boolean;
}

export type WallpaperId =
  | 'sunset-bloom'
  | 'botanical-dream'
  | 'twilight-aura'
  | 'coastal-sunset'
  | 'minimal-rose'
  | 'custom';

export interface WallpaperPreset {
  id: Exclude<WallpaperId, 'custom'>;
  name: string;
  subtitle: string;
  imageUrl?: string;
  gradientClass: string;
  isDarkSuggested?: boolean;
}

export interface DuoProfile {
  name: string;
  establishedDate: string;
  daysTogether: number;
  streakDays: number;
  todayPrompt: string;
  todayQuote: string;
  alexAnswer?: string;
  mayaAnswer?: string;
  wallpaperId?: WallpaperId;
}

export interface StoryItem {
  id: string;
  authorId: PersonaId;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption: string;
  tag: string;
  createdAt: number; // timestamp
  expiresAt: number; // createdAt + 24 * 3600 * 1000
  likes: number;
  hasLiked?: boolean;
  filter?: string;
}

export interface ReelComment {
  id: string;
  authorId: PersonaId;
  authorName: string;
  text: string;
  timestamp: string;
}

export interface ReelItem {
  id: string;
  authorId: PersonaId;
  videoUrl: string;
  thumbnailUrl: string;
  caption: string;
  musicTitle: string;
  artist: string;
  likes: number;
  hasLiked: boolean;
  comments: ReelComment[];
  shares: number;
  createdAt: string;
  aspectRatio?: string;
}

export type DisappearingOption = 'off' | '1h' | '24h' | 'once';

export interface ChatMessage {
  id: string;
  senderId: PersonaId;
  recipientId: PersonaId;
  text?: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'voice' | 'location' | 'prompt';
  voiceDurationSeconds?: number;
  locationData?: {
    name: string;
    distance: string;
    lat: number;
    lng: number;
  };
  promptData?: {
    question: string;
    alexAnswer?: string;
    mayaAnswer?: string;
  };
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  reactions: {
    emoji: string;
    by: PersonaId;
  }[];
  disappearing: DisappearingOption;
  expiresAt?: number;
}

export interface AlbumPhoto {
  id: string;
  url: string;
  caption: string;
  addedBy: PersonaId;
  date: string;
  location?: string;
  favorited: boolean;
}

export interface SharedAlbum {
  id: string;
  title: string;
  description: string;
  coverUrl: string;
  themeColor: string; // Tailwind color class or hex
  createdAt: string;
  photos: AlbumPhoto[];
}

export interface HangoutSpot {
  id: string;
  name: string;
  category: 'coffee' | 'food' | 'park' | 'dessert';
  address: string;
  distanceFromAlex: string;
  distanceFromMaya: string;
  walkingMinutes: number;
  vibe: string;
  rating: number;
}

export interface CallSession {
  isActive: boolean;
  isMinimized: boolean;
  type: 'voice' | 'video';
  callerId: PersonaId;
  receiverId: PersonaId;
  status: 'ringing' | 'connected' | 'ended';
  isMuted: boolean;
  isVideoEnabled: boolean;
  isSpeakerOn: boolean;
  durationSeconds: number;
  isCoPresenceRoom: boolean; // Continuous background voice lounge
}

export type ReactionType = 'emoji' | 'sticker';

export interface StickerPreset {
  id: string;
  label: string;
  subtitle: string;
  accentGradient: string;
  forFriend?: PersonaId | 'both';
  motif: 'bestu-seal' | 'alex-star' | 'coffee-run' | 'big-hug' | 'roadtrip' | 'main-character';
}

export interface HighlightReaction {
  id: string; // `${highlightId}_${userId}`
  highlightId: string;
  userId: PersonaId;
  type: ReactionType;
  reactionId: string;
  label: string;
  emoji?: string;
  createdAt: number;
}

export interface DailyHighlightPost {
  id: string;
  authorId: PersonaId;
  title: string;
  caption: string;
  mediaUrl?: string;
  category: string;
  timestamp: string;
  createdAt: number;
}

export type SocialPlatform = 'instagram' | 'facebook';

export interface SocialConnection {
  id: string;
  userId: string;
  displayName: string;
  platform: SocialPlatform;
  handle: string;
  profileUrl?: string;
  avatarUrl?: string;
  authSource: 'oauth' | 'profile_link';
  notificationsEnabled: boolean;
  connectedAt: number;
}

export interface BroadcastNotification {
  id: string;
  senderId: string;
  senderName: string;
  targetAudience: 'all' | SocialPlatform;
  title: string;
  message: string;
  recipientCount: number;
  createdAt: number;
  readBy: string[];
}
