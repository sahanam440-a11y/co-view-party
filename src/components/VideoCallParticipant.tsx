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
        return 'text-green-400';
      case 'good':
        return 'text-yellow-400';
      case 'poor':
        return 'text-red-400';
      default:
        return 'text-white/60';
    }
  };

  return (
    <div 
      className={cn(
        'relative overflow-hidden bg-gradient-to-br from-muted/80 to-muted/40 backdrop-blur-sm transition-all duration-300 h-full w-full',
        participant.isSpeaking 
          ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' 
          : 'ring-1 ring-border/30',
        isLarge ? 'rounded-2xl' : 'rounded-xl'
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
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
          <div 
            className={cn(
              'flex items-center justify-center font-bold text-primary-foreground bg-gradient-to-br from-primary to-primary/80 shadow-lg',
              isLarge 
                ? 'w-24 h-24 text-4xl rounded-3xl' 
                : 'w-14 h-14 text-xl rounded-2xl'
            )}
          >
            {participant.name.charAt(0).toUpperCase()}
          </div>
        </div>
      )}

      {/* Gradient overlay for text visibility */}
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/30 to-transparent pointer-events-none" />

      {/* Name and status bar */}
      <div className="absolute bottom-0 left-0 right-0 p-3 flex items-end justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <span className={cn(
            'font-medium text-white truncate drop-shadow-md',
            isLarge ? 'text-base' : 'text-sm'
          )}>
            {participant.name}
            {isCurrentUser && (
              <span className="ml-1 text-white/70 font-normal">(You)</span>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Network quality */}
          <div className={cn(
            'flex items-center justify-center',
            getQualityColor(participant.connectionQuality)
          )}>
            {participant.connectionQuality === 'poor' ? (
              <WifiOff className={isLarge ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
            ) : (
              <Wifi className={isLarge ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
            )}
          </div>

          {/* Mute indicator */}
          <div className={cn(
            'flex items-center justify-center rounded-full transition-all',
            isLarge ? 'h-8 w-8' : 'h-6 w-6',
            participant.isMuted 
              ? 'bg-red-500/90' 
              : participant.isSpeaking 
                ? 'bg-primary animate-pulse' 
                : 'bg-white/20 backdrop-blur-sm'
          )}>
            {participant.isMuted ? (
              <MicOff className={cn('text-white', isLarge ? 'h-4 w-4' : 'h-3 w-3')} />
            ) : (
              <Mic className={cn('text-white', isLarge ? 'h-4 w-4' : 'h-3 w-3')} />
            )}
          </div>

          {/* Video off indicator */}
          {!participant.isVideoEnabled && (
            <div className={cn(
              'flex items-center justify-center rounded-full bg-white/20 backdrop-blur-sm',
              isLarge ? 'h-8 w-8' : 'h-6 w-6'
            )}>
              <VideoOff className={cn('text-white', isLarge ? 'h-4 w-4' : 'h-3 w-3')} />
            </div>
          )}
        </div>
      </div>

      {/* Speaking indicator glow effect */}
      {participant.isSpeaking && (
        <div className="absolute inset-0 pointer-events-none">
          <div className={cn(
            'absolute inset-0 border-2 border-primary animate-pulse',
            isLarge ? 'rounded-2xl' : 'rounded-xl'
          )} />
        </div>
      )}
    </div>
  );
};
