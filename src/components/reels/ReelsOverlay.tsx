import { useState, useRef, useEffect, useCallback } from 'react';
import { X, Play, Pause, Volume2, VolumeX, Heart, MessageCircle, Share2, PlayCircle, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Database } from '@/integrations/supabase/types';

type PlaylistItem = Database['public']['Tables']['playlist_items']['Row'];

interface YouTubePlayer {
  destroy: () => void;
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
}

interface ReelsOverlayProps {
  items: PlaylistItem[];
  initialIndex: number;
  onClose: () => void;
  onPlayInMain: (item: PlaylistItem) => void;
}

const extractYouTubeId = (url: string): string | null => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|shorts\/|live\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

const extractInstagramReelId = (url: string): string | null => {
  const patterns = [
    /instagram\.com\/reel\/([A-Za-z0-9_-]+)/,
    /instagram\.com\/reels\/([A-Za-z0-9_-]+)/,
    /instagram\.com\/p\/([A-Za-z0-9_-]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

const detectPlatform = (url: string): 'youtube' | 'instagram' | 'unknown' => {
  if (extractYouTubeId(url)) return 'youtube';
  if (extractInstagramReelId(url)) return 'instagram';
  return 'unknown';
};

export const ReelsOverlay = ({ items, initialIndex, onClose, onPlayInMain }: ReelsOverlayProps) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [liked, setLiked] = useState<Set<number>>(new Set());
  const [showHeart, setShowHeart] = useState(false);
  const [progress, setProgress] = useState(0);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number>(0);
  const touchStartTime = useRef<number>(0);
  const lastTapTime = useRef<number>(0);
  const progressInterval = useRef<NodeJS.Timeout | null>(null);

  const currentItem = items[currentIndex];
  const platform = currentItem ? detectPlatform(currentItem.video_url) : 'unknown';
  const videoId = currentItem ? extractYouTubeId(currentItem.video_url) : null;
  const instagramId = currentItem ? extractInstagramReelId(currentItem.video_url) : null;
  const playerContainerId = 'reels-fullscreen-player';

  // Navigation
  const goToNext = useCallback(() => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsPlaying(true);
      setProgress(0);
    }
  }, [currentIndex, items.length]);

  const goToPrevious = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setIsPlaying(true);
      setProgress(0);
    }
  }, [currentIndex]);

  // Touch handling for swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartTime.current = Date.now();
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartY.current - touchEndY;
    const timeDiff = Date.now() - touchStartTime.current;
    
    // Quick swipe detection
    if (Math.abs(diff) > 50 && timeDiff < 300) {
      if (diff > 0) {
        goToNext();
      } else {
        goToPrevious();
      }
    }
  };

  // Double tap to like
  const handleTap = () => {
    const now = Date.now();
    if (now - lastTapTime.current < 300) {
      // Double tap - like
      setLiked(prev => {
        const newSet = new Set(prev);
        if (newSet.has(currentIndex)) {
          newSet.delete(currentIndex);
        } else {
          newSet.add(currentIndex);
          setShowHeart(true);
          setTimeout(() => setShowHeart(false), 800);
        }
        return newSet;
      });
    } else {
      // Single tap - toggle play/pause (only for YouTube)
      if (platform === 'youtube') {
        setIsPlaying(prev => !prev);
      }
    }
    lastTapTime.current = now;
  };

  // Progress tracking (only for YouTube)
  useEffect(() => {
    if (progressInterval.current) {
      clearInterval(progressInterval.current);
    }

    if (platform === 'youtube' && isPlaying && playerRef.current) {
      progressInterval.current = setInterval(() => {
        try {
          const current = playerRef.current?.getCurrentTime() || 0;
          const duration = playerRef.current?.getDuration() || 1;
          setProgress((current / duration) * 100);
        } catch {
          // Player not ready
        }
      }, 100);
    }

    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    };
  }, [isPlaying, currentIndex, platform]);

  // Initialize YouTube player
  useEffect(() => {
    if (platform !== 'youtube' || !videoId) return;

    const initPlayer = () => {
      if (playerRef.current) {
        playerRef.current.destroy();
      }

      const YT = (window as unknown as { YT?: { Player: new (id: string, opts: object) => YouTubePlayer; PlayerState: { ENDED: number; PLAYING: number } } }).YT;
      if (!YT) return;

      playerRef.current = new YT.Player(playerContainerId, {
        videoId,
        playerVars: {
          autoplay: 1,
          mute: isMuted ? 1 : 0,
          controls: 0,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          loop: 0,
        },
        events: {
          onStateChange: (event: { data: number }) => {
            if (event.data === YT.PlayerState.ENDED) {
              goToNext();
            }
            setIsPlaying(event.data === YT.PlayerState.PLAYING);
          },
        },
      });
    };

    const YT = (window as unknown as { YT?: { Player: new (id: string, opts: object) => YouTubePlayer } }).YT;
    if (YT && YT.Player) {
      initPlayer();
    } else {
      const checkYT = setInterval(() => {
        const YTCheck = (window as unknown as { YT?: { Player: new (id: string, opts: object) => YouTubePlayer } }).YT;
        if (YTCheck && YTCheck.Player) {
          clearInterval(checkYT);
          initPlayer();
        }
      }, 100);
      return () => clearInterval(checkYT);
    }

    return () => {
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [videoId, currentIndex, platform]);

  // Sync play/pause
  useEffect(() => {
    if (platform !== 'youtube' || !playerRef.current) return;
    try {
      if (isPlaying) {
        playerRef.current.playVideo();
      } else {
        playerRef.current.pauseVideo();
      }
    } catch {
      // Player not ready
    }
  }, [isPlaying, platform]);

  // Sync mute
  useEffect(() => {
    if (platform !== 'youtube' || !playerRef.current) return;
    try {
      if (isMuted) {
        playerRef.current.mute();
      } else {
        playerRef.current.unMute();
      }
    } catch {
      // Player not ready
    }
  }, [isMuted, platform]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowUp') goToPrevious();
      if (e.key === 'ArrowDown') goToNext();
      if (e.key === ' ' && platform === 'youtube') {
        e.preventDefault();
        setIsPlaying(prev => !prev);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, goToNext, goToPrevious, platform]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const handlePlayInMain = () => {
    if (currentItem) {
      onPlayInMain(currentItem);
      onClose();
    }
  };

  const openInstagramReel = () => {
    if (currentItem) {
      window.open(currentItem.video_url, '_blank');
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black"
      ref={containerRef}
    >
      {/* Progress bars at top */}
      <div className="absolute top-0 left-0 right-0 z-20 flex gap-1 p-2 px-4">
        {items.map((_, idx) => (
          <div 
            key={idx} 
            className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden"
          >
            <div 
              className="h-full bg-white rounded-full transition-all duration-100"
              style={{ 
                width: idx < currentIndex ? '100%' : 
                       idx === currentIndex ? (platform === 'instagram' ? '100%' : `${progress}%`) : '0%' 
              }}
            />
          </div>
        ))}
      </div>

      {/* Close button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-12 right-4 z-20 text-white hover:bg-white/20"
        onClick={onClose}
      >
        <X className="h-6 w-6" />
      </Button>

      {/* Video container */}
      <div 
        className="absolute inset-0 flex items-center justify-center"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={handleTap}
      >
        {platform === 'youtube' ? (
          <>
            <div 
              id={playerContainerId} 
              className="w-full h-full max-w-[100vh] aspect-[9/16]"
              style={{ pointerEvents: 'none' }}
            />

            {/* Thumbnail fallback */}
            {!isPlaying && videoId && (
              <div 
                className="absolute inset-0 bg-cover bg-center flex items-center justify-center"
                style={{ backgroundImage: `url(https://img.youtube.com/vi/${videoId}/maxresdefault.jpg)` }}
              >
                <div className="bg-black/40 rounded-full p-6">
                  <Play className="h-12 w-12 text-white fill-white" />
                </div>
              </div>
            )}
          </>
        ) : platform === 'instagram' && instagramId ? (
          /* Instagram Embed */
          <div className="w-full h-full flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md bg-black rounded-lg overflow-hidden">
              <iframe
                src={`https://www.instagram.com/reel/${instagramId}/embed`}
                className="w-full aspect-[9/16] border-0"
                allowFullScreen
                allow="autoplay; encrypted-media"
                title={currentItem?.video_title || 'Instagram Reel'}
              />
            </div>
            
            {/* Open in Instagram button */}
            <Button
              variant="outline"
              className="mt-4 bg-white/10 border-white/20 text-white hover:bg-white/20"
              onClick={(e) => {
                e.stopPropagation();
                openInstagramReel();
              }}
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Open in Instagram
            </Button>
          </div>
        ) : (
          <div className="text-white text-center">
            <p>Unsupported video format</p>
          </div>
        )}

        {/* Double-tap heart animation */}
        {showHeart && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Heart className="h-32 w-32 text-red-500 fill-red-500 animate-ping" />
          </div>
        )}
      </div>

      {/* Side action buttons */}
      <div className="absolute right-4 bottom-32 flex flex-col items-center gap-6 z-20">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setLiked(prev => {
              const newSet = new Set(prev);
              if (newSet.has(currentIndex)) {
                newSet.delete(currentIndex);
              } else {
                newSet.add(currentIndex);
              }
              return newSet;
            });
          }}
          className="flex flex-col items-center gap-1"
        >
          <div className={`p-2 rounded-full ${liked.has(currentIndex) ? 'text-red-500' : 'text-white'}`}>
            <Heart className={`h-8 w-8 ${liked.has(currentIndex) ? 'fill-red-500' : ''}`} />
          </div>
          <span className="text-white text-xs">Like</span>
        </button>

        <button 
          onClick={(e) => {
            e.stopPropagation();
            // Could open chat or comments
          }}
          className="flex flex-col items-center gap-1"
        >
          <div className="p-2 text-white">
            <MessageCircle className="h-8 w-8" />
          </div>
          <span className="text-white text-xs">Chat</span>
        </button>

        <button 
          onClick={(e) => {
            e.stopPropagation();
            if (currentItem) {
              navigator.share?.({
                title: currentItem.video_title,
                url: currentItem.video_url,
              });
            }
          }}
          className="flex flex-col items-center gap-1"
        >
          <div className="p-2 text-white">
            <Share2 className="h-8 w-8" />
          </div>
          <span className="text-white text-xs">Share</span>
        </button>

        {platform === 'youtube' && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              handlePlayInMain();
            }}
            className="flex flex-col items-center gap-1"
          >
            <div className="p-2 text-white">
              <PlayCircle className="h-8 w-8" />
            </div>
            <span className="text-white text-xs">Main</span>
          </button>
        )}

        {platform === 'instagram' && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              openInstagramReel();
            }}
            className="flex flex-col items-center gap-1"
          >
            <div className="p-2 text-white">
              <ExternalLink className="h-8 w-8" />
            </div>
            <span className="text-white text-xs">Open</span>
          </button>
        )}
      </div>

      {/* Bottom controls */}
      <div className="absolute bottom-4 left-4 right-20 z-20">
        {platform === 'youtube' && (
          <div className="flex items-center gap-3 mb-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={(e) => {
                e.stopPropagation();
                setIsPlaying(!isPlaying);
              }}
            >
              {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={(e) => {
                e.stopPropagation();
                setIsMuted(!isMuted);
              }}
            >
              {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
            </Button>
          </div>
        )}

        <div className="flex items-center gap-2">
          {platform === 'instagram' && (
            <span className="text-xs px-2 py-0.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded">Instagram</span>
          )}
          <p className="text-white font-medium text-sm line-clamp-2 drop-shadow-lg">
            {currentItem?.video_title}
          </p>
        </div>
        <p className="text-white/70 text-xs mt-1">
          Added by {currentItem?.added_by}
        </p>
      </div>

      {/* Swipe hint */}
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-white/50 text-xs">
        Swipe up/down to navigate • {currentIndex + 1}/{items.length}
      </div>
    </div>
  );
};
