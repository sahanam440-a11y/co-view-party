import { useEffect, useRef, useState, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Maximize, Minimize, RotateCcw, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useIsMobile } from '@/hooks/use-mobile';

// Helper to extract thumbnail URL from video ID
const getVideoThumbnail = (videoId: string | null) => {
  if (!videoId) return undefined;
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
};

interface YouTubePlayerProps {
  videoUrl: string | null;
  videoTitle: string | null;
  playbackState: string;
  playbackPosition: number;
  isHost: boolean;
  onPlaybackChange: (state: string, position: number) => void;
  onNextVideo: () => void;
}

declare global {
  interface Window {
    YT: {
      Player: new (elementId: string, config: object) => YTPlayer;
      PlayerState: {
        PLAYING: number;
        PAUSED: number;
        ENDED: number;
      };
    };
    onYouTubeIframeAPIReady: () => void;
  }
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  setSize?: (width: number, height: number) => void;
  destroy: () => void;
}

const extractVideoId = (input: string): string | null => {
  const trimmed = input.trim();

  // Raw video id
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);

    // Standard watch URLs (including music.youtube.com)
    const v = url.searchParams.get('v');
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;

    // youtu.be/<id>
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.split('/').filter(Boolean)[0];
      if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
    }

    // /embed/<id>, /shorts/<id>, /live/<id>
    const parts = url.pathname.split('/').filter(Boolean);
    const markerIndex = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
    if (markerIndex !== -1) {
      const id = parts[markerIndex + 1];
      if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
    }
  } catch {
    // Not a URL; fall through
  }

  // Fallback regex (covers some edge share formats)
  const match = trimmed.match(/(?:watch\?v=|youtu\.be\/|embed\/|shorts\/|live\/)([a-zA-Z0-9_-]{11})/);
  return match?.[1] ?? null;
};

