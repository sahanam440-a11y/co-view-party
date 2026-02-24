import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music, Radio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import type { Database } from '@/integrations/supabase/types';

type PlaylistItem = Database['public']['Tables']['playlist_items']['Row'];

// YouTube thumbnail helper
const getYouTubeThumbnail = (videoId: string) =>
  `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;

// Extract YouTube video ID from URL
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
  const [isPlaying, setIsPlaying] = useState(playbackState === 'playing');
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(50);
  const [playerReady, setPlayerReady] = useState(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const playerRef = useRef<any>(null);
  const playerContainerId = useRef(`music-player-${Date.now()}`);
  const isSyncingRef = useRef(false);
  const initialSyncDoneRef = useRef(false);

  const currentVideoId = currentVideoUrl ? extractYouTubeId(currentVideoUrl) : null;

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

            // Sync position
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
            if (event.data === 0) handleNext(); // ended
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

  // Play/pause sync
  useEffect(() => {
    if (!playerRef.current || !playerReady) return;
    try {
      if (isPlaying) playerRef.current.playVideo?.();
      else playerRef.current.pauseVideo?.();
    } catch { /* */ }
  }, [isPlaying, playerReady]);

  // Volume sync
  useEffect(() => {
    if (!playerRef.current || !playerReady) return;
    try { playerRef.current.setVolume?.(volume); } catch { /* */ }
  }, [volume, playerReady]);

  // Mute sync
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
    <div className="bg-card/60 backdrop-blur-md border border-border/50 rounded-xl overflow-hidden">
      {/* Hidden YouTube player */}
      <div style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}>
        <div id={playerContainerId.current} />
      </div>

      {/* Now Playing */}
      <div className="p-5 flex items-center gap-4">
        {currentVideoId ? (
          <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 shadow-lg">
            <img
              src={getYouTubeThumbnail(currentVideoId)}
              alt={currentVideoTitle || 'Now playing'}
              className="w-full h-full object-cover"
            />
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
    </div>
  );
};
