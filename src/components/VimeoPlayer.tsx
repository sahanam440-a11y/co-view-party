import { useEffect, useRef, useState, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Maximize, Minimize, RotateCcw, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useIsMobile } from '@/hooks/use-mobile';

interface VimeoPlayerProps {
  videoUrl: string | null;
  videoTitle: string | null;
  playbackState: string;
  playbackPosition: number;
  onPlaybackChange: (state: string, position: number) => void;
  onNextVideo: () => void;
}

// Extract Vimeo video ID from various URL formats
export const extractVimeoId = (input: string): string | null => {
  const trimmed = input.trim();

  // Raw video id (just numbers)
  if (/^\d+$/.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);

    // vimeo.com/<id> or vimeo.com/video/<id>
    if (url.hostname.includes('vimeo.com')) {
      const parts = url.pathname.split('/').filter(Boolean);
      // Handle /video/<id> format
      if (parts[0] === 'video' && parts[1]) {
        return parts[1].match(/^\d+/)?.[0] || null;
      }
      // Handle /<id> format
      if (parts[0]) {
        return parts[0].match(/^\d+/)?.[0] || null;
      }
    }

    // player.vimeo.com/video/<id>
    if (url.hostname.includes('player.vimeo.com')) {
      const parts = url.pathname.split('/').filter(Boolean);
      if (parts[0] === 'video' && parts[1]) {
        return parts[1].match(/^\d+/)?.[0] || null;
      }
    }
  } catch {
    // Not a URL
  }

  // Fallback regex
  const match = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return match?.[1] || null;
};

