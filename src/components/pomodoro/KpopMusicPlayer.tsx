import { useState, useRef, useEffect, useCallback } from 'react';
import { Music, Play, Pause, SkipForward, Volume2, VolumeX, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

// YouTube thumbnail helper
const getYouTubeThumbnail = (videoId: string) => 
  `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;

// Curated piano & nature study music - using verified working YouTube video IDs
const MUSIC_PLAYLISTS = {
  'kpop-piano': {
    name: 'K-pop Piano',
    icon: '🎹',
    videos: [
      { id: '4bQBbgMlP4Y', title: 'K-pop Piano Collection' },
      { id: 'so2bv0XsBSU', title: 'BTS Piano Playlist' },
      { id: '8wGr-c8QMzI', title: 'BTS Relaxing Piano' },
      { id: 'rUxyKA_-grg', title: 'BLACKPINK Piano Covers' },
      { id: 'DTqbIBIaQ04', title: 'IU Piano Collection' },
      { id: 'Z3amTVVe0U4', title: 'TWICE Piano Covers' },
    ],
  },
  'kdrama-piano': {
    name: 'K-Drama Piano',
    icon: '🎬',
    videos: [
      { id: 'BcPnGrToNEg', title: 'K-Drama OST Piano' },
      { id: 'XULUBg_ZcAU', title: 'Goblin OST Piano' },
      { id: 'PAiGTT3rVHw', title: 'Crash Landing Piano' },
      { id: '5_1gN7ObjXQ', title: 'Reply Series Piano' },
    ],
  },
  'nature-piano': {
    name: 'Nature + Piano',
    icon: '🌿',
    videos: [
      { id: 'lE6RYpe9IT0', title: 'Piano with Rain Sounds' },
      { id: 'DWcJFNfaw9c', title: 'Forest Piano Ambience' },
      { id: '4N3N1MlvVc4', title: 'Ocean Waves & Piano' },
      { id: 'hlWiI4xVXKY', title: 'Peaceful Nature Piano' },
    ],
  },
  'classical-piano': {
    name: 'Classical Piano',
    icon: '🎼',
    videos: [
      { id: 'lLjwkamp3lI', title: 'Chopin Collection' },
      { id: 'WJ8eBmgJvOo', title: 'Beethoven Moonlight' },
      { id: 'S-Xm7s9eGxU', title: 'Erik Satie Gymnopédies' },
      { id: 'Qclzx3HQSME', title: 'Debussy Clair de Lune' },
    ],
  },
  'studio-ghibli': {
    name: 'Ghibli Piano',
    icon: '✨',
    videos: [
      { id: '3jWRrafhO7M', title: 'Studio Ghibli Collection' },
      { id: 'FPwxST2Vr_o', title: 'Spirited Away Piano' },
      { id: 'HpKaE5e0xlc', title: 'Howls Moving Castle' },
      { id: 'KeioE4mZgF0', title: 'My Neighbor Totoro' },
    ],
  },
  'anime-piano': {
    name: 'Anime Piano',
    icon: '🌸',
    videos: [
      { id: 'hRVaFPaeMvA', title: 'Anime Piano Collection' },
      { id: 'xRPjKQtR0AI', title: 'Your Name OST Piano' },
      { id: '5RxC2LNWbQA', title: 'Demon Slayer Piano' },
      { id: 'hYBj1gvJi4A', title: 'Attack on Titan Piano' },
    ],
  },
  'sleep-ambient': {
    name: 'Sleep Ambient',
    icon: '😴',
    videos: [
      { id: 'jfKfPfyJRdk', title: 'Lofi Sleep Music' },
      { id: 'lTRiuFIWV54', title: 'Sleep Piano & Rain' },
      { id: 'DWcJFNfaw9c', title: 'Deep Sleep Piano' },
      { id: 'hlWiI4xVXKY', title: '8 Hours Sleep Music' },
    ],
  },
  'meditation': {
    name: 'Meditation',
    icon: '🧘',
    videos: [
      { id: 'lFcSrYw-ARY', title: 'Meditation Piano' },
      { id: 'FjHGZj2IjBk', title: 'Zen Garden Music' },
      { id: '77ZozI0rw7w', title: 'Calm Mind Piano' },
      { id: '0d7bj7cjdVw', title: 'Peaceful Meditation' },
    ],
  },
  'rain-sounds': {
    name: 'Rain + Piano',
    icon: '🌧️',
    videos: [
      { id: 'q76bMs-NwRk', title: 'Rain on Window Piano' },
      { id: 'mPZkdNFkNps', title: 'Thunderstorm & Piano' },
      { id: 'yIQd2Ya0Ziw', title: 'Gentle Rain Piano' },
      { id: 'nDq6TstdEi8', title: 'Cozy Rain Ambience' },
    ],
  },
};

type PlaylistKey = keyof typeof MUSIC_PLAYLISTS;

interface KpopMusicPlayerProps {
  isActive: boolean; // Whether pomodoro is in focus/break mode
}

export const KpopMusicPlayer = ({ isActive }: KpopMusicPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(30);
  const [currentPlaylist, setCurrentPlaylist] = useState<PlaylistKey>('kpop-piano');
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const playerRef = useRef<any>(null);
  const playerContainerId = useRef(`kpop-player-${Date.now()}`);

  const playlist = MUSIC_PLAYLISTS[currentPlaylist];
  const currentVideo = playlist.videos[currentVideoIndex];

  // Handle previous track for Media Session
  const handlePrevious = useCallback(() => {
    const prevIndex = currentVideoIndex === 0 
      ? playlist.videos.length - 1 
      : currentVideoIndex - 1;
    setCurrentVideoIndex(prevIndex);
    setIsPlaying(true);
  }, [currentVideoIndex, playlist.videos.length]);

  // Load YouTube IFrame API
  useEffect(() => {
    if (window.YT && window.YT.Player) return;

    const existingScript = document.getElementById('youtube-iframe-api');
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.id = 'youtube-iframe-api';
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
    }
  }, []);

  const handleNext = useCallback(() => {
    const nextIndex = (currentVideoIndex + 1) % playlist.videos.length;
    setCurrentVideoIndex(nextIndex);
  }, [currentVideoIndex, playlist.videos.length]);

  // Initialize player once
  useEffect(() => {
    const initPlayer = () => {
      if (!window.YT?.Player) return;
      
      // Clean up existing player
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Player may already be destroyed
        }
        playerRef.current = null;
      }

      setPlayerReady(false);

      playerRef.current = new window.YT.Player(playerContainerId.current, {
        height: '1',
        width: '1',
        videoId: currentVideo.id,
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
            if (isPlaying && isActive) {
              event.target.playVideo();
            }
          },
          onStateChange: (event: YTPlayerEvent) => {
            // YT.PlayerState.ENDED = 0
            if (event.data === 0) {
              handleNext();
            }
          },
          onError: () => {
            // Skip to next track on error
            handleNext();
          },
        },
      });
    };

    if (window.YT?.Player) {
      // Small delay to ensure DOM is ready
      setTimeout(initPlayer, 100);
    } else {
      const originalCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        originalCallback?.();
        initPlayer();
      };
    }

    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore cleanup errors
        }
        playerRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentVideo.id]);

  // Handle play/pause based on active state
  useEffect(() => {
    if (!playerRef.current || !playerReady) return;

    try {
      if (isPlaying && isActive) {
        playerRef.current.playVideo?.();
      } else {
        playerRef.current.pauseVideo?.();
      }
    } catch {
      // Player not ready
    }
  }, [isPlaying, isActive, playerReady]);

  // Handle volume changes
  useEffect(() => {
    if (!playerRef.current || !playerReady) return;
    try {
      playerRef.current.setVolume?.(volume);
    } catch {
      // Player not ready
    }
  }, [volume, playerReady]);

  // Handle mute
  useEffect(() => {
    if (!playerRef.current || !playerReady) return;
    try {
      if (isMuted) {
        playerRef.current.mute?.();
      } else {
        playerRef.current.unMute?.();
      }
    } catch {
      // Player not ready
    }
  }, [isMuted, playerReady]);

  // Media Session API for lock screen and background playback controls
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    // Set metadata for lock screen / notification controls
    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentVideo.title,
      artist: 'Focus Mode',
      album: playlist.name,
      artwork: [
        { src: getYouTubeThumbnail(currentVideo.id), sizes: '320x180', type: 'image/jpeg' },
      ],
    });

    // Update playback state
    navigator.mediaSession.playbackState = (isPlaying && isActive) ? 'playing' : 'paused';

    // Set action handlers
    const actionHandlers: [MediaSessionAction, MediaSessionActionHandler][] = [
      ['play', () => {
        setIsPlaying(true);
        playerRef.current?.playVideo?.();
        navigator.mediaSession.playbackState = 'playing';
      }],
      ['pause', () => {
        setIsPlaying(false);
        playerRef.current?.pauseVideo?.();
        navigator.mediaSession.playbackState = 'paused';
      }],
      ['nexttrack', () => {
        handleNext();
      }],
      ['previoustrack', () => {
        handlePrevious();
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
      for (const [action] of actionHandlers) {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, [currentVideo, playlist.name, isPlaying, isActive, handleNext, handlePrevious]);

  // Handle visibility change - try to resume playback when app is backgrounded
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && isPlaying && isActive && playerRef.current) {
        // When going to background, ensure player keeps playing
        setTimeout(() => {
          playerRef.current?.playVideo?.();
        }, 100);
      } else if (!document.hidden && isPlaying && isActive && playerRef.current) {
        // When returning to the app, try to resume if we should still be playing
        setTimeout(() => {
          playerRef.current?.playVideo?.();
        }, 100);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isPlaying, isActive]);

  const handlePlayPause = () => {
    // On mobile, calling play() from inside the click handler is important.
    // Toggling state and relying on a later effect can be treated as "not a user gesture"
    // and the browser may block playback.
    setIsPlaying((prev) => {
      const next = !prev;

      if (playerRef.current && playerReady) {
        try {
          if (next && isActive) {
            playerRef.current.playVideo?.();
          } else {
            playerRef.current.pauseVideo?.();
          }
        } catch {
          // ignore
        }
      }

      return next;
    });
  };

  const handlePlaylistChange = (key: PlaylistKey) => {
    setCurrentPlaylist(key);
    setCurrentVideoIndex(0);
    setIsPlaying(true);
  };

  const handleTrackSelect = (idx: number) => {
    setCurrentVideoIndex(idx);
    setIsPlaying(true);
  };

  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
      <div className="bg-card/60 backdrop-blur-md border border-border/50 rounded-xl overflow-hidden">
        {/* YouTube player container - off-screen but visible for playback */}
        <div 
          style={{ 
            position: 'absolute', 
            left: '-9999px', 
            width: '1px', 
            height: '1px',
            overflow: 'hidden' 
          }}
        >
          <div id={playerContainerId.current} />
        </div>

        {/* Main Player Bar */}
        <div className="p-3 flex items-center gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-lg">
              {playlist.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{playlist.name}</p>
              <p className="text-xs text-muted-foreground truncate">
                {currentVideo.title}
                {isPlaying && isActive && playerReady && (
                  <span className="ml-1 text-primary">♪</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={handlePlayPause}
              disabled={!isActive}
              title={!isActive ? 'Start focus or break to play music' : ''}
            >
              {isPlaying && isActive ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={handleNext}
            >
              <SkipForward className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setIsMuted(!isMuted)}
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </Button>

            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            </CollapsibleTrigger>
          </div>
        </div>

        {/* Expanded Content */}
        <CollapsibleContent>
          <div className="px-3 pb-3 space-y-3 border-t border-border/30 pt-3">
            {/* Volume Slider */}
            <div className="flex items-center gap-3">
              <Volume2 className="h-4 w-4 text-muted-foreground" />
              <Slider
                value={[volume]}
                onValueChange={([v]) => setVolume(v)}
                max={100}
                step={1}
                className="flex-1"
              />
              <span className="text-xs text-muted-foreground w-8">{volume}%</span>
            </div>

            {/* Playlist Selection */}
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground font-medium">Playlists</p>
              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                {(Object.keys(MUSIC_PLAYLISTS) as PlaylistKey[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => handlePlaylistChange(key)}
                    className={`flex items-center gap-2 p-2 rounded-lg text-left text-sm transition-colors ${
                      currentPlaylist === key
                        ? 'bg-primary/20 text-primary'
                        : 'bg-muted/30 hover:bg-muted/50'
                    }`}
                  >
                    <span>{MUSIC_PLAYLISTS[key].icon}</span>
                    <span className="truncate">{MUSIC_PLAYLISTS[key].name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Track List */}
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground font-medium">Tracks</p>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {playlist.videos.map((video, idx) => (
                  <button
                    key={video.id}
                    onClick={() => handleTrackSelect(idx)}
                    className={`w-full flex items-center gap-2 p-2 rounded-lg text-left text-sm transition-colors ${
                      currentVideoIndex === idx
                        ? 'bg-primary/20 text-primary'
                        : 'hover:bg-muted/30'
                    }`}
                  >
                    {currentVideoIndex === idx && isPlaying && isActive ? (
                      <Music className="h-3 w-3 animate-pulse" />
                    ) : (
                      <Play className="h-3 w-3" />
                    )}
                    <span className="truncate">{video.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
};
