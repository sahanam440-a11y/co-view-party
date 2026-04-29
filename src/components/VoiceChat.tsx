import { Mic, MicOff, Phone, PhoneOff, Volume2, AlertCircle, Wifi, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useVoiceChat, VoiceParticipant, NetworkQuality } from '@/hooks/useVoiceChat';
import { cn } from '@/lib/utils';

interface VoiceChatProps {
  roomCode: string;
  userName: string;
  sessionId: string;
}

const NetworkQualityIndicator = ({ quality }: { quality: NetworkQuality }) => {
  const getQualityColor = () => {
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

  const getQualityLabel = () => {
    switch (quality) {
      case 'excellent':
        return 'Excellent connection';
      case 'good':
        return 'Good connection';
      case 'poor':
        return 'Poor connection - voice may be unclear';
      default:
        return 'Checking connection...';
    }
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn('flex items-center gap-1', getQualityColor())}>
            {quality === 'poor' ? (
              <WifiOff className="h-4 w-4" />
            ) : (
              <Wifi className="h-4 w-4" />
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          {getQualityLabel()}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export const VoiceChat = ({ roomCode, userName, sessionId }: VoiceChatProps) => {
  const {
    isConnected,
    isConnecting,
    isMuted,
    error,
    participants,
    networkQuality,
    connect,
    disconnect,
    toggleMute,
    startAudio,
  } = useVoiceChat({
    roomCode,
    userName,
    sessionId,
    enabled: true,
  });

  const handleToggleVoice = async () => {
    if (isConnected) {
      await disconnect();
    } else {
      await connect();
      // Start audio playback (required by browsers)
      await startAudio();
    }
  };

  const voiceParticipantsCount = participants.filter(p => !p.isMuted).length;

  return (
    <div className="relative glass-premium ring-luxe border border-white/10 rounded-2xl overflow-hidden shadow-[0_12px_40px_-20px_hsl(var(--aura-secondary)/0.35)]">
      <div className="pointer-events-none absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_100%_0%,hsl(var(--aura-secondary)/0.15),transparent_60%)]" />
      {/* Header */}
      <div className="relative p-3 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Volume2 className="h-5 w-5 text-[hsl(var(--aura-secondary))]" />
          <h3 className="font-semibold">Voice Chat</h3>
          {isConnected && (
            <>
              <span className="text-xs text-muted-foreground">
                ({voiceParticipantsCount} active)
              </span>
              <NetworkQualityIndicator quality={networkQuality} />
            </>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {/* Mute/Unmute button - only show when connected */}
          {isConnected && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={isMuted ? 'outline' : 'default'}
                    size="icon"
                    className="h-8 w-8"
                    onClick={toggleMute}
                  >
                    {isMuted ? (
                      <MicOff className="h-4 w-4" />
                    ) : (
                      <Mic className="h-4 w-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {isMuted ? 'Unmute' : 'Mute'}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
          
          {/* Join/Leave button */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={isConnected ? 'destructive' : 'default'}
                  size="sm"
                  onClick={handleToggleVoice}
                  disabled={isConnecting}
                  className="gap-2"
                >
                  {isConnecting ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Connecting...
                    </>
                  ) : isConnected ? (
                    <>
                      <PhoneOff className="h-4 w-4" />
                      Leave
                    </>
                  ) : (
                    <>
                      <Phone className="h-4 w-4" />
                      Join Voice
                    </>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {isConnected ? 'Leave voice chat' : 'Join voice chat'}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="p-3 bg-destructive/10 border-b border-destructive/20 flex items-center gap-2 text-destructive text-sm">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Participants in voice */}
      {isConnected && participants.length > 0 && (
        <div className="p-3">
          <div className="flex flex-wrap gap-2">
            {participants.map((participant) => (
              <VoiceParticipantBadge
                key={participant.identity}
                participant={participant}
                isCurrentUser={participant.identity === sessionId}
              />
            ))}
          </div>
        </div>
      )}

      {/* Not connected state */}
      {!isConnected && !isConnecting && !error && (
        <div className="p-4 text-center text-sm text-muted-foreground">
          Click "Join Voice" to start talking with others in this room
        </div>
      )}
    </div>
  );
};

interface VoiceParticipantBadgeProps {
  participant: VoiceParticipant;
  isCurrentUser: boolean;
}

const VoiceParticipantBadge = ({ participant, isCurrentUser }: VoiceParticipantBadgeProps) => {
  return (
    <div
      className={cn(
        'flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-all',
        participant.isSpeaking
          ? 'bg-primary/20 border-2 border-primary ring-2 ring-primary/30'
          : participant.isMuted
            ? 'bg-muted/50 border border-border/50'
            : 'bg-card border border-border'
      )}
    >
      {/* Speaking indicator */}
      <div className="relative">
        {participant.isMuted ? (
          <MicOff className="h-3.5 w-3.5 text-muted-foreground" />
        ) : (
          <Mic
            className={cn(
              'h-3.5 w-3.5 transition-colors',
              participant.isSpeaking ? 'text-primary' : 'text-foreground'
            )}
          />
        )}
        {participant.isSpeaking && (
          <span className="absolute -top-0.5 -right-0.5 h-2 w-2 bg-primary rounded-full animate-pulse" />
        )}
      </div>
      
      <span className={cn(
        'font-medium',
        participant.isMuted && 'text-muted-foreground'
      )}>
        {participant.name}
        {isCurrentUser && <span className="text-muted-foreground"> (you)</span>}
      </span>
    </div>
  );
};
