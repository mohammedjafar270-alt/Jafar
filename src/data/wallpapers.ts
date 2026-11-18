import { WallpaperPreset } from '../types';

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  {
    id: 'sunset-bloom',
    name: 'Sunset Bloom',
    subtitle: 'Warm pastel clouds & golden hour film grain',
    imageUrl: '/src/assets/images/wallpaper_sunset_bloom_1794530854981.jpg',
    gradientClass: 'from-rose-100 via-amber-50 to-purple-100',
    isDarkSuggested: false,
  },
  {
    id: 'botanical-dream',
    name: 'Botanical Dream',
    subtitle: 'Sunlit eucalyptus shadows on warm plaster',
    imageUrl: '/src/assets/images/wallpaper_botanical_dream_1794530856224.jpg',
    gradientClass: 'from-amber-50 via-stone-100 to-emerald-50',
    isDarkSuggested: false,
  },
  {
    id: 'twilight-aura',
    name: 'Twilight Aura',
    subtitle: 'Deep midnight indigo & rose-gold aurora',
    imageUrl: '/src/assets/images/wallpaper_twilight_aura_1794530857370.jpg',
    gradientClass: 'from-slate-950 via-indigo-950 to-rose-950',
    isDarkSuggested: true,
  },
  {
    id: 'coastal-sunset',
    name: 'Coastal Horizon',
    subtitle: 'Our favorite ocean viewpoint flashback',
    imageUrl: '/src/assets/images/bestie_reels_poster_1794491515788.jpg',
    gradientClass: 'from-orange-100 via-rose-100 to-sky-100',
    isDarkSuggested: false,
  },
  {
    id: 'minimal-rose',
    name: 'Pure Minimal',
    subtitle: 'Soft airy canvas without photo backdrop',
    gradientClass: 'from-rose-50 via-white to-amber-50/40',
    isDarkSuggested: false,
  },
];
