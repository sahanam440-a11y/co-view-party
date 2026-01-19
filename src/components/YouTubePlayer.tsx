import { useEffect, useRef, useState, useCallback } from 'react';
import { Play, Pause, SkipForward, Volume2, VolumeX, Maximize } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';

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
  destroy: () => void;
}

const extractVideoId = (url: string): string | null => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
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
  const [isReady, setIsReady] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const lastSyncRef = useRef<number>(0);
  const isSeekingRef = useRef(false);

  const videoId = videoUrl ? extractVideoId(videoUrl) : null;

  // Load YouTube API
  useEffect(() => {
    if (window.YT) return;

    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
  }, []);

  // Initialize player
  useEffect(() => {
    if (!videoId) return;

    const initPlayer = () => {
      if (playerRef.current) {
        playerRef.current.destroy();
      }

      playerRef.current = new window.YT.Player('youtube-player', {
        videoId,
        playerVars: {
          autoplay: 1,
          playsinline: 1,
          controls: 0,
          disablekb: 1,
          modestbranding: 1,
          rel: 0,
          fs: 0,
        },
        events: {
          onReady: () => {
            setIsReady(true);
            if (playerRef.current) {
              setDuration(playerRef.current.getDuration());
              playerRef.current.setVolume(volume);
            }
          },
          onStateChange: (event: { data: number }) => {
            if (!isHost) return;
            
            const player = playerRef.current;
            if (!player || isSeekingRef.current) return;

            const currentTime = player.getCurrentTime();
            
            if (event.data === window.YT.PlayerState.PLAYING) {
              onPlaybackChange('playing', currentTime);
            } else if (event.data === window.YT.PlayerState.PAUSED) {
              onPlaybackChange('paused', currentTime);
            } else if (event.data === window.YT.PlayerState.ENDED) {
              onNextVideo();
            }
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
  }, [videoId]);

  // Sync playback for non-hosts
  useEffect(() => {
    if (!playerRef.current || !isReady || isHost) return;

    const now = Date.now();
    if (now - lastSyncRef.current < 500) return;
    lastSyncRef.current = now;

    isSeekingRef.current = true;
    
    const player = playerRef.current;
    const currentPlayerTime = player.getCurrentTime();
    const drift = Math.abs(currentPlayerTime - playbackPosition);

    // Sync if drift > 2 seconds
    if (drift > 2) {
      player.seekTo(playbackPosition, true);
    }

    if (playbackState === 'playing') {
      player.playVideo();
    } else {
      player.pauseVideo();
    }

    setTimeout(() => {
      isSeekingRef.current = false;
    }, 100);
  }, [playbackState, playbackPosition, isReady, isHost]);

  // Update current time periodically
  useEffect(() => {
    if (!playerRef.current || !isReady) return;

    const interval = setInterval(() => {
      if (playerRef.current) {
        setCurrentTime(playerRef.current.getCurrentTime());
        setDuration(playerRef.current.getDuration());
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isReady]);

  const handlePlayPause = useCallback(() => {
    if (!playerRef.current || !isHost) return;
    
    const player = playerRef.current;
    const state = player.getPlayerState();
    
    if (state === window.YT.PlayerState.PLAYING) {
      player.pauseVideo();
    } else {
      player.playVideo();
    }
  }, [isHost]);

  const handleSeek = useCallback((values: number[]) => {
    if (!playerRef.current || !isHost) return;
    
    isSeekingRef.current = true;
    playerRef.current.seekTo(values[0], true);
    onPlaybackChange(playbackState, values[0]);
    
    setTimeout(() => {
      isSeekingRef.current = false;
    }, 100);
  }, [isHost, onPlaybackChange, playbackState]);

  const handleVolumeChange = useCallback((values: number[]) => {
    if (!playerRef.current) return;
    const vol = values[0];
    playerRef.current.setVolume(vol);
    setVolume(vol);
    if (vol > 0 && isMuted) {
      playerRef.current.unMute();
      setIsMuted(false);
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    if (!playerRef.current) return;
    if (isMuted) {
      playerRef.current.unMute();
    } else {
      playerRef.current.mute();
    }
    setIsMuted(!isMuted);
  }, [isMuted]);

  const handleFullscreen = useCallback(() => {
    if (containerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        containerRef.current.requestFullscreen();
      }
    }
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!videoId) {
    return (
      <div className="aspect-video bg-card flex items-center justify-center border border-border">
        <div className="text-center text-muted-foreground">
          <Play className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">No video playing</p>
          <p className="text-sm">Add a video to the playlist to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative group">
      <div className="aspect-video bg-card border border-border overflow-hidden">
        <div id="youtube-player" className="w-full h-full" />
      </div>

      {/* Controls overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background/90 to-transparent p-4 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
        {/* Progress bar */}
        <div className="mb-3">
          <Slider
            value={[currentTime]}
            max={duration || 100}
            step={1}
            onValueChange={handleSeek}
            disabled={!isHost}
            className="cursor-pointer"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Control buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePlayPause}
              disabled={!isHost}
              title={!isHost ? 'Only the host can control playback' : ''}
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
              onClick={onNextVideo}
              disabled={!isHost}
            >
              <SkipForward className="h-5 w-5" />
            </Button>

            <div className="flex items-center gap-2 ml-2">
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
            </div>
          </div>

          <div className="flex items-center gap-2">
            {videoTitle && (
              <span className="text-sm text-muted-foreground truncate max-w-xs">
                {videoTitle}
              </span>
            )}
            <Button variant="ghost" size="icon" onClick={handleFullscreen}>
              <Maximize className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {!isHost && (
          <p className="text-xs text-muted-foreground text-center mt-2">
            Host controls playback • You're synced automatically
          </p>
        )}
      </div>
    </div>
  );
};
