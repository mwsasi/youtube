/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Search, 
  BookOpen, 
  Clock, 
  ChevronRight, 
  X, 
  Layout, 
  GraduationCap,
  Youtube,
  Menu,
  User,
  Share2,
  Copy,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import ReactPlayer from 'react-player';
const Player = ReactPlayer as any;
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { getChannelVideos, type Video } from './services/youtubeService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function VideoCard({ video, index, onSelect }: { video: Video, index: number, onSelect: (v: Video) => void }) {
  const [showPlayer, setShowPlayer] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const hoverTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const unmountTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (unmountTimeoutRef.current) {
      clearTimeout(unmountTimeoutRef.current);
      unmountTimeoutRef.current = null;
    }
    
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      setShowPlayer(true);
      // Don't set isPlaying immediately, wait for onReady
    }, 600);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }

    // First stop playing, then unmount after a delay to let the promise settle
    setIsPlaying(false);
    
    unmountTimeoutRef.current = setTimeout(() => {
      setShowPlayer(false);
    }, 800);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      if (unmountTimeoutRef.current) clearTimeout(unmountTimeoutRef.current);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="group"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div 
        className="glass-card rounded-3xl overflow-hidden h-full flex flex-col cursor-pointer"
        onClick={() => onSelect(video)}
      >
        <div className="relative aspect-video overflow-hidden bg-slate-900">
          <AnimatePresence>
            {showPlayer ? (
              <motion.div 
                key="player"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0"
              >
                <Player
                  url={`https://www.youtube.com/watch?v=${video.id}`}
                  width="100%"
                  height="100%"
                  playing={true}
                  muted={true}
                  controls={false}
                  config={{
                    youtube: {
                      playerVars: { 
                        showinfo: 0, 
                        rel: 0, 
                        modestbranding: 1, 
                        autoplay: 1,
                        playsinline: 1,
                        origin: typeof window !== 'undefined' ? window.location.origin : ''
                      }
                    }
                  }}
                />
                {/* Transparent overlay to capture clicks since the iframe swallows them */}
                <div className="absolute inset-0 z-10" />
              </motion.div>
            ) : (
              <motion.img 
                key="thumbnail"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                src={video.thumbnail} 
                alt={video.title}
                className="w-full h-full object-cover group-hover:scale-125 transition-transform duration-700 ease-out"
                referrerPolicy="no-referrer"
              />
            )}
          </AnimatePresence>
          
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center pointer-events-none">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/40 shadow-2xl scale-75 group-hover:scale-100 transition-transform duration-500 ease-out">
              <Play className="text-white fill-white ml-1" size={28} />
            </div>
          </div>
          <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold rounded-lg z-10">
            {video.duration}
          </div>
        </div>
        
        <div className="p-6 flex-1 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-md uppercase tracking-wider">
              {video.category}
            </span>
          </div>
          <h3 className="font-display font-bold text-xl text-slate-900 mb-2 group-hover:text-emerald-600 transition-colors">
            {video.title}
          </h3>
          <p className="text-sm text-slate-500 line-clamp-2 mb-6">
            {video.description}
          </p>
          
          <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
              <Youtube size={14} />
              <span>Tamilaakal</span>
            </div>
            <div className="flex items-center gap-1 text-emerald-500 text-sm font-bold">
              Watch Now <ChevronRight size={16} />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function VideoCardSkeleton() {
  return (
    <div className="glass-card rounded-3xl overflow-hidden h-full flex flex-col animate-pulse">
      <div className="aspect-video bg-slate-200" />
      <div className="p-6 flex-1 flex flex-col">
        <div className="w-20 h-4 bg-slate-200 rounded mb-3" />
        <div className="w-full h-6 bg-slate-200 rounded mb-2" />
        <div className="w-3/4 h-6 bg-slate-200 rounded mb-4" />
        <div className="w-full h-4 bg-slate-100 rounded mb-1" />
        <div className="w-5/6 h-4 bg-slate-100 rounded mb-6" />
        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
          <div className="w-24 h-4 bg-slate-100 rounded" />
          <div className="w-16 h-4 bg-slate-100 rounded" />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalPlaying, setIsModalPlaying] = useState(false);
  const [isVideoEnded, setIsVideoEnded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  const handleSelectVideo = (video: Video) => {
    setSelectedVideo(video);
    setIsModalOpen(true);
    setIsModalPlaying(true);
    setIsVideoEnded(false);
  };

  const handleCloseModal = () => {
    setIsModalPlaying(false);
    setIsModalOpen(false);
    // Delay clearing the selected video to allow exit animation and prevent player interruption
    setTimeout(() => {
      setSelectedVideo(null);
      setIsVideoEnded(false);
    }, 800);
  };

  const getNextVideo = () => {
    if (!selectedVideo) return null;
    const currentIndex = videos.findIndex(v => v.id === selectedVideo.id);
    if (currentIndex === -1 || currentIndex === videos.length - 1) return videos[0];
    return videos[currentIndex + 1];
  };

  const nextVideo = getNextVideo();

  const loadVideos = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getChannelVideos();
      
      if ((data as any).error) {
        setError({ 
          message: (data as any).error, 
          code: (data as any).code 
        });
        setVideos([]);
      } else {
        setVideos(data);
      }
    } catch (err: any) {
      setError({ message: err.message || "Failed to load videos" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVideos();
  }, []);

  const categories = ['All', ...new Set(videos.map(v => v.category))];

  const filteredVideos = videos.filter(video => {
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         video.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || video.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen pb-20">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 w-full px-4 py-4">
        <div className="max-w-7xl mx-auto glass rounded-2xl px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
              <GraduationCap size={24} />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-slate-800">
              Tamilaakal<span className="text-emerald-500">Courses</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#" className="hover:text-emerald-500 transition-colors">Courses</a>
            <a href="#" className="hover:text-emerald-500 transition-colors">Community</a>
            <a href="#" className="hover:text-emerald-500 transition-colors">About</a>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-600 hover:bg-emerald-50 rounded-full transition-colors">
              <User size={20} />
            </button>
            <button className="md:hidden p-2 text-slate-600">
              <Menu size={20} />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="px-4 pt-8 pb-12">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              New Courses Available
            </div>
            <h1 className="font-display text-5xl md:text-6xl font-bold text-slate-900 leading-[1.1] mb-6">
              Master Your Skills with <span className="text-emerald-500">Tamilaakal</span>
            </h1>
            <p className="text-lg text-slate-600 mb-8 max-w-lg leading-relaxed">
              Access premium educational content in Tamil. From basics to advanced concepts, 
              learn at your own pace with our curated video lessons.
            </p>
            <div className="flex flex-wrap gap-4">
              <button className="px-8 py-4 bg-emerald-500 text-white rounded-2xl font-bold shadow-xl shadow-emerald-500/20 hover:bg-emerald-600 transition-all hover:scale-105 active:scale-95">
                Start Learning
              </button>
              <button className="px-8 py-4 glass text-slate-700 rounded-2xl font-bold hover:bg-white transition-all">
                View Channel
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="aspect-video glass-green rounded-3xl overflow-hidden relative group cursor-pointer shadow-2xl">
              <img 
                src="https://picsum.photos/seed/education/800/450" 
                alt="Featured" 
                className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-20 h-20 bg-white/30 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/50 group-hover:scale-110 transition-transform shadow-xl">
                  <Play className="text-white fill-white ml-1" size={32} />
                </div>
              </div>
            </div>
            {/* Decorative elements */}
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-emerald-400/20 rounded-full blur-2xl" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl" />
          </motion.div>
        </div>
      </header>

      {/* Search & Filters */}
      <section className="px-4 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input 
                type="text"
                placeholder="Search for courses..."
                className="w-full pl-12 pr-4 py-4 glass rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-2 w-full md:w-auto no-scrollbar">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "px-6 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all",
                    activeCategory === cat 
                      ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" 
                      : "glass text-slate-600 hover:bg-white"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className="glass-green border-emerald-500/30 p-8 rounded-3xl text-center mb-12">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
                {error.code === 'QUOTA_EXCEEDED' ? (
                  <Clock size={32} />
                ) : error.code === 'INVALID_KEY' || error.code === 'ACCESS_FORBIDDEN' || error.code === 'RESTRICTED_KEY' ? (
                  <X size={32} />
                ) : error.code === 'CHANNEL_NOT_FOUND' || error.code === 'NOT_FOUND' ? (
                  <Search size={32} />
                ) : (
                  <Youtube size={32} />
                )}
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                {error.code === 'QUOTA_EXCEEDED' ? 'Daily Limit Reached' : 
                 error.code === 'INVALID_KEY' ? 'Invalid API Key' : 
                 error.code === 'ACCESS_FORBIDDEN' ? 'Access Denied' : 
                 error.code === 'RESTRICTED_KEY' ? 'API Key Restricted' :
                 error.code === 'CHANNEL_NOT_FOUND' ? 'Channel Not Found' :
                 error.code === 'NOT_FOUND' ? 'Resource Not Found' :
                 'Connection Issue'}
              </h3>
              <p className="text-slate-600 mb-6 max-w-md mx-auto">
                {error.message}
              </p>
              <div className="flex flex-col items-center gap-4">
                {error.code === 'INVALID_KEY' || error.code === 'MISSING_KEY' ? (
                  <p className="text-xs text-slate-500 bg-white/50 px-4 py-2 rounded-lg">
                    Tip: Ensure <strong>YOUTUBE_API_KEY</strong> is set correctly in the Secrets panel.
                  </p>
                ) : error.code === 'ACCESS_FORBIDDEN' ? (
                  <p className="text-xs text-slate-500 bg-white/50 px-4 py-2 rounded-lg">
                    Tip: Enable the <strong>YouTube Data API v3</strong> in your Google Cloud Console.
                  </p>
                ) : error.code === 'RESTRICTED_KEY' ? (
                  <p className="text-xs text-slate-500 bg-white/50 px-4 py-2 rounded-lg">
                    Tip: Remove IP/Referrer restrictions from your API key in Google Cloud Console.
                  </p>
                ) : error.code === 'CHANNEL_NOT_FOUND' ? (
                  <p className="text-xs text-slate-500 bg-white/50 px-4 py-2 rounded-lg">
                    Tip: Check if the YouTube handle <strong>@mwsasi</strong> is correct.
                  </p>
                ) : null}
                <div className="flex gap-4">
                  <button 
                    onClick={() => loadVideos()}
                    className="px-6 py-2 bg-emerald-500 text-white rounded-xl font-bold shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all"
                  >
                    Try Again
                  </button>
                  <button 
                    onClick={() => window.location.reload()}
                    className="px-6 py-2 glass text-slate-700 rounded-xl font-bold hover:bg-white transition-all"
                  >
                    Reload Page
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Video Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <VideoCardSkeleton key={i} />
              ))
            ) : filteredVideos.length > 0 ? (
              filteredVideos.map((video, index) => (
                <VideoCard 
                  key={video.id} 
                  video={video} 
                  index={index} 
                  onSelect={handleSelectVideo} 
                />
              ))
            ) : (
              <div className="col-span-full py-20 text-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                  <Search size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-900">No courses found</h3>
                <p className="text-slate-500">Try adjusting your search or category filters.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Video Modal */}
      <AnimatePresence>
        {isModalOpen && selectedVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
          >
            <div 
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={handleCloseModal}
            />
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-5xl glass rounded-[2.5rem] overflow-hidden shadow-2xl"
            >
              <button 
                onClick={handleCloseModal}
                className="absolute top-6 right-6 z-10 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-md transition-colors"
              >
                <X size={24} />
              </button>
              
              <div className="grid lg:grid-cols-3">
                <div 
                  className="lg:col-span-2 bg-black aspect-video relative outline-none"
                  tabIndex={-1}
                  onFocus={(e) => e.currentTarget.focus()}
                  ref={(el) => {
                    if (el && isModalPlaying) el.focus();
                  }}
                >
                  <Player
                    url={`https://www.youtube.com/watch?v=${selectedVideo.id}`}
                    width="100%"
                    height="100%"
                    controls={!isVideoEnded}
                    playing={isModalPlaying && !isVideoEnded}
                    onEnded={() => setIsVideoEnded(true)}
                    config={{
                      youtube: {
                        playerVars: { 
                          autoplay: 1,
                          playsinline: 1,
                          origin: typeof window !== 'undefined' ? window.location.origin : ''
                        }
                      }
                    }}
                  />

                  {/* End Screen Overlay */}
                  <AnimatePresence>
                    {isVideoEnded && nextVideo && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-20 bg-slate-900/90 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center"
                      >
                        <div className="mb-6">
                          <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest mb-2 block">Up Next</span>
                          <h3 className="text-white text-2xl font-bold max-w-md line-clamp-2">{nextVideo.title}</h3>
                        </div>
                        
                        <div className="relative group cursor-pointer mb-8" onClick={() => handleSelectVideo(nextVideo)}>
                          <img 
                            src={nextVideo.thumbnail} 
                            alt={nextVideo.title} 
                            className="w-64 aspect-video object-cover rounded-2xl border border-white/10 group-hover:border-emerald-500/50 transition-colors"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-transform">
                              <Play fill="white" size={20} className="ml-1" />
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-4">
                          <button 
                            onClick={() => handleSelectVideo(nextVideo)}
                            className="px-8 py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-all"
                          >
                            Play Now
                          </button>
                          <button 
                            onClick={() => setIsVideoEnded(false)}
                            className="px-8 py-3 bg-white/10 text-white rounded-xl font-bold hover:bg-white/20 transition-all"
                          >
                            Replay
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                <div className="p-8 lg:p-10 flex flex-col h-full overflow-y-auto max-h-[500px] lg:max-h-none">
                  <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full uppercase tracking-wider">
                        {selectedVideo.category}
                      </span>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(`https://www.youtube.com/watch?v=${selectedVideo.id}`);
                            alert('Link copied to clipboard!');
                          }}
                          className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-emerald-500 transition-colors"
                          title="Copy Link"
                        >
                          <Copy size={18} />
                        </button>
                        <button className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-emerald-500 transition-colors" title="Share">
                          <Share2 size={18} />
                        </button>
                      </div>
                    </div>
                    
                    <h2 className="font-display text-2xl font-bold text-slate-900 mb-4 leading-tight">
                      {selectedVideo.title}
                    </h2>
                    
                    <div className="flex items-center gap-6 text-slate-500 text-sm mb-8 pb-6 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-600">
                          <Clock size={14} />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] uppercase font-bold text-slate-400 leading-none mb-1">Duration</span>
                          <span className="font-bold text-slate-700">{selectedVideo.duration}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-600">
                          <BookOpen size={14} />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] uppercase font-bold text-slate-400 leading-none mb-1">Type</span>
                          <span className="font-bold text-slate-700">Full Lesson</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 mb-8">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">About this course</h4>
                      <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-wrap">
                        {selectedVideo.description}
                      </p>
                    </div>

                    {/* Up Next List */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Up Next</h4>
                      <div className="space-y-3">
                        {videos.filter(v => v.id !== selectedVideo.id).slice(0, 3).map(video => (
                          <div 
                            key={video.id}
                            onClick={() => handleSelectVideo(video)}
                            className="flex gap-3 p-2 rounded-xl hover:bg-slate-50 cursor-pointer group transition-colors border border-transparent hover:border-slate-100"
                          >
                            <div className="relative w-24 aspect-video rounded-lg overflow-hidden flex-shrink-0">
                              <img 
                                src={video.thumbnail} 
                                alt={video.title} 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Play size={12} className="text-white fill-white" />
                              </div>
                            </div>
                            <div className="flex flex-col justify-center">
                              <h5 className="text-xs font-bold text-slate-900 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                                {video.title}
                              </h5>
                              <span className="text-[10px] text-slate-400 font-medium mt-1">{video.duration}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-auto pt-6 space-y-3">
                    <button className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all flex items-center justify-center gap-2">
                      <CheckCircle2 size={20} />
                      Mark as Completed
                    </button>
                    <button 
                      onClick={handleCloseModal}
                      className="w-full py-4 bg-slate-50 text-slate-600 rounded-2xl font-bold hover:bg-slate-100 transition-all"
                    >
                      Close Player
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="mt-20 px-4 py-12 border-t border-slate-200">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white">
              <GraduationCap size={18} />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-slate-800">
              Tamilaakal<span className="text-emerald-500">Courses</span>
            </span>
          </div>
          
          <p className="text-slate-500 text-sm">
            © 2026 Tamilaakal. All rights reserved.
          </p>
          
          <div className="flex items-center gap-6">
            <a href="#" className="text-slate-400 hover:text-emerald-500 transition-colors"><Youtube size={20} /></a>
            <a href="#" className="text-slate-400 hover:text-emerald-500 transition-colors"><Layout size={20} /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
