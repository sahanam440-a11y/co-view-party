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
  isActive: boolean;
  currentPlaylist: PlaylistKey;
  currentTrackIndex: number;
  musicPlaying: boolean;
  onMusicStateChange: (playlist: PlaylistKey, trackIndex: number, playing: boolean) => void;
}

const MAX_CONSECUTIVE_FAILURES_BEFORE_STOP = 6;

export const KpopMusicPlayer = ({
  isActive,
  currentPlaylist,
  currentTrackIndex,
  musicPlaying,
  onMusicStateChange,
}: KpopMusicPlayerProps) => {
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(30);
  const [isExpanded, setIsExpanded] = useState(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  const playerContainerId = useRef(`kpop-player-${Date.now()}`);
  const skipTimeoutRef = useRef<number | null>(null);
  const consecutiveFailureRef = useRef(0);
  // Track what we've already loaded to avoid re-loading on our own broadcast
  const lastLoadedRef = useRef({ playlist: currentPlaylist, index: currentTrackIndex });
  const isLocalActionRef = useRef(false);

  const playlist = MUSIC_PLAYLISTS[currentPlaylist];
  const currentVideo = playlist.videos[currentTrackIndex] || playlist.videos[0];

  const { ready: playerReady, load, play, pause, getState } = useYouTubeAudioPlayer({
    containerId: playerContainerId.current,
    initialVideoId: currentVideo.id,
    volume,
    muted: isMuted,
    onStateChange: (state) => {
      if (state === 1) {
        consecutiveFailureRef.current = 0;
        setPlaybackError(null);
      }
      // ENDED - auto-next
      if (state === 0) {
        if (!musicPlaying || !isActive) return;
        consecutiveFailureRef.current = 0;
        handleNext();
      }
    },
    onError: (code) => {
      if (!musicPlaying || !isActive) return;
      consecutiveFailureRef.current += 1;
      const message =
        code === 101 || code === 150
          ? "This track can't be played (embedding restricted)."
          : `This track can't be played (error ${code}).`;
      setPlaybackError(message);
      const maxFailures = Math.min(MAX_CONSECUTIVE_FAILURES_BEFORE_STOP, playlist.videos.length);
      if (consecutiveFailureRef.current >= maxFailures) {
        onMusicStateChange(currentPlaylist, currentTrackIndex, false);
        setPlaybackError("Couldn't play tracks in this playlist. Try another.");
        pause();
        return;
      }
      if (skipTimeoutRef.current) window.clearTimeout(skipTimeoutRef.current);
      skipTimeoutRef.current = window.setTimeout(() => handleNext(), 700);
    },
  });

  // React to realtime changes from other participants
  useEffect(() => {
    if (!playerReady) return;
    // If the track or playlist changed from remote
    const changed =
      lastLoadedRef.current.playlist !== currentPlaylist ||
      lastLoadedRef.current.index !== currentTrackIndex;

    if (changed) {
      const video = MUSIC_PLAYLISTS[currentPlaylist].videos[currentTrackIndex];
      if (video) {
        lastLoadedRef.current = { playlist: currentPlaylist, index: currentTrackIndex };
        setPlaybackError(null);
        consecutiveFailureRef.current = 0;
        load(video.id, musicPlaying);
        if (musicPlaying) play();
      }
    } else if (!isLocalActionRef.current) {
      // Same track, but play/pause state may have changed
      if (musicPlaying && isActive) {
        const state = getState();
        if (state !== 1) play();
      } else {
        pause();
      }
    }
    isLocalActionRef.current = false;
  }, [currentPlaylist, currentTrackIndex, musicPlaying, playerReady, isActive, load, play, pause, getState]);

  const handleNext = useCallback(() => {
    const nextIndex = (currentTrackIndex + 1) % playlist.videos.length;
    isLocalActionRef.current = true;
    lastLoadedRef.current = { playlist: currentPlaylist, index: nextIndex };
    const nextVideo = playlist.videos[nextIndex];
    setPlaybackError(null);
    load(nextVideo.id, true);
    play();
    onMusicStateChange(currentPlaylist, nextIndex, true);
  }, [currentPlaylist, currentTrackIndex, playlist.videos, load, play, onMusicStateChange]);

  const handlePlayPause = useCallback(() => {
    if (!isActive || !playerReady) {
      if (!playerReady) setPlaybackError("Loading music player…");
      return;
    }
    setPlaybackError(null);
    isLocalActionRef.current = true;

    if (musicPlaying) {
      pause();
      onMusicStateChange(currentPlaylist, currentTrackIndex, false);
    } else {
      consecutiveFailureRef.current = 0;
      const video = MUSIC_PLAYLISTS[currentPlaylist].videos[currentTrackIndex];
      load(video.id, true);
      play();
      onMusicStateChange(currentPlaylist, currentTrackIndex, true);
    }
  }, [isActive, playerReady, musicPlaying, currentPlaylist, currentTrackIndex, load, play, pause, onMusicStateChange]);

  const handlePlaylistChange = useCallback(
    (key: PlaylistKey) => {
      if (!isActive || !playerReady) return;
      isLocalActionRef.current = true;
      lastLoadedRef.current = { playlist: key, index: 0 };
      const video = MUSIC_PLAYLISTS[key].videos[0];
      setPlaybackError(null);
      consecutiveFailureRef.current = 0;
      load(video.id, true);
      play();
      onMusicStateChange(key, 0, true);
    },
    [isActive, playerReady, load, play, onMusicStateChange]
  );

  const handleTrackSelect = useCallback(
    (idx: number) => {
      if (!isActive || !playerReady) return;
      isLocalActionRef.current = true;
      lastLoadedRef.current = { playlist: currentPlaylist, index: idx };
      const video = MUSIC_PLAYLISTS[currentPlaylist].videos[idx];
      setPlaybackError(null);
      consecutiveFailureRef.current = 0;
      load(video.id, true);
      play();
      onMusicStateChange(currentPlaylist, idx, true);
    },
    [currentPlaylist, isActive, playerReady, load, play, onMusicStateChange]
  );

  // Stop playback when focus mode becomes inactive
  useEffect(() => {
    if (isActive) return;
    pause();
  }, [isActive, pause]);

  // Media session metadata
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
    navigator.mediaSession.playbackState = musicPlaying && isActive ? "playing" : "paused";
  }, [currentVideo, playlist.name, musicPlaying, isActive]);

  // Visibility resume
  useEffect(() => {
    const onVisibilityChange = () => {
      if (!musicPlaying || !isActive || !playerReady) return;
      window.setTimeout(() => {
        const state = getState();
        if (state === 2 || state === -1 || state === 5) play();
      }, 120);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [getState, isActive, musicPlaying, play, playerReady]);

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
        {/* YouTube player container */}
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
                {musicPlaying && isActive && playerReady && !playbackError && (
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
            >
              {musicPlaying && isActive ? (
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
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>

            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
            </CollapsibleTrigger>
          </div>
        </div>

        {/* Expanded Content */}
        <CollapsibleContent>
          <div className="px-3 pb-3 space-y-3 border-t border-border/30 pt-3">
            {/* Volume */}
            <div className="flex items-center gap-3">
              <Volume2 className="h-4 w-4 text-muted-foreground" />
              <Slider value={[volume]} onValueChange={([v]) => setVolume(v)} max={100} step={1} className="flex-1" />
              <span className="text-xs text-muted-foreground w-8">{volume}%</span>
            </div>

            {/* Playlists */}
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground font-medium">Playlists</p>
              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                {(Object.keys(MUSIC_PLAYLISTS) as PlaylistKey[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => handlePlaylistChange(key)}
                    className={`flex items-center gap-2 p-2 rounded-lg text-left text-sm transition-colors ${
                      currentPlaylist === key ? "bg-primary/20 text-primary" : "bg-muted/30 hover:bg-muted/50"
                    }`}
                  >
                    <span>{MUSIC_PLAYLISTS[key].icon}</span>
                    <span className="truncate">{MUSIC_PLAYLISTS[key].name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tracks */}
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground font-medium">Tracks</p>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {playlist.videos.map((video, idx) => (
                  <button
                    key={video.id}
                    onClick={() => handleTrackSelect(idx)}
                    className={`w-full flex items-center gap-2 p-2 rounded-lg text-left text-sm transition-colors ${
                      currentTrackIndex === idx ? "bg-primary/20 text-primary" : "hover:bg-muted/30"
                    }`}
                  >
                    {currentTrackIndex === idx && musicPlaying && isActive ? (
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