export const YouTubePlayer = ({
  videoUrl,
  videoTitle,
  playbackState,
  playbackPosition,
  isHost,
  onPlaybackChange,
  onNextVideo,
}: YouTubePlayerProps) => {
  const playerRef = useRef<YTPlayer | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const isIOS =
    typeof navigator !== 'undefined' &&
    (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      ((navigator as any).platform === 'MacIntel' && (navigator as any).maxTouchPoints > 1));

  const [isReady, setIsReady] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const lastSyncRef = useRef<number>(0);
  const isSeekingRef = useRef(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showFullscreenControls, setShowFullscreenControls] = useState(true);
  const [playerErrorCode, setPlayerErrorCode] = useState<number | null>(null);
  // Track if we're currently syncing from server to avoid feedback loops
  const isSyncingRef = useRef(false);
  const hideControlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const videoId = videoUrl ? extractVideoId(videoUrl) : null;

  const syncPlayerSize = useCallback(() => {
    const container = containerRef.current;
    const player = playerRef.current;
    if (!container || !player?.setSize) return;

    const rect = container.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    try {
      player.setSize(w, h);
    } catch {
      // Ignore sizing errors
    }
  }, []);

  // Load YouTube API
  useEffect(() => {
    // Some browsers/extensions define `window.YT` before the API is actually ready.
    // Only skip loading when the Player constructor exists.
    if (window.YT?.Player) return;

    const existing = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (existing) return;

    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    document.head.appendChild(tag);
  }, []);

  // Initialize player
  useEffect(() => {
    if (!videoId) return;

    setIsReady(false);
    setPlayerErrorCode(null);

    const initPlayer = () => {
      if (playerRef.current) {
        playerRef.current.destroy();
      }

      playerRef.current = new window.YT.Player('yt-player', {
        host: 'https://www.youtube-nocookie.com',
        width: '100%',
        height: '100%',
        videoId,
        playerVars: {
          autoplay: 1, // Enable autoplay - let browser handle restrictions naturally
          playsinline: 1, // Required for iOS inline playback
          controls: isMobile ? 1 : 0,
          disablekb: isMobile ? 0 : 1,
          modestbranding: 1,
          rel: 0,
          fs: isMobile ? 1 : 0,
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            const p = playerRef.current;
            if (p) {
              try {
                if (typeof p.getDuration === 'function') setDuration(p.getDuration());
                if (typeof p.setVolume === 'function') p.setVolume(volume);
                if (typeof p.isMuted === 'function') setIsMuted(p.isMuted());
              } catch {
                // ignore
              }
            }
            syncPlayerSize();
            setIsReady(true);
          },
          onStateChange: (event: { data: number }) => {
            const player = playerRef.current;
            if (!player || isSeekingRef.current || isSyncingRef.current) return;

            const currentTime = player.getCurrentTime();
            
            // Broadcast state changes to all participants
            if (event.data === window.YT.PlayerState.PLAYING) {
              onPlaybackChange('playing', currentTime);
            } else if (event.data === window.YT.PlayerState.PAUSED) {
              onPlaybackChange('paused', currentTime);
            } else if (event.data === window.YT.PlayerState.ENDED) {
              onNextVideo();
            }
          },
          onError: (event: { data: number }) => {
            setPlayerErrorCode(event.data);
            console.warn('[YouTubePlayer] onError', { code: event.data, videoId });
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [videoId, isMobile, syncPlayerSize, volume, onNextVideo, onPlaybackChange]);

  // Sync playback state from server for all users - REAL-TIME SYNC
  useEffect(() => {
    if (!playerRef.current || !isReady) return;

    const player = playerRef.current;
    
    // Guard: ensure player methods are available
    if (typeof player.playVideo !== 'function') return;
    if (typeof player.getPlayerState !== 'function') return;

    isSyncingRef.current = true;

    try {
      const currentPlayerState = player.getPlayerState();
      const playerTime = player.getCurrentTime();
      
      // Sync position if difference > 2 seconds (tight sync for everyone)
      const timeDiff = Math.abs(playerTime - playbackPosition);
      if (timeDiff > 2 && typeof player.seekTo === 'function') {
        player.seekTo(playbackPosition, true);
      }

      // Sync play/pause state
      if (playbackState === 'playing') {
        if (currentPlayerState !== window.YT.PlayerState.PLAYING) {
          player.playVideo();
        }
      } else {
        if (currentPlayerState === window.YT.PlayerState.PLAYING) {
          player.pauseVideo();
        }
      }
    } catch {
      // ignore
    }

    // Release sync lock after a short delay
    setTimeout(() => {
      isSyncingRef.current = false;
    }, 200);
  }, [playbackState, playbackPosition, isReady]);

  // Keep iframe sized correctly on resize/orientation changes
  useEffect(() => {
    if (!isReady) return;
    const onResize = () => syncPlayerSize();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    // Initial
    syncPlayerSize();
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [isReady, syncPlayerSize]);

  // Update current time periodically
  useEffect(() => {
    if (!playerRef.current || !isReady) return;

    const interval = setInterval(() => {
      if (playerRef.current) {
        const time = playerRef.current.getCurrentTime();
        const dur = playerRef.current.getDuration();
        setCurrentTime(time);
        setDuration(dur);
        
        // Update Media Session position state for lock screen controls
        if ('mediaSession' in navigator && 'setPositionState' in navigator.mediaSession && dur > 0) {
          try {
            navigator.mediaSession.setPositionState({
              duration: dur,
              playbackRate: 1,
              position: Math.min(time, dur),
            });
          } catch {
            // Ignore position state errors
          }
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isReady]);


  const handlePlayPause = useCallback(() => {
    const player = playerRef.current;
    if (!player || typeof player.getPlayerState !== 'function') return;

    try {
      const state = player.getPlayerState();
      if (state === window.YT.PlayerState.PLAYING) {
        player.pauseVideo();
      } else {
        player.playVideo();
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSeek = useCallback((values: number[]) => {
    const player = playerRef.current;
    if (!player || typeof player.seekTo !== 'function') return;
    
    isSeekingRef.current = true;
    isSyncingRef.current = true;
    
    try {
      const seekTime = values[0];
      player.seekTo(seekTime, true);
      // Broadcast seek position to all users with current playback state
      onPlaybackChange(playbackState, seekTime);
    } catch {
      // ignore
    }
    
    setTimeout(() => {
      isSeekingRef.current = false;
      isSyncingRef.current = false;
    }, 300);
  }, [onPlaybackChange, playbackState]);

  const handleSkip = useCallback((seconds: number) => {
    const player = playerRef.current;
    if (!player || typeof player.seekTo !== 'function' || typeof player.getCurrentTime !== 'function') return;
    
    isSeekingRef.current = true;
    isSyncingRef.current = true;
    
    try {
      const current = player.getCurrentTime();
      const newTime = Math.max(0, Math.min(current + seconds, duration));
      player.seekTo(newTime, true);
      onPlaybackChange(playbackState, newTime);
    } catch {
      // ignore
    }
    
    setTimeout(() => {
      isSeekingRef.current = false;
      isSyncingRef.current = false;
    }, 300);
  }, [onPlaybackChange, playbackState, duration]);

  // Setup Media Session API for background playback and lock screen controls
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    // Set metadata for lock screen / notification controls
    navigator.mediaSession.metadata = new MediaMetadata({
      title: videoTitle || 'Playing Video',
      artist: "Manyu's Play",
      album: 'Video Playlist',
      artwork: videoId ? [
        { src: getVideoThumbnail(videoId)!, sizes: '480x360', type: 'image/jpeg' },
      ] : [],
    });

    // Update playback state
    navigator.mediaSession.playbackState = playbackState === 'playing' ? 'playing' : 'paused';

    // Set action handlers for lock screen / notification controls
    const actionHandlers: [MediaSessionAction, MediaSessionActionHandler | null][] = [
      ['play', () => {
        const player = playerRef.current;
        if (player && typeof player.playVideo === 'function') {
          player.playVideo();
        }
      }],
      ['pause', () => {
        const player = playerRef.current;
        if (player && typeof player.pauseVideo === 'function') {
          player.pauseVideo();
        }
      }],
      ['seekbackward', (details) => {
        const skipTime = details?.seekOffset || 10;
        handleSkip(-skipTime);
      }],
      ['seekforward', (details) => {
        const skipTime = details?.seekOffset || 10;
        handleSkip(skipTime);
      }],
      ['nexttrack', () => {
        onNextVideo();
      }],
      ['seekto', (details) => {
        if (details?.seekTime !== undefined) {
          const player = playerRef.current;
          if (player && typeof player.seekTo === 'function') {
            player.seekTo(details.seekTime, true);
            onPlaybackChange(playbackState, details.seekTime);
          }
        }
      }],
    ];

    for (const [action, handler] of actionHandlers) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Action not supported
      }
    }

    return () => {
      // Clear action handlers on cleanup
      for (const [action] of actionHandlers) {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch {
          // Ignore
        }
      }
    };
  }, [videoId, videoTitle, playbackState, handleSkip, onNextVideo, onPlaybackChange]);

  const handleVolumeChange = useCallback((values: number[]) => {
    const player = playerRef.current;
    if (!player || typeof player.setVolume !== 'function') return;
    const vol = values[0];
    try {
      player.setVolume(vol);
      setVolume(vol);
      if (vol > 0 && isMuted && typeof player.unMute === 'function') {
        player.unMute();
        setIsMuted(false);
      }
    } catch {
      // ignore
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (isMuted && typeof player.unMute === 'function') {
        player.unMute();
      } else if (typeof player.mute === 'function') {
        player.mute();
      }
      setIsMuted(!isMuted);
    } catch {
      // ignore
    }
  }, [isMuted]);

  const handleFullscreen = useCallback(async () => {
    if (containerRef.current) {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
          // Unlock orientation when exiting fullscreen
          if (screen.orientation && 'unlock' in screen.orientation) {
            screen.orientation.unlock();
          }
          setIsFullscreen(false);
        } else {
          await containerRef.current.requestFullscreen();
          // Lock to landscape on mobile when entering fullscreen
          if (screen.orientation && 'lock' in screen.orientation) {
            try {
              await (screen.orientation as any).lock('landscape');
            } catch {
              // Orientation lock not supported or denied
            }
          }
          setIsFullscreen(true);
        }
      } catch {
        // Fullscreen not supported
      }
    }
  }, []);

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
      if (!document.fullscreenElement && screen.orientation && 'unlock' in screen.orientation) {
        screen.orientation.unlock();
      }
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Auto-hide fullscreen controls after 1 second on mobile, 3 seconds on desktop
  const resetHideControlsTimer = useCallback(() => {
    if (hideControlsTimeoutRef.current) {
      clearTimeout(hideControlsTimeoutRef.current);
    }
    setShowFullscreenControls(true);
    const hideDelay = isMobile ? 1000 : 3000;
    hideControlsTimeoutRef.current = setTimeout(() => {
      if (playbackState === 'playing') {
        setShowFullscreenControls(false);
      }
    }, hideDelay);
  }, [playbackState, isMobile]);

  // Handle tap on fullscreen overlay
  const handleFullscreenTap = useCallback(() => {
    if (showFullscreenControls) {
      // If controls visible, hide them and toggle play/pause
      handlePlayPause();
    } else {
      // If controls hidden, just show them
      setShowFullscreenControls(true);
      resetHideControlsTimer();
    }
  }, [showFullscreenControls, handlePlayPause, resetHideControlsTimer]);

  // Clear timeout on unmount
  useEffect(() => {
    return () => {
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }
    };
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!videoId) {
    const renderVideoOnly = () => (
      <div className="aspect-video bg-card/40 flex items-center justify-center border border-border/50">
        <div className="text-center text-muted-foreground">
          <Play className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">No video playing</p>
          <p className="text-sm">Add a video to the playlist to get started</p>
        </div>
      </div>
    );
    const renderControls = () => null;
    return { renderVideoOnly, renderControls };
  }

  const renderVideoOnly = () => (
    <div 
      ref={containerRef} 
      className={`bg-card/40 border border-border/50 relative ${isIOS ? 'transform-gpu' : ''} ${isFullscreen ? 'fixed inset-0 z-50 w-screen h-screen' : 'aspect-video'}`}
      style={isFullscreen ? { width: '100vw', height: '100vh' } : undefined}
    >
      <div id="yt-player" className={`absolute inset-0 [&_iframe]:w-full [&_iframe]:h-full ${isFullscreen ? 'w-full h-full' : ''}`} />

      {/* Show a simple error hint if YouTube rejects playback */}
      {playerErrorCode && (
        <div className="absolute bottom-2 left-2 right-2 z-20 text-xs bg-card/70 border border-border/50 px-3 py-2">
          Playback error (code {playerErrorCode}). This often means the video can’t be embedded (101/150) or the link/video ID is invalid (2).
        </div>
      )}

      
      {/* Fullscreen overlay and controls */}
      {isFullscreen && (
        <>
          {/* Click/tap area to toggle controls */}
          <div 
            className="absolute inset-0 z-20 cursor-pointer"
            onClick={handleFullscreenTap}
            onTouchStart={() => resetHideControlsTimer()}
          >
            {/* Center play/pause indicator - shows briefly on tap */}
            <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 pointer-events-none ${showFullscreenControls ? 'opacity-100' : 'opacity-0'}`}>
              <div className="bg-black/50 rounded-full p-4 sm:p-6">
                {playbackState === 'playing' ? (
                  <Pause className="h-10 w-10 sm:h-16 sm:w-16 text-white" />
                ) : (
                  <Play className="h-10 w-10 sm:h-16 sm:w-16 text-white" />
                )}
              </div>
            </div>
          </div>
          
          {/* Top bar - title and exit button */}
          <div 
            className={`absolute top-0 left-0 right-0 z-40 bg-gradient-to-b from-black/80 to-transparent transition-opacity duration-200 ${showFullscreenControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-2 sm:p-4 safe-area-inset-top">
              {/* Video title */}
              {videoTitle && (
                <p className="text-white text-xs sm:text-lg font-medium truncate flex-1 mr-2 sm:mr-4 drop-shadow-lg">
                  {videoTitle}
                </p>
              )}
              
              {/* Exit fullscreen button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  handleFullscreen();
                }}
                className="h-8 w-8 sm:h-10 sm:w-10 text-white hover:bg-white/20 bg-black/30 flex-shrink-0"
              >
                <Minimize className="h-4 w-4 sm:h-6 sm:w-6" />
              </Button>
            </div>
          </div>
          
          {/* Bottom controls bar */}
          <div 
            className={`absolute bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-black/90 via-black/60 to-transparent transition-opacity duration-200 ${showFullscreenControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            onClick={(e) => {
              e.stopPropagation();
              resetHideControlsTimer();
            }}
            onTouchStart={(e) => e.stopPropagation()}
          >
            <div className="p-2 sm:p-4 pt-6 sm:pt-12 safe-area-inset-bottom">
              {/* Progress bar */}
              <div className="mb-1 sm:mb-3">
                <Slider
                  value={[currentTime]}
                  max={duration || 100}
                  step={1}
                  onValueChange={(v) => {
                    handleSeek(v);
                    resetHideControlsTimer();
                  }}
                  className="cursor-pointer [&_[role=slider]]:h-4 [&_[role=slider]]:w-4 sm:[&_[role=slider]]:h-5 sm:[&_[role=slider]]:w-5 [&_[role=slider]]:bg-white"
                />
                {/* Time display for mobile - below slider */}
                <div className="flex justify-between text-white text-[10px] sm:hidden mt-0.5">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
              
              {/* Control buttons row */}
              <div className="flex items-center justify-center sm:justify-between">
                {/* Center controls on mobile, left on desktop */}
                <div className="flex items-center gap-3 sm:gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => { e.stopPropagation(); handleSkip(-10); resetHideControlsTimer(); }}
                    className="h-11 w-11 sm:h-10 sm:w-10 text-white hover:bg-white/20 active:bg-white/30"
                    title="Back 10s"
                  >
                    <RotateCcw className="h-5 w-5 sm:h-5 sm:w-5" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => { e.stopPropagation(); handlePlayPause(); resetHideControlsTimer(); }}
                    className="h-12 w-12 sm:h-12 sm:w-12 text-white hover:bg-white/20 active:bg-white/30"
                  >
                    {playbackState === 'playing' ? (
                      <Pause className="h-6 w-6 sm:h-6 sm:w-6" />
                    ) : (
                      <Play className="h-6 w-6 sm:h-6 sm:w-6" />
                    )}
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => { e.stopPropagation(); handleSkip(10); resetHideControlsTimer(); }}
                    className="h-11 w-11 sm:h-10 sm:w-10 text-white hover:bg-white/20 active:bg-white/30"
                    title="Forward 10s"
                  >
                    <RotateCw className="h-5 w-5 sm:h-5 sm:w-5" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => { e.stopPropagation(); onNextVideo(); resetHideControlsTimer(); }}
                    className="h-10 w-10 sm:h-10 sm:w-10 text-white hover:bg-white/20 active:bg-white/30"
                    title="Next video"
                  >
                    <SkipForward className="h-4 w-4 sm:h-5 sm:w-5" />
                  </Button>
                  
                  {/* Mute toggle for mobile - inline with controls */}
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={(e) => { e.stopPropagation(); toggleMute(); resetHideControlsTimer(); }}
                    className="sm:hidden h-10 w-10 text-white hover:bg-white/20 active:bg-white/30"
                  >
                    {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </Button>
                </div>
                
                {/* Right controls - volume (desktop only) and time */}
                <div className="hidden sm:flex items-center gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => { toggleMute(); resetHideControlsTimer(); }}
                    className="h-10 w-10 text-white hover:bg-white/20"
                  >
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                  </Button>
                  <Slider
                    value={[isMuted ? 0 : volume]}
                    max={100}
                    step={1}
                    onValueChange={(v) => { handleVolumeChange(v); resetHideControlsTimer(); }}
                    className="w-20 cursor-pointer [&_[role=slider]]:bg-white"
                  />
                  
                  {/* Time display - desktop */}
                  <span className="text-white text-sm ml-2">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );

  const renderControls = () => (
    <div className="bg-card/40 border border-border/50 p-3">
      {/* Progress bar */}
      <div className="mb-3">
        <Slider
          value={[currentTime]}
          max={duration || 100}
          step={1}
          onValueChange={handleSeek}
          className="cursor-pointer"
        />
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Control buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 sm:gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleSkip(-10)}
            className="h-9 w-9"
            title="Back 10s"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePlayPause}
            className="h-9 w-9"
          >
            {playbackState === 'playing' ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5" />
            )}
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleSkip(10)}
            className="h-9 w-9"
            title="Forward 10s"
          >
            <RotateCw className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={onNextVideo}
            className="h-9 w-9"
            title="Next video"
          >
            <SkipForward className="h-5 w-5" />
          </Button>

          <div className="flex items-center gap-1 sm:gap-2 ml-1 sm:ml-2">
            <Button variant="ghost" size="icon" onClick={toggleMute} className="h-9 w-9">
              {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </Button>
            <Slider
              value={[isMuted ? 0 : volume]}
              max={100}
              step={1}
              onValueChange={handleVolumeChange}
              className="w-16 sm:w-24"
            />
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <Button variant="ghost" size="icon" onClick={handleFullscreen} className="h-9 w-9" title="Fullscreen (rotates to landscape on mobile)">
            <Maximize className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Now playing title */}
      {videoTitle && (
        <p className="text-sm text-muted-foreground truncate mt-2">
          Now playing: {videoTitle}
        </p>
      )}
    </div>
  );

  return { renderVideoOnly, renderControls };
};
