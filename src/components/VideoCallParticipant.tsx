import { useEffect, useRef } from 'react';
import { Track } from 'livekit-client';
import { Mic, MicOff, VideoOff, Wifi, WifiOff, Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { VideoParticipant, NetworkQuality } from '@/hooks/useVideoCall';

interface VideoCallParticipantProps {
  participant: VideoParticipant;
  isCurrentUser: boolean;
  isSpotlight?: boolean;
  isThumbnail?: boolean;
  showScreenShare?: boolean;
  screenShareFitMode?: 'fit' | 'fill';
  onClick?: () => void;
}

export const VideoCallParticipant = ({ 
  participant, 
  isCurrentUser,
  isSpotlight = false,
  isThumbnail = false,
  showScreenShare = false,
  screenShareFitMode = 'fit',
  onClick,
}: VideoCallParticipantProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const screenRef = useRef<HTMLVideoElement>(null);

  // Attach camera video track
  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement || !participant.videoTrack) return;

    const publication = participant.videoTrack;
    if (publication.track) {
      const mediaTrack = publication.track;
      if (mediaTrack.kind === Track.Kind.Video) {
        mediaTrack.attach(videoElement);
      }
    }

    return () => {
      if (publication.track) {
        publication.track.detach(videoElement);
      }
    };
  }, [participant.videoTrack]);

  // Attach screen share track
  useEffect(() => {
    const screenElement = screenRef.current;
    if (!screenElement || !participant.screenTrack) return;

    const publication = participant.screenTrack;
    if (publication.track) {
      const mediaTrack = publication.track;
      if (mediaTrack.kind === Track.Kind.Video) {
        mediaTrack.attach(screenElement);
      }
    }

    return () => {
      if (publication.track) {
        publication.track.detach(screenElement);
      }
    };
  }, [participant.screenTrack]);

  const getQualityColor = (quality: NetworkQuality) => {
    switch (quality) {
      case 'excellent':
        return 'text-primary';
      case 'good':
        return 'text-secondary';
      case 'poor':
        return 'text-destructive';
      default:
        return 'text-muted-foreground';
    }
  };

  // Screen share view
  if (showScreenShare && participant.isScreenSharing && participant.screenTrack) {
    return (
      <div 
        className={cn(
          'relative overflow-hidden bg-background h-full w-full',
          isSpotlight ? 'rounded-none' : 'rounded-2xl'
        )}
        onClick={onClick}
      >
        <video
          ref={screenRef}
          autoPlay
          playsInline
          muted
          className={cn(
            "absolute inset-0 w-full h-full",
            screenShareFitMode === 'fit' ? 'object-contain' : 'object-cover'
          )}
        />

        {/* Screen share badge */}
        <div className="absolute top-4 left-4 flex items-center gap-2 bg-primary text-primary-foreground px-3 py-1.5 rounded-full text-sm font-medium shadow-lg backdrop-blur-sm">
          <Monitor className="h-4 w-4" />
          <span>{isCurrentUser ? 'Your screen' : `${participant.name}'s screen`}</span>
        </div>
      </div>
    );
  }

  // Thumbnail view (small, minimal info)
  if (isThumbnail) {
    return (
      <div 
        className={cn(
          'relative overflow-hidden bg-muted/90 h-full w-full rounded-xl cursor-pointer transition-all duration-200',
          'hover:ring-2 hover:ring-primary hover:scale-[1.02]',
          participant.isSpeaking && 'ring-2 ring-primary'
        )}
        onClick={onClick}
      >
        {participant.isVideoEnabled ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted={isCurrentUser}
            className={cn(
              'absolute inset-0 w-full h-full object-cover',
              isCurrentUser && 'scale-x-[-1]'
            )}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-muted to-muted/80">
            <div className="w-10 h-10 flex items-center justify-center font-bold text-lg text-primary-foreground bg-primary rounded-full">
              {participant.name.charAt(0).toUpperCase()}
            </div>
          </div>
        )}

        {/* Minimal overlay */}
        <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-background/90 to-transparent" />
        
        <div className="absolute bottom-1 left-1.5 right-1.5 flex items-center justify-between">
          <span className="text-[10px] font-medium text-foreground truncate drop-shadow-lg">
            {isCurrentUser ? 'You' : participant.name.split(' ')[0]}
          </span>
          {participant.isMuted && (
            <div className="w-4 h-4 flex items-center justify-center rounded-full bg-destructive">
              <MicOff className="h-2.5 w-2.5 text-destructive-foreground" />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Spotlight/Main view
  return (
    <div 
      className={cn(
        'relative overflow-hidden h-full w-full transition-all duration-300',
        isSpotlight ? 'bg-background rounded-none' : 'bg-muted/90 rounded-2xl cursor-pointer hover:ring-2 hover:ring-primary/50',
        participant.isSpeaking && !isSpotlight && 'ring-2 ring-primary'
      )}
      onClick={onClick}
    >
      {/* Video */}
      {participant.isVideoEnabled ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isCurrentUser}
          className={cn(
            'absolute inset-0 w-full h-full',
            isSpotlight ? 'object-contain' : 'object-cover',
            isCurrentUser && 'scale-x-[-1]'
          )}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-muted via-muted/90 to-muted/80">
          <div 
            className={cn(
              'flex items-center justify-center font-bold text-primary-foreground bg-gradient-to-br from-primary to-primary/80 shadow-2xl',
              isSpotlight ? 'w-32 h-32 text-5xl rounded-full' : 'w-20 h-20 text-3xl rounded-full'
            )}
          >
            {participant.name.charAt(0).toUpperCase()}
          </div>
        </div>
      )}

      {/* Top gradient for badges */}
      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-background/55 to-transparent pointer-events-none" />

      {/* Bottom gradient for info */}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background/80 via-background/50 to-transparent pointer-events-none" />

      {/* Screen sharing indicator */}
      {participant.isScreenSharing && !showScreenShare && (
        <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-primary text-primary-foreground px-2.5 py-1 rounded-full text-xs font-medium shadow-lg">
          <Monitor className="h-3.5 w-3.5" />
          <span>Sharing</span>
        </div>
      )}

      {/* Network quality - top right */}
      <div className={cn(
        'absolute top-3 right-3 flex items-center gap-1.5 px-2 py-1 rounded-full backdrop-blur-sm',
        isSpotlight ? 'bg-background/60' : 'bg-background/45'
      )}>
        <div className={getQualityColor(participant.connectionQuality)}>
          {participant.connectionQuality === 'poor' ? (
            <WifiOff className="h-3.5 w-3.5" />
          ) : (
            <Wifi className="h-3.5 w-3.5" />
          )}
        </div>
      </div>

      {/* Bottom info bar */}
      <div className="absolute bottom-0 left-0 right-0 p-4 flex items-end justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <span className={cn(
          'font-semibold text-foreground drop-shadow-lg truncate',
            isSpotlight ? 'text-lg' : 'text-base'
          )}>
            {participant.name}
            {isCurrentUser && (
              <span className="ml-2 text-foreground/70 font-normal text-sm">(You)</span>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Mute indicator */}
          <div className={cn(
            'flex items-center justify-center rounded-full transition-all shadow-lg',
            isSpotlight ? 'h-10 w-10' : 'h-8 w-8',
            participant.isMuted 
              ? 'bg-destructive' 
              : participant.isSpeaking 
                ? 'bg-primary animate-pulse' 
                : 'bg-background/70 backdrop-blur-sm'
          )}>
            {participant.isMuted ? (
              <MicOff className={cn('text-destructive-foreground', isSpotlight ? 'h-5 w-5' : 'h-4 w-4')} />
            ) : (
              <Mic className={cn('text-foreground', isSpotlight ? 'h-5 w-5' : 'h-4 w-4')} />
            )}
          </div>

          {/* Video off indicator */}
          {!participant.isVideoEnabled && (
            <div className={cn(
              'flex items-center justify-center rounded-full bg-background/70 backdrop-blur-sm shadow-lg',
              isSpotlight ? 'h-10 w-10' : 'h-8 w-8'
            )}>
              <VideoOff className={cn('text-foreground', isSpotlight ? 'h-5 w-5' : 'h-4 w-4')} />
            </div>
          )}
        </div>
      </div>

      {/* Speaking glow effect */}
      {participant.isSpeaking && (
        <div className="absolute inset-0 pointer-events-none">
          <div className={cn(
            'absolute inset-0 border-[3px] border-primary',
            isSpotlight ? 'rounded-none' : 'rounded-2xl'
          )} 
          style={{ 
            boxShadow: '0 0 20px hsl(var(--primary) / 0.4), inset 0 0 20px hsl(var(--primary) / 0.1)' 
          }}
          />
        </div>
      )}
    </div>
  );
};