export const VimeoPlayer = ({
  videoUrl,
  videoTitle,
  playbackState,
  playbackPosition,
  onPlaybackChange,
  onNextVideo,
}: VimeoPlayerProps) => {
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const isMobile = useIsMobile();

  const [isReady, setIsReady] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showFullscreenControls, setShowFullscreenControls] = useState(true);

  const isSeekingRef = useRef(false);
  const isSyncingRef = useRef(false);
  const hideControlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const videoId = videoUrl ? extractVimeoId(videoUrl) : null;

  // Load Vimeo Player SDK
  useEffect(() => {
    if ((window as any).Vimeo?.Player) return;

    const existing = document.querySelector('script[src*="player.vimeo.com/api"]');
    if (existing) return;

    const tag = document.createElement('script');
    tag.src = 'https://player.vimeo.com/api/player.js';
    tag.async = true;
    document.head.appendChild(tag);
  }, []);

  // Initialize player
  useEffect(() => {
    if (!videoId) return;

    setIsReady(false);

    const initPlayer = () => {
      if (!iframeRef.current || !(window as any).Vimeo?.Player) {
        setTimeout(initPlayer, 100);
        return;
      }

      if (playerRef.current) {
        playerRef.current.destroy();
      }

      const player = new (window as any).Vimeo.Player(iframeRef.current);
      playerRef.current = player;

      player.ready().then(() => {
        setIsReady(true);
        player.getDuration().then((dur: number) => setDuration(dur));
        player.setVolume(volume / 100);
      });

      player.on('play', () => {
        if (!isSeekingRef.current && !isSyncingRef.current) {
          player.getCurrentTime().then((time: number) => {
            onPlaybackChange('playing', time);
          });
        }
      });

      player.on('pause', () => {
        if (!isSeekingRef.current && !isSyncingRef.current) {
          player.getCurrentTime().then((time: number) => {
            onPlaybackChange('paused', time);
          });
        }
      });

      player.on('ended', () => {
        onNextVideo();
      });

      player.on('timeupdate', (data: { seconds: number; duration: number }) => {
        setCurrentTime(data.seconds);
        setDuration(data.duration);
      });
    };

    if ((window as any).Vimeo?.Player) {
      initPlayer();
    } else {
      const checkInterval = setInterval(() => {
        if ((window as any).Vimeo?.Player) {
          clearInterval(checkInterval);
          initPlayer();
        }
      }, 100);
      return () => clearInterval(checkInterval);
    }

    return () => {
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [videoId, volume, onPlaybackChange, onNextVideo]);

  // Sync playback state from server
  useEffect(() => {
    if (!playerRef.current || !isReady) return;

    const player = playerRef.current;
    isSyncingRef.current = true;

    (async () => {
      try {
        const playerTime = await player.getCurrentTime();
        const isPaused = await player.getPaused();

        // Sync position if difference > 2 seconds
        if (Math.abs(playerTime - playbackPosition) > 2) {
          await player.setCurrentTime(playbackPosition);
        }

        // Sync play/pause state
        if (playbackState === 'playing' && isPaused) {
          await player.play();
        } else if (playbackState !== 'playing' && !isPaused) {
          await player.pause();
        }
      } catch {
        // ignore
      }

      setTimeout(() => {
        isSyncingRef.current = false;
      }, 200);
    })();
  }, [playbackState, playbackPosition, isReady]);

  const handlePlayPause = useCallback(async () => {
    if (!playerRef.current) return;
    try {
      const isPaused = await playerRef.current.getPaused();
      if (isPaused) {
        await playerRef.current.play();
      } else {
        await playerRef.current.pause();
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSeek = useCallback(async (values: number[]) => {
    if (!playerRef.current) return;

    isSeekingRef.current = true;
    isSyncingRef.current = true;

    try {
      const seekTime = values[0];
      await playerRef.current.setCurrentTime(seekTime);
      onPlaybackChange(playbackState, seekTime);
    } catch {
      // ignore
    }

    setTimeout(() => {
      isSeekingRef.current = false;
      isSyncingRef.current = false;
    }, 300);
  }, [onPlaybackChange, playbackState]);

  const handleSkip = useCallback(async (seconds: number) => {
    if (!playerRef.current) return;

    isSeekingRef.current = true;
    isSyncingRef.current = true;

    try {
      const current = await playerRef.current.getCurrentTime();
      const dur = await playerRef.current.getDuration();
      const newTime = Math.max(0, Math.min(current + seconds, dur));
      await playerRef.current.setCurrentTime(newTime);
      onPlaybackChange(playbackState, newTime);
    } catch {
      // ignore
    }

    setTimeout(() => {
      isSeekingRef.current = false;
      isSyncingRef.current = false;
    }, 300);
  }, [onPlaybackChange, playbackState]);

  const handleVolumeChange = useCallback(async (values: number[]) => {
    if (!playerRef.current) return;
    const vol = values[0];
    try {
      await playerRef.current.setVolume(vol / 100);
      setVolume(vol);
      if (vol > 0 && isMuted) {
        setIsMuted(false);
      }
    } catch {
      // ignore
    }
  }, [isMuted]);

  const toggleMute = useCallback(async () => {
    if (!playerRef.current) return;
    try {
      if (isMuted) {
        await playerRef.current.setVolume(volume / 100);
      } else {
        await playerRef.current.setVolume(0);
      }
      setIsMuted(!isMuted);
    } catch {
      // ignore
    }
  }, [isMuted, volume]);

  const handleFullscreen = useCallback(async () => {
    if (containerRef.current) {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
          setIsFullscreen(false);
        } else {
          await containerRef.current.requestFullscreen();
          setIsFullscreen(true);
        }
      } catch {
        // ignore
      }
    }
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFullscreenInteraction = useCallback(() => {
    setShowFullscreenControls(true);
    if (hideControlsTimeoutRef.current) {
      clearTimeout(hideControlsTimeoutRef.current);
    }
    hideControlsTimeoutRef.current = setTimeout(() => {
      if (playbackState === 'playing') {
        setShowFullscreenControls(false);
      }
    }, 3000);
  }, [playbackState]);

  // Render video iframe
  const renderVideoOnly = () => (
    <div
      ref={containerRef}
      className="relative w-full bg-background overflow-hidden"
      style={{ aspectRatio: '16/9' }}
      onMouseMove={isFullscreen ? handleFullscreenInteraction : undefined}
      onTouchStart={isFullscreen ? handleFullscreenInteraction : undefined}
    >
      {videoId ? (
        <iframe
          ref={iframeRef}
          src={`https://player.vimeo.com/video/${videoId}?autoplay=1&controls=${isMobile ? 1 : 0}&playsinline=1`}
          className="absolute inset-0 w-full h-full"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <p className="text-muted-foreground">No video selected</p>
        </div>
      )}

      {/* Fullscreen controls overlay */}
      {isFullscreen && !isMobile && (
        <div
          className={`absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-background/40 transition-opacity duration-300 ${
            showFullscreenControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="flex items-center gap-4 mb-2">
              <Slider
                value={[currentTime]}
                max={duration || 100}
                step={1}
                onValueChange={handleSeek}
                className="flex-1"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => handleSkip(-10)}>
                  <RotateCcw className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={handlePlayPause}>
                  {playbackState === 'playing' ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleSkip(10)}>
                  <RotateCw className="h-5 w-5" />
                </Button>
                <span className="text-sm ml-2">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={toggleMute}>
                  {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </Button>
                <Slider
                  value={[isMuted ? 0 : volume]}
                  max={100}
                  step={1}
                  onValueChange={handleVolumeChange}
                  className="w-24"
                />
                <Button variant="ghost" size="icon" onClick={handleFullscreen}>
                  <Minimize className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Render controls
  const renderControls = () => {
    if (isMobile) return null;

    return (
      <div className="bg-card/40 backdrop-blur-md border border-border/50 p-3">
        {/* Title */}
        {videoTitle && (
          <div className="mb-2">
            <h3 className="font-medium text-sm truncate">{videoTitle}</h3>
            <span className="text-xs text-muted-foreground">Vimeo</span>
          </div>
        )}

        {/* Progress bar */}
        <div className="flex items-center gap-3 mb-3">
          <span className="text-xs text-muted-foreground w-10">{formatTime(currentTime)}</span>
          <Slider
            value={[currentTime]}
            max={duration || 100}
            step={1}
            onValueChange={handleSeek}
            className="flex-1"
          />
          <span className="text-xs text-muted-foreground w-10">{formatTime(duration)}</span>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={() => handleSkip(-10)} title="Back 10s">
              <SkipBack className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handlePlayPause}>
              {playbackState === 'playing' ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => handleSkip(10)} title="Forward 10s">
              <SkipForward className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleMute}>
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>
            <Slider
              value={[isMuted ? 0 : volume]}
              max={100}
              step={1}
              onValueChange={handleVolumeChange}
              className="w-20"
            />
            <Button variant="ghost" size="icon" onClick={handleFullscreen}>
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return {
    renderVideoOnly,
    renderControls,
  };
};
