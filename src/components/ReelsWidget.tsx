import { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronUp, ChevronDown, Play, Pause, Volume2, VolumeX, Film } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Database } from '@/integrations/supabase/types';

type PlaylistItem = Database['public']['Tables']['playlist_items']['Row'];

interface YouTubePlayer {
  destroy: () => void;
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
}

interface ReelsWidgetProps {
  items: PlaylistItem[];
  onPlayInMain: (item: PlaylistItem) => void;
}

// Extract YouTube video ID from various URL formats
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

export const ReelsWidget = ({ items, onPlayInMain }: ReelsWidgetProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const playerContainerId = 'reels-player';

  const currentItem = items[currentIndex];
  const videoId = currentItem ? extractYouTubeId(currentItem.video_url) : null;

  // Navigate to next/previous video
  const goToNext = useCallback(() => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsPlaying(true);
    }
  }, [currentIndex, items.length]);

  const goToPrevious = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setIsPlaying(true);
    }
  }, [currentIndex]);

  // Handle swipe gestures
  const touchStartY = useRef<number>(0);
  
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartY.current - touchEndY;
    
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goToNext();
      } else {
        goToPrevious();
      }
    }
  };

  // Initialize YouTube player
  useEffect(() => {
    if (!videoId) return;

    const initPlayer = () => {
      if (playerRef.current) {
        playerRef.current.destroy();
      }

      const YT = (window as unknown as { YT?: { Player: new (id: string, opts: object) => YouTubePlayer; PlayerState: { ENDED: number; PLAYING: number } } }).YT;
      if (!YT) return;

      playerRef.current = new YT.Player(playerContainerId, {
        videoId,
        playerVars: {
          autoplay: isPlaying ? 1 : 0,
          mute: isMuted ? 1 : 0,
          controls: 0,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          loop: 1,
          playlist: videoId,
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
  }, [videoId, currentIndex]);

  // Sync play/pause state
  useEffect(() => {
    if (!playerRef.current) return;
    
    try {
      if (isPlaying) {
        playerRef.current.playVideo();
      } else {
        playerRef.current.pauseVideo();
      }
    } catch {
      // Player not ready
    }
  }, [isPlaying]);

  // Sync mute state
  useEffect(() => {
    if (!playerRef.current) return;
    
    try {
      if (isMuted) {
        playerRef.current.mute();
      } else {
        playerRef.current.unMute();
      }
    } catch {
      // Player not ready
    }
  }, [isMuted]);

  if (items.length === 0) {
    return (
      <div className="bg-card/40 backdrop-blur-md border border-border/50 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Film className="h-5 w-5" />
          <h3 className="font-semibold">Reels</h3>
        </div>
        <div className="aspect-[9/16] max-h-[300px] bg-muted/50 flex items-center justify-center text-muted-foreground text-sm">
          <div className="text-center">
            <Film className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>Add videos to playlist to see reels</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card/40 backdrop-blur-md border border-border/50">
      <div className="p-3 border-b border-border/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Film className="h-5 w-5" />
          <h3 className="font-semibold">Reels</h3>
          <span className="text-sm text-muted-foreground">
            {currentIndex + 1}/{items.length}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => currentItem && onPlayInMain(currentItem)}
          className="text-xs"
        >
          <Play className="h-3 w-3 mr-1" />
          Play in Main
        </Button>
      </div>

      <div
        ref={containerRef}
        className="relative aspect-[9/16] max-h-[350px] bg-background overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* YouTube Player */}
        <div id={playerContainerId} className="absolute inset-0 w-full h-full" />

        {/* Thumbnail overlay when paused */}
        {!isPlaying && videoId && (
          <div 
            className="absolute inset-0 bg-cover bg-center cursor-pointer"
            style={{ backgroundImage: `url(https://img.youtube.com/vi/${videoId}/maxresdefault.jpg)` }}
            onClick={() => setIsPlaying(true)}
          >
            <div className="absolute inset-0 bg-background/30 flex items-center justify-center">
              <div className="bg-background/80 rounded-full p-4">
                <Play className="h-8 w-8 fill-current" />
              </div>
            </div>
          </div>
        )}

        {/* Navigation arrows */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex flex-col gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 bg-background/50 hover:bg-background/70 backdrop-blur-sm"
            onClick={goToPrevious}
            disabled={currentIndex === 0}
          >
            <ChevronUp className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 bg-background/50 hover:bg-background/70 backdrop-blur-sm"
            onClick={goToNext}
            disabled={currentIndex === items.length - 1}
          >
            <ChevronDown className="h-5 w-5" />
          </Button>
        </div>

        {/* Controls */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 bg-background/50 hover:bg-background/70 backdrop-blur-sm"
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 bg-background/50 hover:bg-background/70 backdrop-blur-sm"
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </Button>
        </div>

        {/* Video info overlay */}
        <div className="absolute bottom-14 left-2 right-12 pointer-events-none">
          <p className="text-sm font-medium text-foreground drop-shadow-lg line-clamp-2 bg-background/50 backdrop-blur-sm p-2 rounded">
            {currentItem?.video_title}
          </p>
        </div>

        {/* Progress dots */}
        <div className="absolute top-2 left-2 right-2 flex gap-1">
          {items.slice(0, 10).map((_, idx) => (
            <div
              key={idx}
              className={`flex-1 h-1 rounded-full transition-colors ${
                idx === currentIndex ? 'bg-primary' : 'bg-muted/50'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
