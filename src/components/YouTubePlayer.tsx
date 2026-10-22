import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { Play, Pause, SkipForward, Volume2, VolumeX, Maximize, Minimize, RotateCcw, RotateCw, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { useIsMobile } from '@/hooks/use-mobile';
import { isSecretVideo, secretVideoLabel, SECRET_VIDEO_PASSWORD } from '@/lib/proposalConfig';

// Helper to extract thumbnail URL from video ID
const getVideoThumbnail = (videoId: string | null) => {
  if (!videoId) return undefined;
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
};

export interface YouTubePlayerProps {
  videoUrl: string | null;
  videoTitle: string | null;
  playbackState: string;
  playbackPosition: number;
  isHost: boolean;
  onPlaybackChange: (state: string, position: number) => void;
  onNextVideo: () => void;
  playbackCommand?: { state: string; position: number; ts: number } | null;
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
  playbackCommand,
}: YouTubePlayerProps) => {
  const playerRef = useRef<YTPlayer | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const isDocumentHiddenRef = useRef<boolean>(typeof document !== 'undefined' ? document.hidden : false);
  const wasPlayingWhenHiddenRef = useRef(false);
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
  // Track last synced values for real-time sync logic
  const lastSyncedStateRef = useRef<string>(playbackState);
  const lastServerPositionRef = useRef<number>(playbackPosition);
  // Debounce sync operations
  const lastSyncTimeRef = useRef<number>(0);
  // Track initial sync done
  const initialSyncDoneRef = useRef(false);

  const videoId = videoUrl ? extractVideoId(videoUrl) : null;

  // Secret video gate (proposal room): the player stays hidden until the password is entered
  const [secretUnlocked, setSecretUnlocked] = useState(false);
  const [secretInput, setSecretInput] = useState('');
  const [secretError, setSecretError] = useState<string | null>(null);
  const isSecretLocked = isSecretVideo(videoTitle ?? '') && !secretUnlocked;
  const effectiveVideoId = isSecretLocked ? null : videoId;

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
    if (!effectiveVideoId) return;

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
        videoId: effectiveVideoId,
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

            // Mobile OSes (especially iOS) may force-pause the iframe when the page is backgrounded/locked.
            // If we broadcast that pause, it stops playback for *everyone* in the room.
            // So, ignore state changes while hidden (except ENDED so playlists can continue on platforms
            // that do allow background playback).
            if (isDocumentHiddenRef.current) {
              if (event.data === window.YT.PlayerState.ENDED) {
                onNextVideo();
              }
              return;
            }

            // Always allow playlist progression.
            if (event.data === window.YT.PlayerState.ENDED) {
              onNextVideo();
              return;
            }

            // CRITICAL: when a new participant joins, their player often fires PAUSED/PLAYING at time=0
            // (autoplay restrictions / initialization). Never broadcast those until we've applied the
            // first server sync, otherwise it pauses + restarts the video for everyone.
            if (!initialSyncDoneRef.current) return;

            const currentTime = player.getCurrentTime();

            // Avoid spamming the backend for duplicate state transitions.
            if (
              (event.data === window.YT.PlayerState.PLAYING && playbackState === 'playing') ||
              (event.data === window.YT.PlayerState.PAUSED && playbackState === 'paused')
            ) {
              return;
            }

            const now = Date.now();
            if (now - lastSyncRef.current < 350) return;
            lastSyncRef.current = now;

            // Broadcast state changes to all participants
            if (event.data === window.YT.PlayerState.PLAYING) {
              onPlaybackChange('playing', currentTime);
            } else if (event.data === window.YT.PlayerState.PAUSED) {
              onPlaybackChange('paused', currentTime);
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
  }, [effectiveVideoId, isMobile, syncPlayerSize, volume, onNextVideo, onPlaybackChange]);

  // INSTANT sync from broadcast channel (sub-100ms)
  useEffect(() => {
    if (!playbackCommand || !playerRef.current || !isReady) return;
    const player = playerRef.current;
    if (typeof player.playVideo !== 'function') return;

    try {
      isSyncingRef.current = true;

      // Apply position if significantly different
      const playerTime = typeof player.getCurrentTime === 'function' ? player.getCurrentTime() : 0;
      if (Math.abs(playerTime - playbackCommand.position) > 2) {
        player.seekTo(playbackCommand.position, true);
      }

      // Apply play/pause state
      const currentState = typeof player.getPlayerState === 'function' ? player.getPlayerState() : -1;
      if (playbackCommand.state === 'playing' && currentState !== window.YT.PlayerState.PLAYING) {
        player.playVideo();
      } else if (playbackCommand.state === 'paused' && currentState === window.YT.PlayerState.PLAYING) {
        player.pauseVideo();
      }

      if (!initialSyncDoneRef.current) initialSyncDoneRef.current = true;

      setTimeout(() => { isSyncingRef.current = false; }, 300);
    } catch {
      isSyncingRef.current = false;
    }
  }, [playbackCommand, isReady]);

  // Sync playback state from DB (fallback for missed broadcasts)
  useEffect(() => {
    if (!playerRef.current || !isReady) return;

    const player = playerRef.current;
    
    if (typeof player.playVideo !== 'function') return;
    if (typeof player.getPlayerState !== 'function') return;

    // Skip if we're in the middle of a local user action
    if (isSeekingRef.current || isSyncingRef.current) return;

    try {
      const currentPlayerState = player.getPlayerState();
      const playerTime = player.getCurrentTime();
      
      // Detect if server position jumped (another user seeked)
      const serverPositionJumped = Math.abs(playbackPosition - lastServerPositionRef.current) > 3;
      lastServerPositionRef.current = playbackPosition;
      
      const localDrift = Math.abs(playerTime - playbackPosition);
      
      // Seek if: initial sync, server jumped, or large drift
      const isInitialSync = !initialSyncDoneRef.current && localDrift > 3;
      const needsSeek = isInitialSync || (serverPositionJumped && localDrift > 2) || localDrift > 8;
      
      if (needsSeek && typeof player.seekTo === 'function') {
        isSyncingRef.current = true;
        initialSyncDoneRef.current = true;
        player.seekTo(playbackPosition, true);
        setTimeout(() => { isSyncingRef.current = false; }, 300);
      }

      // Sync play/pause state
      const stateChanged = playbackState !== lastSyncedStateRef.current;
      if (stateChanged) {
        lastSyncedStateRef.current = playbackState;
      }

      if (playbackState === 'playing') {
        if (currentPlayerState !== window.YT.PlayerState.PLAYING) {
          isSyncingRef.current = true;
          player.playVideo();
          setTimeout(() => { isSyncingRef.current = false; }, 250);
        }
      } else {
        if (currentPlayerState === window.YT.PlayerState.PLAYING) {
          isSyncingRef.current = true;
          player.pauseVideo();
          setTimeout(() => { isSyncingRef.current = false; }, 250);
        }
      }

      if (!initialSyncDoneRef.current) {
        initialSyncDoneRef.current = true;
      }
    } catch {
      // ignore
    }
  }, [playbackState, playbackPosition, isReady]);

  // Reset initial sync flag when video changes
  useEffect(() => {
    initialSyncDoneRef.current = false;
  }, [effectiveVideoId]);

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

    // Treat this as an explicit user action: update the room state directly,
    // and suppress the immediate onStateChange echo.
    isSyncingRef.current = true;
    window.setTimeout(() => {
      isSyncingRef.current = false;
    }, 250);

    try {
      const state = player.getPlayerState();
      const t = typeof player.getCurrentTime === 'function' ? player.getCurrentTime() : 0;

      if (state === window.YT.PlayerState.PLAYING) {
        player.pauseVideo();
        onPlaybackChange('paused', t);
      } else {
        player.playVideo();
        onPlaybackChange('playing', t);
      }
    } catch {
      // ignore
    }
  }, [onPlaybackChange]);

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
      artwork: effectiveVideoId ? [
        { src: getVideoThumbnail(effectiveVideoId)!, sizes: '480x360', type: 'image/jpeg' },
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

        // Ensure the room state updates even if the platform doesn't fire PLAYING/PAUSED reliably
        // while the document is hidden.
        try {
          const t = player?.getCurrentTime?.() ?? 0;
          onPlaybackChange('playing', t);
        } catch {
          onPlaybackChange('playing', 0);
        }
      }],
      ['pause', () => {
        const player = playerRef.current;
        if (player && typeof player.pauseVideo === 'function') {
          player.pauseVideo();
        }

        try {
          const t = player?.getCurrentTime?.() ?? 0;
          onPlaybackChange('paused', t);
        } catch {
          onPlaybackChange('paused', 0);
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
  }, [effectiveVideoId, videoTitle, playbackState, handleSkip, onNextVideo, onPlaybackChange]);

  // Handle visibility change - try to resume playback when app is backgrounded
  useEffect(() => {
    const handleVisibilityChange = () => {
      isDocumentHiddenRef.current = document.hidden;

      if (document.hidden) {
        wasPlayingWhenHiddenRef.current = playbackState === 'playing';
      }

      if (document.hidden && playbackState === 'playing' && playerRef.current) {
        // When going to background, ensure player keeps playing
        setTimeout(() => {
          try {
            playerRef.current?.playVideo?.();
          } catch {
            // ignore
          }
        }, 100);
      } else if (!document.hidden && wasPlayingWhenHiddenRef.current && playbackState === 'playing' && playerRef.current) {
        // When coming back, try to resume if we were playing before.
        setTimeout(() => {
          try {
            playerRef.current?.playVideo?.();
          } catch {
            // ignore
          }
        }, 100);
      }
    };

    // Initialize the ref on mount
    handleVisibilityChange();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [playbackState]);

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

  const handleSecretSubmit = useCallback(() => {
    if (secretInput.trim().toUpperCase() === SECRET_VIDEO_PASSWORD.toUpperCase()) {
      setSecretUnlocked(true);
      setSecretError(null);
      setSecretInput('');
    } else {
      setSecretError('Wrong password — try again');
    }
  }, [secretInput]);

  // Locked secret video: show the password gate instead of the player
  if (isSecretLocked) {
    const renderVideoOnly = () => (
      <div className="aspect-video bg-card/40 flex items-center justify-center border border-border/50 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-50 bg-gradient-cinematic" />
        <div className="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full bg-[hsl(var(--aura-primary)/0.18)] blur-3xl" />
        <form
          onSubmit={(e) => { e.preventDefault(); handleSecretSubmit(); }}
          className="relative text-center px-6 max-w-sm w-full space-y-4 py-8"
        >
          <div className="mx-auto h-14 w-14 rounded-full bg-[hsl(var(--aura-primary)/0.15)] flex items-center justify-center ring-1 ring-[hsl(var(--aura-primary)/0.3)]">
            <Lock className="h-6 w-6 text-[hsl(var(--aura-primary))]" />
          </div>
          <div>
            <p className="text-lg font-semibold text-luxe">{secretVideoLabel}</p>
            <p className="text-sm text-muted-foreground mt-1">Enter the password to reveal this surprise.</p>
          </div>
          <Input
            value={secretInput}
            onChange={(e) => { setSecretInput(e.target.value); setSecretError(null); }}
            placeholder="Secret password"
            autoFocus
            autoCapitalize="characters"
            className="text-center tracking-widest"
          />
          <Button type="submit" className="w-full">Unlock</Button>
          {secretError && <p className="text-destructive text-xs">{secretError}</p>}
        </form>
      </div>
    );
    const renderControls = () => null;
    return { renderVideoOnly, renderControls };
  }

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

      
      {/* Fullscreen overlay - minimal controls only */}
      {isFullscreen && (
        <>
          {/* Tap area to toggle controls visibility */}
          <div 
            className="absolute inset-0 z-20 cursor-pointer"
            onClick={handleFullscreenTap}
            onTouchStart={() => resetHideControlsTimer()}
          />
          
          {/* Centered minimal controls - play/pause and skip only */}
          <div 
            className={`absolute inset-0 z-30 flex items-center justify-center pointer-events-none transition-opacity duration-300 ${showFullscreenControls ? 'opacity-100' : 'opacity-0'}`}
          >
            <div 
              className="flex items-center gap-6 sm:gap-10 pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
            >
              {/* Skip back 10s */}
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => { e.stopPropagation(); handleSkip(-10); resetHideControlsTimer(); }}
                className="h-14 w-14 sm:h-16 sm:w-16 text-white/90 hover:text-white bg-black/30 hover:bg-black/50 active:bg-black/60 rounded-full backdrop-blur-sm"
              >
                <RotateCcw className="h-6 w-6 sm:h-7 sm:w-7" />
              </Button>
              
              {/* Play/Pause */}
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => { e.stopPropagation(); handlePlayPause(); resetHideControlsTimer(); }}
                className="h-18 w-18 sm:h-20 sm:w-20 text-white bg-black/40 hover:bg-black/60 active:bg-black/70 rounded-full backdrop-blur-sm"
                style={{ width: '4.5rem', height: '4.5rem' }}
              >
                {playbackState === 'playing' ? (
                  <Pause className="h-8 w-8 sm:h-10 sm:w-10" />
                ) : (
                  <Play className="h-8 w-8 sm:h-10 sm:w-10 ml-1" />
                )}
              </Button>
              
              {/* Skip forward 10s */}
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => { e.stopPropagation(); handleSkip(10); resetHideControlsTimer(); }}
                className="h-14 w-14 sm:h-16 sm:w-16 text-white/90 hover:text-white bg-black/30 hover:bg-black/50 active:bg-black/60 rounded-full backdrop-blur-sm"
              >
                <RotateCw className="h-6 w-6 sm:h-7 sm:w-7" />
              </Button>
            </div>
          </div>

          {/* Exit fullscreen button - bottom right corner */}
          <div 
            className={`absolute bottom-4 right-4 z-40 transition-opacity duration-300 ${showFullscreenControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                handleFullscreen();
              }}
              className="h-10 w-10 text-white/80 hover:text-white bg-black/30 hover:bg-black/50 rounded-full backdrop-blur-sm"
            >
              <Minimize className="h-5 w-5" />
            </Button>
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

          <Button variant="ghost" size="icon" onClick={toggleMute} className="h-9 w-9 ml-1 sm:ml-2" title={isMuted ? 'Unmute' : 'Mute'}>
            {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </Button>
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
