import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music, Radio, Disc3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useIsMobile } from '@/hooks/use-mobile';
import type { Database } from '@/integrations/supabase/types';

type PlaylistItem = Database['public']['Tables']['playlist_items']['Row'];

const getYouTubeThumbnail = (videoId: string) =>
  `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;

const extractYouTubeId = (url: string): string | null => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|music\.youtube\.com\/watch\?v=)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

interface MusicRoomPlayerProps {
  playlist: PlaylistItem[];
  currentVideoUrl: string | null;
  currentVideoTitle: string | null;
  playbackState: string;
  lastSyncAt: string | null;
  isHost: boolean;
  onPlaybackChange: (state: string, position: number, videoUrl?: string, videoTitle?: string) => void;
  onPlayVideo: (item: PlaylistItem) => void;
}

export const MusicRoomPlayer = ({
  playlist,
  currentVideoUrl,
  currentVideoTitle,
  playbackState,
  lastSyncAt,
  isHost: _isHost,
  onPlaybackChange,
  onPlayVideo,
}: MusicRoomPlayerProps) => {
  const isMobile = useIsMobile();
  const [isPlaying, setIsPlaying] = useState(playbackState === 'playing');
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(50);
  const [playerReady, setPlayerReady] = useState(false);
  const [showVolume, setShowVolume] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const playerRef = useRef<any>(null);
  const playerContainerId = useRef(`music-player-${Date.now()}`);
  const isSyncingRef = useRef(false);
  const initialSyncDoneRef = useRef(false);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentVideoId = currentVideoUrl ? extractYouTubeId(currentVideoUrl) : null;

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // Track progress
  useEffect(() => {
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    if (isPlaying && playerReady && playerRef.current) {
      progressIntervalRef.current = setInterval(() => {
        if (isSeeking) return;
        try {
          const t = playerRef.current?.getCurrentTime?.() || 0;
          const d = playerRef.current?.getDuration?.() || 0;
          setCurrentTime(t);
          setDuration(d);
        } catch { /* */ }
      }, 500);
    }
    return () => { if (progressIntervalRef.current) clearInterval(progressIntervalRef.current); };
  }, [isPlaying, playerReady, isSeeking]);

  const handleSeek = useCallback((value: number[]) => {
    const seekTime = value[0];
    setCurrentTime(seekTime);
    if (playerRef.current) {
      try { playerRef.current.seekTo(seekTime, true); } catch { /* */ }
    }
    setIsSeeking(false);
    // Broadcast position
    isSyncingRef.current = true;
    onPlaybackChange(isPlaying ? 'playing' : 'paused', seekTime, currentVideoUrl || undefined, currentVideoTitle || undefined);
    setTimeout(() => { isSyncingRef.current = false; }, 500);
  }, [isPlaying, currentVideoUrl, currentVideoTitle, onPlaybackChange]);

  // Sync playback state from room
  useEffect(() => {
    if (isSyncingRef.current) return;
    const shouldPlay = playbackState === 'playing';
    if (shouldPlay !== isPlaying) {
      setIsPlaying(shouldPlay);
    }
  }, [playbackState]);

  // Update Media Session metadata
  const updateMediaSession = useCallback((title: string, videoId: string) => {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title,
        artist: 'Music Room',
        album: 'Shared Playlist',
        artwork: [
          { src: getYouTubeThumbnail(videoId), sizes: '320x180', type: 'image/jpeg' },
        ],
      });
    }
  }, []);

  // Media Session action handlers
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
      ['play', () => handlePlayPause(true)],
      ['pause', () => handlePlayPause(false)],
      ['nexttrack', () => handleNext()],
      ['previoustrack', () => handlePrev()],
    ];

    for (const [action, handler] of handlers) {
      try { navigator.mediaSession.setActionHandler(action, handler); } catch { /* unsupported */ }
    }
    return () => {
      for (const [action] of handlers) {
        try { navigator.mediaSession.setActionHandler(action, null); } catch { /* */ }
      }
    };
  }, [playlist, currentVideoUrl]);

  // Update media session on track change
  useEffect(() => {
    if (currentVideoId && currentVideoTitle) {
      updateMediaSession(currentVideoTitle, currentVideoId);
    }
    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    }
  }, [currentVideoId, currentVideoTitle, isPlaying, updateMediaSession]);

  // Background playback support
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (isPlaying && playerRef.current) {
        setTimeout(() => { playerRef.current?.playVideo?.(); }, 100);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isPlaying]);

  // Load YouTube IFrame API
  useEffect(() => {
    if (window.YT && window.YT.Player) return;
    const existing = document.getElementById('youtube-iframe-api');
    if (!existing) {
      const tag = document.createElement('script');
      tag.id = 'youtube-iframe-api';
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
    }
  }, []);

  const handleNext = useCallback(() => {
    if (!currentVideoUrl || playlist.length === 0) return;
    const idx = playlist.findIndex(p => p.video_url === currentVideoUrl);
    const nextItem = playlist[(idx + 1) % playlist.length];
    if (nextItem) onPlayVideo(nextItem);
  }, [currentVideoUrl, playlist, onPlayVideo]);

  const handlePrev = useCallback(() => {
    if (!currentVideoUrl || playlist.length === 0) return;
    const idx = playlist.findIndex(p => p.video_url === currentVideoUrl);
    const prevItem = playlist[idx <= 0 ? playlist.length - 1 : idx - 1];
    if (prevItem) onPlayVideo(prevItem);
  }, [currentVideoUrl, playlist, onPlayVideo]);

  // Initialize/update player when video changes
  useEffect(() => {
    if (!currentVideoId) return;

    const initPlayer = () => {
      if (!window.YT?.Player) return;

      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch { /* */ }
        playerRef.current = null;
      }
      setPlayerReady(false);

      playerRef.current = new window.YT.Player(playerContainerId.current, {
        height: '1',
        width: '1',
        videoId: currentVideoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
        },
        events: {
          onReady: (event: YTPlayerEvent) => {
            setPlayerReady(true);
            event.target.setVolume(volume);
            if (isMuted) event.target.mute();

            if (!initialSyncDoneRef.current && lastSyncAt && playbackState === 'playing') {
              const elapsed = Math.floor((Date.now() - new Date(lastSyncAt).getTime()) / 1000);
              if (elapsed > 0 && elapsed < 36000) {
                event.target.seekTo(elapsed, true);
              }
              initialSyncDoneRef.current = true;
            }

            if (isPlaying) event.target.playVideo();
          },
          onStateChange: (event: YTPlayerEvent) => {
            if (event.data === 0) handleNext();
          },
          onError: () => handleNext(),
        },
      });
    };

    if (window.YT?.Player) {
      setTimeout(initPlayer, 100);
    } else {
      const orig = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { orig?.(); initPlayer(); };
    }

    return () => {
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch { /* */ }
        playerRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentVideoId]);

  useEffect(() => {
    if (!playerRef.current || !playerReady) return;
    try {
      if (isPlaying) playerRef.current.playVideo?.();
      else playerRef.current.pauseVideo?.();
    } catch { /* */ }
  }, [isPlaying, playerReady]);

  useEffect(() => {
    if (!playerRef.current || !playerReady) return;
    try { playerRef.current.setVolume?.(volume); } catch { /* */ }
  }, [volume, playerReady]);

  useEffect(() => {
    if (!playerRef.current || !playerReady) return;
    try {
      if (isMuted) playerRef.current.mute?.();
      else playerRef.current.unMute?.();
    } catch { /* */ }
  }, [isMuted, playerReady]);

  const handlePlayPause = (play?: boolean) => {
    const newState = play !== undefined ? play : !isPlaying;
    setIsPlaying(newState);
    isSyncingRef.current = true;
    onPlaybackChange(newState ? 'playing' : 'paused', 0, currentVideoUrl || undefined, currentVideoTitle || undefined);
    setTimeout(() => { isSyncingRef.current = false; }, 500);
  };

  const currentIdx = currentVideoUrl ? playlist.findIndex(p => p.video_url === currentVideoUrl) : -1;

  return (
    <div className="relative glass-premium ring-luxe border border-white/10 rounded-2xl overflow-hidden shadow-[0_20px_60px_-25px_hsl(var(--aura-primary)/0.4)]">
      <div className="pointer-events-none absolute inset-0 opacity-50 bg-gradient-cinematic" />
      {/* Hidden YouTube player */}
      <div style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}>
        <div id={playerContainerId.current} />
      </div>

      {isMobile ? (
        /* ─── Mobile: Compact card layout ─── */
        <div className="p-3">
          {/* Track info row */}
          <div className="flex items-center gap-3 mb-3">
            {currentVideoId ? (
              <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 shadow-md">
                <img
                  src={getYouTubeThumbnail(currentVideoId)}
                  alt={currentVideoTitle || ''}
                  className="w-full h-full object-cover"
                />
                {isPlaying && playerReady && (
                  <div className="absolute inset-0 bg-background/30 flex items-center justify-center">
                    <Disc3 className="h-5 w-5 text-primary animate-spin" style={{ animationDuration: '3s' }} />
                  </div>
                )}
              </div>
            ) : (
              <div className="w-12 h-12 rounded-lg bg-secondary/20 flex items-center justify-center flex-shrink-0">
                <Music className="h-6 w-6 text-muted-foreground" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {currentVideoTitle || 'No song playing'}
              </p>
              <div className="flex items-center gap-1.5">
                <p className="text-xs text-muted-foreground truncate">
                  {currentIdx >= 0 ? `${currentIdx + 1}/${playlist.length}` : 'Add songs'}
                </p>
                {isPlaying && playerReady && (
                  <span className="flex items-center gap-0.5 text-[10px] text-primary font-medium">
                    <Radio className="h-2.5 w-2.5 animate-pulse" />
                    LIVE
                  </span>
                )}
              </div>
            </div>
           </div>

          {/* Seek slider - mobile */}
          {currentVideoUrl && duration > 0 && (
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] text-muted-foreground w-8 text-right tabular-nums">{formatTime(currentTime)}</span>
              <Slider
                value={[isSeeking ? currentTime : currentTime]}
                onValueChange={(v) => { setIsSeeking(true); setCurrentTime(v[0]); }}
                onValueCommit={handleSeek}
                max={duration}
                step={1}
                className="flex-1"
              />
              <span className="text-[10px] text-muted-foreground w-8 tabular-nums">{formatTime(duration)}</span>
            </div>
          )}

          {/* Compact controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-9 w-9" onClick={handlePrev} disabled={playlist.length === 0}>
                <SkipBack className="h-4 w-4" />
              </Button>
              <Button
                variant="default"
                size="icon"
                className="h-11 w-11 rounded-full shadow-md"
                onClick={() => handlePlayPause()}
                disabled={!currentVideoUrl}
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
              </Button>
              <Button variant="ghost" size="icon" className="h-9 w-9" onClick={handleNext} disabled={playlist.length === 0}>
                <SkipForward className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                onClick={() => {
                  if (showVolume) {
                    setShowVolume(false);
                  } else {
                    setShowVolume(true);
                  }
                }}
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {/* Expandable volume slider on mobile */}
          {showVolume && (
            <div className="mt-2 flex items-center gap-2 px-1 animate-fade-in">
              <VolumeX className="h-3 w-3 text-muted-foreground flex-shrink-0" />
              <Slider
                value={[isMuted ? 0 : volume]}
                onValueChange={(v) => { setVolume(v[0]); if (isMuted) setIsMuted(false); }}
                max={100}
                step={1}
                className="flex-1"
              />
              <Volume2 className="h-3 w-3 text-muted-foreground flex-shrink-0" />
            </div>
          )}
        </div>
      ) : (
        /* ─── Desktop: Full layout ─── */
        <>
          {/* Now Playing */}
          <div className="p-5 flex items-center gap-4">
            {currentVideoId ? (
              <div className="relative w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 shadow-lg">
                <img
                  src={getYouTubeThumbnail(currentVideoId)}
                  alt={currentVideoTitle || 'Now playing'}
                  className="w-full h-full object-cover"
                />
                {isPlaying && playerReady && (
                  <div className="absolute inset-0 bg-background/20 flex items-center justify-center">
                    <Disc3 className="h-6 w-6 text-primary animate-spin" style={{ animationDuration: '3s' }} />
                  </div>
                )}
              </div>
            ) : (
              <div className="w-16 h-16 rounded-xl bg-secondary/20 flex items-center justify-center flex-shrink-0">
                <Music className="h-8 w-8 text-muted-foreground" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-base font-medium truncate">
                  {currentVideoTitle || 'No song playing'}
                </p>
                {isPlaying && playerReady && (
                  <span className="flex items-center gap-1 text-xs text-primary">
                    <Radio className="h-3 w-3 animate-pulse" />
                    Live
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {currentIdx >= 0 ? `Track ${currentIdx + 1} of ${playlist.length}` : 'Add songs to get started'}
              </p>
           </div>
          </div>

          {/* Seek slider - desktop */}
          {currentVideoUrl && duration > 0 && (
            <div className="px-5 pb-2 flex items-center gap-3">
              <span className="text-xs text-muted-foreground w-10 text-right tabular-nums">{formatTime(currentTime)}</span>
              <Slider
                value={[isSeeking ? currentTime : currentTime]}
                onValueChange={(v) => { setIsSeeking(true); setCurrentTime(v[0]); }}
                onValueCommit={handleSeek}
                max={duration}
                step={1}
                className="flex-1"
              />
              <span className="text-xs text-muted-foreground w-10 tabular-nums">{formatTime(duration)}</span>
            </div>
          )}

          {/* Controls */}
          <div className="px-5 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="h-10 w-10" onClick={handlePrev} disabled={playlist.length === 0}>
                <SkipBack className="h-5 w-5" />
              </Button>
              <Button
                variant="default"
                size="icon"
                className="h-12 w-12 rounded-full"
                onClick={() => handlePlayPause()}
                disabled={!currentVideoUrl}
              >
                {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-0.5" />}
              </Button>
              <Button variant="ghost" size="icon" className="h-10 w-10" onClick={handleNext} disabled={playlist.length === 0}>
                <SkipForward className="h-5 w-5" />
              </Button>
            </div>

            <div className="flex items-center gap-2 w-32">
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsMuted(!isMuted)}>
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
              <Slider
                value={[isMuted ? 0 : volume]}
                onValueChange={(v) => { setVolume(v[0]); if (isMuted) setIsMuted(false); }}
                max={100}
                step={1}
                className="flex-1"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};
