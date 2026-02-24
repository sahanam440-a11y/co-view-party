import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type YouTubePlayerState = -1 | 0 | 1 | 2 | 3 | 5;

type UseYouTubeAudioPlayerArgs = {
  containerId: string;
  initialVideoId: string;
  volume: number;
  muted: boolean;
  onStateChange?: (state: YouTubePlayerState) => void;
  onError?: (code: number) => void;
  onReady?: () => void;
};

const ensureYouTubeIFrameApi = () => {
  if (window.YT && window.YT.Player) return;

  const existingScript = document.getElementById("youtube-iframe-api");
  if (!existingScript) {
    const tag = document.createElement("script");
    tag.id = "youtube-iframe-api";
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  }
};

export const useYouTubeAudioPlayer = ({
  containerId,
  initialVideoId,
  volume,
  muted,
  onStateChange,
  onError,
  onReady,
}: UseYouTubeAudioPlayerArgs) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const playerRef = useRef<any>(null);
  const [ready, setReady] = useState(false);

  const callbacksRef = useRef({ onStateChange, onError, onReady });
  callbacksRef.current = { onStateChange, onError, onReady };

  // Load API script once
  useEffect(() => {
    ensureYouTubeIFrameApi();
  }, []);

  // Init player once per container
  useEffect(() => {
    let cancelled = false;

    const initPlayer = () => {
      if (cancelled) return;
      if (!window.YT?.Player) return;
      if (playerRef.current) return;

      setReady(false);

      playerRef.current = new window.YT.Player(
        containerId,
        {
          height: "1",
          width: "1",
          videoId: initialVideoId,
          // Prefer the privacy-enhanced domain (also tends to behave better on mobile).
          host: "https://www.youtube-nocookie.com",
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event: any) => {
              if (cancelled) return;
              setReady(true);
              try {
                event.target.setVolume?.(volume);
                if (muted) event.target.mute?.();
              } catch {
                // ignore
              }
              callbacksRef.current.onReady?.();
            },
            onStateChange: (event: any) => {
              callbacksRef.current.onStateChange?.(event.data as YouTubePlayerState);
            },
            onError: (event: any) => {
              callbacksRef.current.onError?.(event.data as number);
            },
          },
        } as any
      );
    };

    if (window.YT?.Player) {
      // Ensure container node is in DOM
      setTimeout(initPlayer, 50);
    } else {
      const originalCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        originalCallback?.();
        initPlayer();
      };
    }

    return () => {
      cancelled = true;
      if (playerRef.current) {
        try {
          playerRef.current.destroy?.();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
      setReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerId]);

  // Keep volume/mute in sync
  useEffect(() => {
    if (!playerRef.current || !ready) return;
    try {
      playerRef.current.setVolume?.(volume);
    } catch {
      // ignore
    }
  }, [volume, ready]);

  useEffect(() => {
    if (!playerRef.current || !ready) return;
    try {
      if (muted) playerRef.current.mute?.();
      else playerRef.current.unMute?.();
    } catch {
      // ignore
    }
  }, [muted, ready]);

  const api = useMemo(() => {
    const safe = <T,>(fn: () => T) => {
      try {
        return fn();
      } catch {
        return undefined;
      }
    };

    const load = (videoId: string, autoplay: boolean) => {
      if (!playerRef.current) return;
      safe(() => {
        if (autoplay) playerRef.current.loadVideoById?.(videoId);
        else playerRef.current.cueVideoById?.(videoId);
      });
    };

    const play = () => {
      if (!playerRef.current) return;
      safe(() => playerRef.current.playVideo?.());
    };

    const pause = () => {
      if (!playerRef.current) return;
      safe(() => playerRef.current.pauseVideo?.());
    };

    const getState = () => {
      if (!playerRef.current) return undefined;
      return safe(() => playerRef.current.getPlayerState?.()) as
        | YouTubePlayerState
        | undefined;
    };

    return { load, play, pause, getState, playerRef };
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback((videoId: string, autoplay: boolean) => api.load(videoId, autoplay), [api]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const play = useCallback(() => api.play(), [api]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pause = useCallback(() => api.pause(), [api]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const getState = useCallback(() => api.getState(), [api]);

  return {
    ready,
    playerRef: api.playerRef,
    load,
    play,
    pause,
    getState,
  };
};
