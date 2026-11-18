import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Image as ImageIcon,
  Plus,
  Heart,
  Calendar,
  MapPin,
  Play,
  X,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Music,
} from 'lucide-react';
import { SharedAlbum, AlbumPhoto } from '../../types';
import { playHeartSound } from '../../utils/audio';

const THEME_COLORS = [
  { label: 'Sunset Warmth', value: 'from-amber-400 to-rose-500' },
  { label: 'Berry Dream', value: 'from-rose-500 to-purple-600' },
  { label: 'Ocean Breeze', value: 'from-sky-400 to-indigo-600' },
  { label: 'Matcha Forest', value: 'from-emerald-400 to-teal-600' },
];

export const SharedAlbums: React.FC = () => {
  const {
    albums,
    createAlbum,
    addPhotoToAlbum,
    togglePhotoFavorite,
    currentUser,
  } = useApp();

  const [selectedAlbumId, setSelectedAlbumId] = useState<string>(albums[0]?.id || '');
  const selectedAlbum = albums.find(a => a.id === selectedAlbumId) || albums[0] || null;
  const selectedPhotos = Array.isArray(selectedAlbum?.photos) ? selectedAlbum.photos : [];
  const [activePhoto, setActivePhoto] = useState<AlbumPhoto | null>(null);
  const [isCreateAlbumOpen, setIsCreateAlbumOpen] = useState(false);
  const [isAddPhotoOpen, setIsAddPhotoOpen] = useState(false);
  const [isSlideshowOpen, setIsSlideshowOpen] = useState(false);
  const [slideshowIndex, setSlideshowIndex] = useState(0);

  // New Album Form State
  const [newAlbumTitle, setNewAlbumTitle] = useState('');
  const [newAlbumDesc, setNewAlbumDesc] = useState('');
  const [newAlbumColor, setNewAlbumColor] = useState(THEME_COLORS[0].value);
  const [newAlbumCover, setNewAlbumCover] = useState('/src/assets/images/album_roadtrip_cover_1794491516132.jpg');

  // New Photo Form State
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newPhotoLocation, setNewPhotoLocation] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('/src/assets/images/bestie_duo_avatar_1_1794491514295.jpg');

  const fileInputAlbumRef = useRef<HTMLInputElement>(null);
  const fileInputPhotoRef = useRef<HTMLInputElement>(null);

  const handleCreateAlbumSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlbumTitle.trim()) return;

    createAlbum(newAlbumTitle.trim(), newAlbumDesc.trim(), newAlbumCover, newAlbumColor);
    setNewAlbumTitle('');
    setNewAlbumDesc('');
    setIsCreateAlbumOpen(false);
  };

  const handleAddPhotoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAlbum || !newPhotoUrl) return;

    addPhotoToAlbum(selectedAlbum.id, {
      url: newPhotoUrl,
      caption: newPhotoCaption.trim() || 'Unforgettable bestie memory! 📸',
      location: newPhotoLocation.trim() || 'Together',
    });
    setNewPhotoCaption('');
    setNewPhotoLocation('');
    setIsAddPhotoOpen(false);
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setter(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Slideshow advance
  const handleNextSlide = () => {
    if (selectedPhotos.length === 0) return;
    setSlideshowIndex(prev => (prev + 1) % selectedPhotos.length);
  };

  const handlePrevSlide = () => {
    if (selectedPhotos.length === 0) return;
    setSlideshowIndex(prev => (prev - 1 + selectedPhotos.length) % selectedPhotos.length);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-rose-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white font-display">
              Customizable Shared Photo Albums
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Collaborative scrapbook for our favorite trips, diner runs & polaroid moments
          </p>
        </div>

        <div className="flex items-center gap-2">
          {selectedAlbum && selectedPhotos.length > 0 && (
            <button
              onClick={() => {
                setSlideshowIndex(0);
                setIsSlideshowOpen(true);
              }}
              className="px-3 py-2 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Play Memory Recap</span>
            </button>
          )}

          <button
            onClick={() => setIsCreateAlbumOpen(true)}
            className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Album</span>
          </button>
        </div>
      </div>

      {/* Album Selector Carousel / Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {albums.map(album => {
          const isSelected = selectedAlbum?.id === album.id;
          const albumPhotos = Array.isArray(album.photos) ? album.photos : [];
          return (
            <div
              key={album.id}
              onClick={() => setSelectedAlbumId(album.id)}
              className={`relative rounded-3xl overflow-hidden border cursor-pointer transition-all duration-300 group ${
                isSelected
                  ? 'border-rose-500 ring-2 ring-rose-400/30 shadow-lg -translate-y-0.5'
                  : 'border-slate-200 dark:border-slate-800 hover:border-rose-300'
              }`}
            >
              <div className="aspect-16/10 w-full relative overflow-hidden bg-slate-900">
                <img
                  src={album.coverUrl}
                  alt={album.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div
                  className={`absolute inset-0 bg-gradient-to-t ${album.themeColor} opacity-30 mix-blend-overlay`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-rose-300">
                    {album.createdAt} · {albumPhotos.length} memories
                  </span>
                  <h3 className="text-sm font-bold truncate mt-0.5">{album.title}</h3>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Album Detail View */}
      {selectedAlbum && (
        <div className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white/70 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm space-y-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                {selectedAlbum.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {selectedAlbum.description}
              </p>
            </div>

            <button
              onClick={() => setIsAddPhotoOpen(true)}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Memory</span>
            </button>
          </div>

          {/* Photos Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {selectedPhotos.map(photo => (
              <div
                key={photo.id}
                onClick={() => setActivePhoto(photo)}
                className="bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:shadow-md transition-all group"
              >
                {/* Polaroid Frame */}
                <div className="aspect-square rounded-xl overflow-hidden relative bg-slate-900">
                  <img
                    src={photo.url}
                    alt={photo.caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      togglePhotoFavorite(selectedAlbum.id, photo.id);
                    }}
                    className={`absolute top-2 right-2 p-1.5 rounded-full backdrop-blur-md transition-transform active:scale-125 ${
                      photo.favorited
                        ? 'bg-rose-600 text-white'
                        : 'bg-black/40 text-white hover:bg-black/60'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${photo.favorited ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* Caption & Metadata */}
                <div className="pt-2 px-1">
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200 line-clamp-2">
                    {photo.caption}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5">
                    <span>By {photo.addedBy === 'alex' ? 'Alex' : 'Maya'}</span>
                    <span>{photo.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {activePhoto && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-2xl w-full bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl">
            <button
              onClick={() => setActivePhoto(null)}
              className="absolute top-3 right-3 z-20 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="max-h-[65vh] overflow-hidden bg-slate-950 flex items-center justify-center">
              <img
                src={activePhoto.url}
                alt={activePhoto.caption}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] w-auto object-contain"
              />
            </div>

            <div className="p-4 sm:p-6 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400 font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Added by {activePhoto.addedBy === 'alex' ? 'Alex' : 'Maya'}</span>
                  {activePhoto.location && (
                    <>
                      <span>·</span>
                      <span className="flex items-center gap-1 text-slate-500 font-normal">
                        <MapPin className="w-3 h-3" />
                        {activePhoto.location}
                      </span>
                    </>
                  )}
                </div>
                <span className="text-xs text-slate-400">{activePhoto.date}</span>
              </div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                {activePhoto.caption}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Memory Slideshow Recap Modal */}
      {isSlideshowOpen && selectedAlbum && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-8 text-white">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-rose-300">
                Memory Recap · {selectedAlbum.title}
              </span>
            </div>
            <button
              onClick={() => setIsSlideshowOpen(false)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Slide */}
          {selectedPhotos[slideshowIndex] && (
            <div className="max-w-2xl mx-auto text-center space-y-4 my-auto">
              <div className="relative aspect-4/3 max-h-[60vh] rounded-3xl overflow-hidden shadow-2xl mx-auto border border-white/20 animate-fade-in">
                <img
                  src={selectedPhotos[slideshowIndex].url}
                  alt="Recap"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-102"
                />
              </div>
              <p className="text-lg font-bold font-display text-white">
                &ldquo;{selectedPhotos[slideshowIndex].caption}&rdquo;
              </p>
              <p className="text-xs text-rose-300">
                {selectedPhotos[slideshowIndex].date} · {selectedPhotos[slideshowIndex].location}
              </p>
            </div>
          )}

          {/* Bottom navigation */}
          <div className="flex items-center justify-between max-w-md mx-auto w-full">
            <button
              onClick={handlePrevSlide}
              className="p-3 rounded-full bg-white/15 hover:bg-white/25 text-white"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-xs font-mono-numbers text-white/70">
              {slideshowIndex + 1} / {selectedPhotos.length}
            </span>
            <button
              onClick={handleNextSlide}
              className="p-3 rounded-full bg-white/15 hover:bg-white/25 text-white"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Create Album Modal */}
      {isCreateAlbumOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-rose-100 dark:border-slate-800 rounded-3xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                Create Shared Album
              </h3>
              <button
                onClick={() => setIsCreateAlbumOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAlbumSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Album Title
                </label>
                <input
                  type="text"
                  required
                  value={newAlbumTitle}
                  onChange={e => setNewAlbumTitle(e.target.value)}
                  placeholder="e.g., Summer Getaways 2026"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={newAlbumDesc}
                  onChange={e => setNewAlbumDesc(e.target.value)}
                  placeholder="Short note about these memories..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Theme Palette
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {THEME_COLORS.map(c => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setNewAlbumColor(c.value)}
                      className={`p-2 rounded-xl text-xs font-medium border text-left flex items-center justify-between ${
                        newAlbumColor === c.value
                          ? 'border-rose-500 ring-2 ring-rose-200'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <span>{c.label}</span>
                      <div className={`w-3.5 h-3.5 rounded-full bg-gradient-to-r ${c.value}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Cover Photo
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={newAlbumCover}
                    alt="Cover"
                    className="w-16 h-12 object-cover rounded-lg border"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputAlbumRef.current?.click()}
                    className="text-xs font-semibold text-rose-600 hover:underline"
                  >
                    Upload Custom Cover
                  </button>
                  <input
                    ref={fileInputAlbumRef}
                    type="file"
                    accept="image/*"
                    onChange={e => handleFileUpload(e, setNewAlbumCover)}
                    className="hidden"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow transition-all active:scale-98"
              >
                Create Album
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Photo to Album Modal */}
      {isAddPhotoOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-rose-100 dark:border-slate-800 rounded-3xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                Add Photo to {selectedAlbum?.title}
              </h3>
              <button
                onClick={() => setIsAddPhotoOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddPhotoSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Photo
                </label>
                <div className="relative aspect-4/3 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <img
                    src={newPhotoUrl}
                    alt="Memory"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputPhotoRef.current?.click()}
                    className="absolute bottom-2 right-2 px-3 py-1.5 bg-black/60 text-white text-xs font-medium rounded-lg backdrop-blur-sm"
                  >
                    Change Image
                  </button>
                  <input
                    ref={fileInputPhotoRef}
                    type="file"
                    accept="image/*"
                    onChange={e => handleFileUpload(e, setNewPhotoUrl)}
                    className="hidden"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Memory Caption
                </label>
                <input
                  type="text"
                  value={newPhotoCaption}
                  onChange={e => setNewPhotoCaption(e.target.value)}
                  placeholder="What was happening in this moment?"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Location (Optional)
                </label>
                <input
                  type="text"
                  value={newPhotoLocation}
                  onChange={e => setNewPhotoLocation(e.target.value)}
                  placeholder="e.g. Big Sur Scenic Overlook"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow transition-all active:scale-98"
              >
                Save to Album
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
