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

  // Sync playback state from server for all users
  useEffect(() => {
    if (!playerRef.current || !isReady) return;

    const player = playerRef.current;
    
    if (playbackState === 'playing') {
      player.playVideo();
    } else {
      player.pauseVideo();
    }
  }, [playbackState, isReady]);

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
    if (!playerRef.current) return;
    
    const player = playerRef.current;
    const state = player.getPlayerState();
    
    if (state === window.YT.PlayerState.PLAYING) {
      player.pauseVideo();
    } else {
      player.playVideo();
    }
  }, []);

  const handleSeek = useCallback((values: number[]) => {
    if (!playerRef.current) return;
    
    isSeekingRef.current = true;
    playerRef.current.seekTo(values[0], true);
    onPlaybackChange(playbackState, values[0]);
    
    setTimeout(() => {
      isSeekingRef.current = false;
    }, 100);
  }, [onPlaybackChange, playbackState]);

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
    const renderVideoOnly = () => (
      <div className="aspect-video bg-card/40 backdrop-blur-md flex items-center justify-center border border-border/50">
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
    <div ref={containerRef} className="aspect-video bg-card/40 backdrop-blur-md border border-border/50 overflow-hidden relative">
      <div id="youtube-player" className="w-full h-full" />
      {/* Hide YouTube logo overlay */}
      <div className="absolute bottom-0 right-0 w-36 h-10 bg-black/90 pointer-events-none z-10" />
    </div>
  );

  const renderControls = () => (
    <div className="bg-card/40 backdrop-blur-md border border-border/50 p-3">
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
            onClick={onNextVideo}
            className="h-9 w-9"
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

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={handleFullscreen} className="h-9 w-9">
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
