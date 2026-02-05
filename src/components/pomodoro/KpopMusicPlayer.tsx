import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Music,
  Play,
  Pause,
  SkipForward,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  getYouTubeThumbnail,
  MUSIC_PLAYLISTS,
  type PlaylistKey,
} from "@/components/pomodoro/kpopPlaylists";
import { useYouTubeAudioPlayer } from "@/hooks/useYouTubeAudioPlayer";

interface KpopMusicPlayerProps {
  isActive: boolean; // Whether pomodoro is in focus/break mode
}

const MAX_CONSECUTIVE_FAILURES_BEFORE_STOP = 6;

export const KpopMusicPlayer = ({ isActive }: KpopMusicPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(30);
  const [currentPlaylist, setCurrentPlaylist] = useState<PlaylistKey>("kpop-piano");
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  const [playbackError, setPlaybackError] = useState<string | null>(null);

  const playerContainerId = useRef(`kpop-player-${Date.now()}`);
  const skipTimeoutRef = useRef<number | null>(null);
  const consecutiveFailureRef = useRef(0);

  const playlist = MUSIC_PLAYLISTS[currentPlaylist];
  const currentVideo = playlist.videos[currentVideoIndex];

  const { ready: playerReady, load, play, pause, getState } = useYouTubeAudioPlayer({
    containerId: playerContainerId.current,
    initialVideoId: currentVideo.id,
    volume,
    muted: isMuted,
    onStateChange: (state) => {
      // PLAYING
      if (state === 1) {
        consecutiveFailureRef.current = 0;
        setPlaybackError(null);
      }

      // ENDED
      if (state === 0) {
        if (!isPlaying || !isActive) return;
        consecutiveFailureRef.current = 0;
        handleNext({ autoplay: true });
      }
    },
    onError: (code) => {
      if (!isPlaying || !isActive) return;

      consecutiveFailureRef.current += 1;

      // 101/150 are common "embedding disabled" cases.
      const message =
        code === 101 || code === 150
          ? "This track can't be played (embedding restricted)."
          : `This track can't be played (error ${code}).`;

      setPlaybackError(message);

      // Prevent rapid switching forever.
      const maxFailures = Math.min(
        MAX_CONSECUTIVE_FAILURES_BEFORE_STOP,
        playlist.videos.length
      );

      if (consecutiveFailureRef.current >= maxFailures) {
        setIsPlaying(false);
        setPlaybackError("Couldn't play tracks in this playlist. Try another playlist.");
        pause();
        return;
      }

      if (skipTimeoutRef.current) window.clearTimeout(skipTimeoutRef.current);
      skipTimeoutRef.current = window.setTimeout(() => {
        handleNext({ autoplay: true });
      }, 700);
    },
  });

  const goToTrack = useCallback(
    (nextPlaylist: PlaylistKey, nextIndex: number, opts: { autoplay: boolean }) => {
      const nextVideo = MUSIC_PLAYLISTS[nextPlaylist].videos[nextIndex];

      setCurrentPlaylist(nextPlaylist);
      setCurrentVideoIndex(nextIndex);

      setPlaybackError(null);
      consecutiveFailureRef.current = 0;

      if (opts.autoplay) setIsPlaying(true);

      // Load immediately (mobile needs load/play inside the user click handler).
      load(nextVideo.id, opts.autoplay);

      // Some devices need an explicit play() after load.
      if (opts.autoplay) play();
    },
    [load, play]
  );

  const handleNext = useCallback(
    (opts: { autoplay: boolean }) => {
      const nextIndex = (currentVideoIndex + 1) % playlist.videos.length;
      goToTrack(currentPlaylist, nextIndex, opts);
    },
    [currentPlaylist, currentVideoIndex, goToTrack, playlist.videos.length]
  );

  const handlePrevious = useCallback(
    (opts: { autoplay: boolean }) => {
      const prevIndex =
        currentVideoIndex === 0 ? playlist.videos.length - 1 : currentVideoIndex - 1;
      goToTrack(currentPlaylist, prevIndex, opts);
    },
    [currentPlaylist, currentVideoIndex, goToTrack, playlist.videos.length]
  );

  const handlePlayPause = useCallback(() => {
    if (!isActive) return;

    if (!playerReady) {
      setPlaybackError("Loading music player…");
      return;
    }

    setPlaybackError(null);

    setIsPlaying((prev) => {
      const next = !prev;

      if (next) {
        consecutiveFailureRef.current = 0;
        // Load+play directly on click so it counts as a user gesture.
        goToTrack(currentPlaylist, currentVideoIndex, { autoplay: true });
      } else {
        pause();
      }

      return next;
    });
  }, [currentPlaylist, currentVideoIndex, goToTrack, isActive, pause, playerReady]);

  const handlePlaylistChange = useCallback(
    (key: PlaylistKey) => {
      if (!isActive) return;
      if (!playerReady) {
        setPlaybackError("Loading music player…");
        return;
      }
      goToTrack(key, 0, { autoplay: true });
    },
    [goToTrack, isActive, playerReady]
  );

  const handleTrackSelect = useCallback(
    (idx: number) => {
      if (!isActive) return;
      if (!playerReady) {
        setPlaybackError("Loading music player…");
        return;
      }
      goToTrack(currentPlaylist, idx, { autoplay: true });
    },
    [currentPlaylist, goToTrack, isActive, playerReady]
  );

  // If Focus Mode becomes inactive, stop playback.
  useEffect(() => {
    if (isActive) return;
    setIsPlaying(false);
    pause();
  }, [isActive, pause]);

  // Keep media session metadata + controls updated.
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;

    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentVideo.title,
      artist: "Focus Mode",
      album: playlist.name,
      artwork: [
        { src: getYouTubeThumbnail(currentVideo.id), sizes: "320x180", type: "image/jpeg" },
      ],
    });

    navigator.mediaSession.playbackState = isPlaying && isActive ? "playing" : "paused";

    const actionHandlers: [MediaSessionAction, MediaSessionActionHandler][] = [
      ["play", () => {
        if (!isActive) return;
        setIsPlaying(true);
        goToTrack(currentPlaylist, currentVideoIndex, { autoplay: true });
        navigator.mediaSession.playbackState = "playing";
      }],
      ["pause", () => {
        setIsPlaying(false);
        pause();
        navigator.mediaSession.playbackState = "paused";
      }],
      ["nexttrack", () => handleNext({ autoplay: true })],
      ["previoustrack", () => handlePrevious({ autoplay: true })],
    ];

    for (const [action, handler] of actionHandlers) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // ignore
      }
    }

    return () => {
      for (const [action] of actionHandlers) {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch {
          // ignore
        }
      }
    };
  }, [
    currentPlaylist,
    currentVideo.id,
    currentVideo.title,
    currentVideoIndex,
    goToTrack,
    handleNext,
    handlePrevious,
    isActive,
    isPlaying,
    pause,
    playlist.name,
  ]);

  // Best-effort resume on visibility changes (helps when backgrounding on mobile).
  useEffect(() => {
    const onVisibilityChange = () => {
      if (!isPlaying || !isActive) return;
      if (!playerReady) return;

      window.setTimeout(() => {
        const state = getState();
        // If paused/unstarted/cued, attempt to resume.
        if (state === 2 || state === -1 || state === 5) {
          play();
        }
      }, 120);
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [getState, isActive, isPlaying, play, playerReady]);

  useEffect(() => {
    return () => {
      if (skipTimeoutRef.current) window.clearTimeout(skipTimeoutRef.current);
    };
  }, []);

  const statusText = useMemo(() => {
    if (!isActive) return "Start focus or break to play music";
    if (!playerReady) return "Loading music player…";
    if (playbackError) return playbackError;
    return null;
  }, [isActive, playbackError, playerReady]);

  const StatusIcon = useMemo(() => {
    if (!isActive) return null;
    if (!playerReady) return Loader2;
    if (playbackError) return AlertTriangle;
    return null;
  }, [isActive, playbackError, playerReady]);

  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
      <div className="bg-card/60 backdrop-blur-md border border-border/50 rounded-xl overflow-hidden">
        {/* YouTube player container - off-screen but not display:none (mobile playback restrictions) */}
        <div
          style={{
            position: "absolute",
            left: "-9999px",
            width: "1px",
            height: "1px",
            overflow: "hidden",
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
                {isPlaying && isActive && playerReady && !playbackError && (
                  <span className="ml-1 text-primary">♪</span>
                )}
              </p>
              {statusText && (
                <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                  {StatusIcon ? (
                    <StatusIcon
                      className={`h-3 w-3 ${StatusIcon === Loader2 ? "animate-spin" : ""}`}
                    />
                  ) : null}
                  <span>{statusText}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={handlePlayPause}
              disabled={!isActive}
              title={!isActive ? "Start focus or break to play music" : ""}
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
              onClick={() => handleNext({ autoplay: true })}
              disabled={!isActive || !playerReady}
            >
              <SkipForward className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setIsMuted((m) => !m)}
              disabled={!isActive || !playerReady}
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
                        ? "bg-primary/20 text-primary"
                        : "bg-muted/30 hover:bg-muted/50"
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
                        ? "bg-primary/20 text-primary"
                        : "hover:bg-muted/30"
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
