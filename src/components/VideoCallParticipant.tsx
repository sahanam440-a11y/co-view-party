import { useEffect, useRef } from 'react';
import { Track } from 'livekit-client';
import { Mic, MicOff, VideoOff, Wifi, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { VideoParticipant, NetworkQuality } from '@/hooks/useVideoCall';

interface VideoCallParticipantProps {
  participant: VideoParticipant;
  isCurrentUser: boolean;
  isLarge?: boolean;
}

export const VideoCallParticipant = ({ 
  participant, 
  isCurrentUser,
  isLarge = false 
}: VideoCallParticipantProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!videoRef.current || !participant.videoTrack) return;

    const publication = participant.videoTrack;
    if (publication.track) {
      const mediaTrack = publication.track;
      if (mediaTrack.kind === Track.Kind.Video) {
        mediaTrack.attach(videoRef.current);
      }
    }

    return () => {
      if (publication.track) {
        publication.track.detach(videoRef.current!);
      }
    };
  }, [participant.videoTrack]);

  const getQualityColor = (quality: NetworkQuality) => {
    switch (quality) {
      case 'excellent':
        return 'text-green-500';
      case 'good':
        return 'text-yellow-500';
      case 'poor':
        return 'text-destructive';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <div 
      className={cn(
        'relative overflow-hidden bg-card/60 backdrop-blur-sm border transition-all',
        participant.isSpeaking 
          ? 'border-primary ring-2 ring-primary/30' 
          : 'border-border/50',
        isLarge ? 'rounded-xl' : 'rounded-lg',
        isLarge ? 'aspect-video' : 'aspect-square'
      )}
    >
      {/* Video */}
      {participant.isVideoEnabled ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isCurrentUser}
          className={cn(
            'absolute inset-0 w-full h-full object-cover',
            isCurrentUser && 'scale-x-[-1]' // Mirror local video
          )}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-card to-muted">
          <div 
            className={cn(
              'flex items-center justify-center font-bold text-primary-foreground bg-primary',
              isLarge ? 'w-20 h-20 text-3xl rounded-2xl' : 'w-12 h-12 text-xl rounded-xl'
            )}
          >
            {participant.name.charAt(0).toUpperCase()}
          </div>
        </div>
      )}

      {/* Overlay gradient */}
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent" />

      {/* Name and status */}
      <div className="absolute bottom-0 left-0 right-0 p-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className={cn(
            'font-medium text-white truncate',
            isLarge ? 'text-sm' : 'text-xs'
          )}>
            {participant.name}
            {isCurrentUser && ' (You)'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Network quality */}
          <div className={getQualityColor(participant.connectionQuality)}>
            {participant.connectionQuality === 'poor' ? (
              <WifiOff className={cn(isLarge ? 'h-4 w-4' : 'h-3 w-3')} />
            ) : (
              <Wifi className={cn(isLarge ? 'h-4 w-4' : 'h-3 w-3')} />
            )}
          </div>

          {/* Mute indicator */}
          {participant.isMuted ? (
            <div className="p-1 rounded-full bg-destructive/80">
              <MicOff className={cn('text-white', isLarge ? 'h-3.5 w-3.5' : 'h-3 w-3')} />
            </div>
          ) : participant.isSpeaking ? (
            <div className="p-1 rounded-full bg-primary animate-pulse">
              <Mic className={cn('text-white', isLarge ? 'h-3.5 w-3.5' : 'h-3 w-3')} />
            </div>
          ) : (
            <div className="p-1 rounded-full bg-muted/80">
              <Mic className={cn('text-foreground', isLarge ? 'h-3.5 w-3.5' : 'h-3 w-3')} />
            </div>
          )}

          {/* Video off indicator */}
          {!participant.isVideoEnabled && (
            <div className="p-1 rounded-full bg-muted/80">
              <VideoOff className={cn('text-foreground', isLarge ? 'h-3.5 w-3.5' : 'h-3 w-3')} />
            </div>
          )}
        </div>
      </div>

      {/* Speaking indicator ring animation */}
      {participant.isSpeaking && (
        <div className="absolute inset-0 rounded-lg pointer-events-none">
          <div className="absolute inset-0 rounded-lg border-2 border-primary animate-pulse" />
        </div>
      )}
    </div>
  );
};
