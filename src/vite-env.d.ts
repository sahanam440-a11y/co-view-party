/// <reference types="vite/client" />

// YouTube IFrame API types
interface YTPlayerEvent {
  target: {
    playVideo(): void;
    pauseVideo(): void;
    stopVideo(): void;
     seekTo(seconds: number, allowSeekAhead?: boolean): void;
     getCurrentTime(): number;
     getDuration(): number;
    mute(): void;
    unMute(): void;
    setVolume(volume: number): void;
    getVolume(): number;
    destroy(): void;
  };
  data: number;
}

interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  stopVideo(): void;
   seekTo(seconds: number, allowSeekAhead?: boolean): void;
   getCurrentTime(): number;
   getDuration(): number;
  mute(): void;
  unMute(): void;
  setVolume(volume: number): void;
  getVolume(): number;
  destroy(): void;
}

interface YTPlayerOptions {
  height?: string | number;
  width?: string | number;
  videoId?: string;
  playerVars?: {
    autoplay?: 0 | 1;
    controls?: 0 | 1;
    disablekb?: 0 | 1;
    fs?: 0 | 1;
    modestbranding?: 0 | 1;
    rel?: 0 | 1;
    start?: number;
  };
  events?: {
    onReady?: (event: YTPlayerEvent) => void;
    onStateChange?: (event: YTPlayerEvent) => void;
    onError?: (event: YTPlayerEvent) => void;
  };
}

interface YT {
  Player: {
    new (elementId: string, options: YTPlayerOptions): YTPlayer;
  };
  PlayerState: {
    UNSTARTED: -1;
    ENDED: 0;
    PLAYING: 1;
    PAUSED: 2;
    BUFFERING: 3;
    CUED: 5;
  };
}

declare global {
  interface Window {
    YT?: YT;
    onYouTubeIframeAPIReady?: () => void;
  }
}
