import { ReactNode } from 'react';
import { YouTubePlayer } from './YouTubePlayer';

interface VideoPlayerProps {
  videoUrl: string | null;
  videoTitle: string | null;
  playbackState: string;
  playbackPosition: number;
  isHost: boolean;
  onPlaybackChange: (state: string, position: number) => void;
  onNextVideo: () => void;
  playbackCommand?: { state: string; position: number; ts: number } | null;
}

export interface VideoPlayerAPI {
  renderVideoOnly: () => ReactNode;
  renderControls: () => ReactNode;
}

// Get thumbnail URL for YouTube videos
export const getVideoThumbnail = (url: string): string | null => {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|shorts\/|live\/)([a-zA-Z0-9_-]{11})/);
  const videoId = match?.[1] || (url.match(/^[a-zA-Z0-9_-]{11}$/) ? url : null);
  return videoId ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` : null;
};

// Hook to get video player API
export const useVideoPlayer = (props: VideoPlayerProps): VideoPlayerAPI => {
  const result = YouTubePlayer({
    videoUrl: props.videoUrl,
    videoTitle: props.videoTitle,
    playbackState: props.playbackState,
    playbackPosition: props.playbackPosition,
    isHost: props.isHost,
    onPlaybackChange: props.onPlaybackChange,
    onNextVideo: props.onNextVideo,
    playbackCommand: props.playbackCommand ?? null,
  });
  return result;
};

// Legacy function for backwards compatibility
export const VideoPlayer = (props: VideoPlayerProps): VideoPlayerAPI => {
  return useVideoPlayer(props);
};
