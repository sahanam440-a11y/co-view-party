import { useMemo, ReactNode } from 'react';
import { YouTubePlayer } from './YouTubePlayer';
import { VimeoPlayer, extractVimeoId } from './VimeoPlayer';

interface VideoPlayerProps {
  videoUrl: string | null;
  videoTitle: string | null;
  playbackState: string;
  playbackPosition: number;
  isHost: boolean;
  onPlaybackChange: (state: string, position: number) => void;
  onNextVideo: () => void;
}

export interface VideoPlayerAPI {
  renderVideoOnly: () => ReactNode;
  renderControls: () => ReactNode;
}

// Detect video platform from URL
export const detectVideoPlatform = (url: string | null): 'youtube' | 'vimeo' | null => {
  if (!url) return null;
  
  const trimmed = url.trim().toLowerCase();
  
  // Check for Vimeo
  if (
    trimmed.includes('vimeo.com') ||
    trimmed.includes('player.vimeo.com') ||
    /^\d+$/.test(url.trim()) // Pure numeric ID could be Vimeo
  ) {
    // Verify it's actually a valid Vimeo ID
    if (extractVimeoId(url)) {
      return 'vimeo';
    }
  }
  
  // Check for YouTube
  if (
    trimmed.includes('youtube.com') ||
    trimmed.includes('youtu.be') ||
    trimmed.includes('youtube-nocookie.com') ||
    trimmed.includes('music.youtube.com')
  ) {
    return 'youtube';
  }
  
  // Default to YouTube for 11-char IDs
  if (/^[a-zA-Z0-9_-]{11}$/.test(url.trim())) {
    return 'youtube';
  }
  
  return 'youtube'; // Default fallback
};

// Get thumbnail URL based on platform
export const getVideoThumbnail = (url: string, platform: 'youtube' | 'vimeo'): string | null => {
  if (platform === 'youtube') {
    // Extract YouTube video ID
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|shorts\/|live\/)([a-zA-Z0-9_-]{11})/);
    const videoId = match?.[1] || (url.match(/^[a-zA-Z0-9_-]{11}$/) ? url : null);
    return videoId ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` : null;
  }
  
  // Vimeo thumbnails require API call, return null for now
  return null;
};

// Hook to get video player API - call this ONCE at component top level
// This avoids hook order changes by always calling the same hook
export const useVideoPlayer = (props: VideoPlayerProps): VideoPlayerAPI => {
  const platform = useMemo(() => detectVideoPlatform(props.videoUrl), [props.videoUrl]);
  
  // Always call both hooks to maintain consistent hook order
  // This is the key fix - we call hooks unconditionally
  const youtubeAPI = YouTubePlayer({
    videoUrl: platform === 'youtube' ? props.videoUrl : null,
    videoTitle: platform === 'youtube' ? props.videoTitle : null,
    playbackState: props.playbackState,
    playbackPosition: props.playbackPosition,
    isHost: props.isHost,
    onPlaybackChange: props.onPlaybackChange,
    onNextVideo: props.onNextVideo,
  });
  
  const vimeoAPI = VimeoPlayer({
    videoUrl: platform === 'vimeo' ? props.videoUrl : null,
    videoTitle: platform === 'vimeo' ? props.videoTitle : null,
    playbackState: props.playbackState,
    playbackPosition: props.playbackPosition,
    onPlaybackChange: props.onPlaybackChange,
    onNextVideo: props.onNextVideo,
  });
  
  // Return the appropriate API based on platform
  if (platform === 'vimeo') {
    return vimeoAPI;
  }
  
  return youtubeAPI;
};

// Legacy function for backwards compatibility - will be deprecated
export const VideoPlayer = (props: VideoPlayerProps): VideoPlayerAPI => {
  return useVideoPlayer(props);
};
