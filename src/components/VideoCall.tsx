import { useState } from 'react';
import { 
  Mic, MicOff, Video, VideoOff, Phone, PhoneOff, 
  Maximize2, Minimize2, AlertCircle, Wifi, WifiOff,
  ChevronDown, ChevronUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useVideoCall, NetworkQuality } from '@/hooks/useVideoCall';
import { VideoCallParticipant } from '@/components/VideoCallParticipant';
import { cn } from '@/lib/utils';

interface VideoCallProps {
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
        return 'Poor connection';
      default:
        return 'Checking...';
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
        <TooltipContent>{getQualityLabel()}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export const VideoCall = ({ roomCode, userName, sessionId }: VideoCallProps) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const {
    isConnected,
    isConnecting,
    isMuted,
    isVideoEnabled,
    error,
    participants,
    networkQuality,
    connect,
    disconnect,
    toggleMute,
    toggleVideo,
    startAudio,
  } = useVideoCall({
    roomCode,
    userName,
    sessionId,
  });

  const handleToggleCall = async () => {
    if (isConnected) {
      await disconnect();
    } else {
      await connect();
      await startAudio();
    }
  };

  const localParticipant = participants.find(p => p.identity === sessionId);
  const remoteParticipants = participants.filter(p => p.identity !== sessionId);

  return (
    <div className={cn(
      'bg-card/40 backdrop-blur-md border border-border/50 overflow-hidden transition-all',
      isFullscreen && 'fixed inset-4 z-50 rounded-2xl'
    )}>
      {/* Header */}
      <div className="p-3 border-b border-border/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Video className="h-5 w-5" />
          <h3 className="font-semibold">Video Call</h3>
          {isConnected && (
            <>
              <span className="text-xs text-muted-foreground">
                ({participants.length} in call)
              </span>
              <NetworkQualityIndicator quality={networkQuality} />
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isConnected && (
            <>
              {/* Video toggle */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={isVideoEnabled ? 'default' : 'outline'}
                      size="icon"
                      className="h-8 w-8"
                      onClick={toggleVideo}
                    >
                      {isVideoEnabled ? (
                        <Video className="h-4 w-4" />
                      ) : (
                        <VideoOff className="h-4 w-4" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {isVideoEnabled ? 'Turn off camera' : 'Turn on camera'}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {/* Mute toggle */}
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
                  <TooltipContent>{isMuted ? 'Unmute' : 'Mute'}</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {/* Fullscreen toggle */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setIsFullscreen(!isFullscreen)}
                    >
                      {isFullscreen ? (
                        <Minimize2 className="h-4 w-4" />
                      ) : (
                        <Maximize2 className="h-4 w-4" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </>
          )}

          {/* Join/Leave button */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={isConnected ? 'destructive' : 'default'}
                  size="sm"
                  onClick={handleToggleCall}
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
                      Join Call
                    </>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {isConnected ? 'Leave video call' : 'Join video call'}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Collapse toggle when connected */}
          {isConnected && !isFullscreen && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="p-3 bg-destructive/10 border-b border-destructive/20 flex items-center gap-2 text-destructive text-sm">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Video grid */}
      <Collapsible open={isConnected && (isExpanded || isFullscreen)}>
        <CollapsibleContent>
          <div className={cn(
            'p-3',
            isFullscreen ? 'h-[calc(100%-60px)]' : 'max-h-80'
          )}>
            {participants.length > 0 ? (
              <div className={cn(
                'grid gap-2 h-full',
                participants.length === 1 && 'grid-cols-1',
                participants.length === 2 && 'grid-cols-2',
                participants.length >= 3 && participants.length <= 4 && 'grid-cols-2 grid-rows-2',
                participants.length > 4 && 'grid-cols-3 grid-rows-2'
              )}>
                {/* In fullscreen with multiple participants, show first remote as large */}
                {isFullscreen && remoteParticipants.length > 0 ? (
                  <>
                    {/* Large main video */}
                    <div className="col-span-2 row-span-2">
                      <VideoCallParticipant
                        participant={remoteParticipants[0]}
                        isCurrentUser={false}
                        isLarge
                      />
                    </div>
                    {/* Smaller side videos */}
                    <div className="flex flex-col gap-2">
                      {localParticipant && (
                        <VideoCallParticipant
                          participant={localParticipant}
                          isCurrentUser
                        />
                      )}
                      {remoteParticipants.slice(1).map((p) => (
                        <VideoCallParticipant
                          key={p.identity}
                          participant={p}
                          isCurrentUser={false}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  // Regular grid layout
                  participants.map((p) => (
                    <VideoCallParticipant
                      key={p.identity}
                      participant={p}
                      isCurrentUser={p.identity === sessionId}
                      isLarge={participants.length <= 2}
                    />
                  ))
                )}
              </div>
            ) : (
              <div className="text-center text-sm text-muted-foreground py-8">
                No one else in the call yet
              </div>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Not connected state */}
      {!isConnected && !isConnecting && !error && (
        <div className="p-4 text-center text-sm text-muted-foreground">
          Click "Join Call" to start a video call with others in this room
        </div>
      )}
    </div>
  );
};
