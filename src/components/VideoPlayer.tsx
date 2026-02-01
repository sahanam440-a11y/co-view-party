import { useMemo } from 'react';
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

export const VideoPlayer = (props: VideoPlayerProps) => {
  const platform = useMemo(() => detectVideoPlatform(props.videoUrl), [props.videoUrl]);
  
  // Use the appropriate player based on detected platform
  if (platform === 'vimeo') {
    return VimeoPlayer({
      videoUrl: props.videoUrl,
      videoTitle: props.videoTitle,
      playbackState: props.playbackState,
      playbackPosition: props.playbackPosition,
      onPlaybackChange: props.onPlaybackChange,
      onNextVideo: props.onNextVideo,
    });
  }
  
  // Default to YouTube player
  return YouTubePlayer(props);
};
