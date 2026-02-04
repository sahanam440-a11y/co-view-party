import { useState, useRef, useEffect } from 'react';
import { 
  Mic, MicOff, Video, VideoOff, Phone, PhoneOff, 
  Maximize2, Minimize2, AlertCircle, Wifi, WifiOff,
  ChevronDown, ChevronUp, Users, Monitor, MonitorOff,
  PictureInPicture2, X, GripHorizontal
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Collapsible, CollapsibleContent } from '@/components/ui/collapsible';
import { useVideoCall, NetworkQuality } from '@/hooks/useVideoCall';
import { VideoCallParticipant } from '@/components/VideoCallParticipant';
import { useIsMobile } from '@/hooks/use-mobile';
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
  const [isPiP, setIsPiP] = useState(false);
  const [pipPosition, setPipPosition] = useState({ x: 16, y: 16 });
  const [pipSize, setPipSize] = useState({ width: 320, height: 280 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0, posX: 0, posY: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const pipRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  const MIN_PIP_WIDTH = isMobile ? 140 : 240;
  const MAX_PIP_WIDTH = isMobile ? 280 : 480;
  const MIN_PIP_HEIGHT = isMobile ? 120 : 200;
  const MAX_PIP_HEIGHT = isMobile ? 240 : 400;

  const {
    isConnected,
    isConnecting,
    isMuted,
    isVideoEnabled,
    isScreenSharing,
    error,
    participants,
    networkQuality,
    connect,
    disconnect,
    toggleMute,
    toggleVideo,
    toggleScreenShare,
    startAudio,
  } = useVideoCall({
    roomCode,
    userName,
    sessionId,
  });

  // Handle fullscreen using native Fullscreen API
  const toggleFullscreen = async () => {
    if (!containerRef.current) return;

    if (!isFullscreen) {
      try {
        if (containerRef.current.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        } else if ((containerRef.current as any).webkitRequestFullscreen) {
          await (containerRef.current as any).webkitRequestFullscreen();
        }
        setIsFullscreen(true);
        setIsPiP(false);
      } catch (err) {
        console.error('Failed to enter fullscreen:', err);
      }
    } else {
      try {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen();
        }
        setIsFullscreen(false);
      } catch (err) {
        console.error('Failed to exit fullscreen:', err);
      }
    }
  };

  // Listen for fullscreen changes (including ESC key)
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement || 
        (document as any).webkitFullscreenElement
      );
      setIsFullscreen(isCurrentlyFullscreen);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  // PiP drag handlers
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (!pipRef.current || isResizing) return;
    setIsDragging(true);
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const rect = pipRef.current.getBoundingClientRect();
    
    setDragOffset({
      x: clientX - rect.left,
      y: clientY - rect.top,
    });
  };

  // PiP resize handlers
  const handleResizeStart = (corner: string) => (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(corner);
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    setResizeStart({
      x: clientX,
      y: clientY,
      width: pipSize.width,
      height: pipSize.height,
      posX: pipPosition.x,
      posY: pipPosition.y,
    });
  };

  useEffect(() => {
    if (!isDragging && !isResizing) return;

    const handleMove = (e: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      if (isDragging) {
        const newX = Math.max(8, Math.min(window.innerWidth - pipSize.width - 8, clientX - dragOffset.x));
        const newY = Math.max(8, Math.min(window.innerHeight - pipSize.height - 8, clientY - dragOffset.y));
        setPipPosition({ x: newX, y: newY });
      }

      if (isResizing) {
        const deltaX = clientX - resizeStart.x;
        const deltaY = clientY - resizeStart.y;

        let newWidth = resizeStart.width;
        let newHeight = resizeStart.height;
        let newX = resizeStart.posX;
        let newY = resizeStart.posY;

        // Handle different corners
        if (isResizing.includes('e')) {
          newWidth = Math.max(MIN_PIP_WIDTH, Math.min(MAX_PIP_WIDTH, resizeStart.width + deltaX));
        }
        if (isResizing.includes('w')) {
          const widthChange = Math.max(MIN_PIP_WIDTH, Math.min(MAX_PIP_WIDTH, resizeStart.width - deltaX)) - resizeStart.width;
          newWidth = resizeStart.width + widthChange;
          newX = resizeStart.posX - widthChange;
        }
        if (isResizing.includes('s')) {
          newHeight = Math.max(MIN_PIP_HEIGHT, Math.min(MAX_PIP_HEIGHT, resizeStart.height + deltaY));
        }
        if (isResizing.includes('n')) {
          const heightChange = Math.max(MIN_PIP_HEIGHT, Math.min(MAX_PIP_HEIGHT, resizeStart.height - deltaY)) - resizeStart.height;
          newHeight = resizeStart.height + heightChange;
          newY = resizeStart.posY - heightChange;
        }

        // Keep within bounds
        newX = Math.max(8, Math.min(window.innerWidth - newWidth - 8, newX));
        newY = Math.max(8, Math.min(window.innerHeight - newHeight - 8, newY));

        setPipSize({ width: newWidth, height: newHeight });
        setPipPosition({ x: newX, y: newY });
      }
    };

    const handleEnd = () => {
      setIsDragging(false);
      setIsResizing(null);
    };

    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleEnd);
    document.addEventListener('touchmove', handleMove);
    document.addEventListener('touchend', handleEnd);

    return () => {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleEnd);
      document.removeEventListener('touchmove', handleMove);
      document.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging, isResizing, dragOffset, resizeStart, pipSize, MIN_PIP_WIDTH, MAX_PIP_WIDTH, MIN_PIP_HEIGHT, MAX_PIP_HEIGHT]);

  const handleToggleCall = async () => {
    if (isConnected) {
      await disconnect();
      setIsPiP(false);
    } else {
      await connect();
      await startAudio();
    }
  };

  const togglePiP = () => {
    setIsPiP(!isPiP);
    if (!isPiP) {
      // Reset position when entering PiP
      setPipPosition({ x: 16, y: window.innerHeight - (isMobile ? 140 : 260) });
    }
  };

  const localParticipant = participants.find(p => p.identity === sessionId);
  const remoteParticipants = participants.filter(p => p.identity !== sessionId);
  
  // Check if anyone is screen sharing
  const screenSharingParticipant = participants.find(p => p.isScreenSharing);

  // Calculate grid layout based on participant count
  const getGridClasses = () => {
    const count = participants.length;
    if (isMobile) {
      if (count === 1) return 'grid-cols-1';
      if (count === 2) return 'grid-cols-1 grid-rows-2';
      return 'grid-cols-2 grid-rows-2';
    }
    if (count === 1) return 'grid-cols-1';
    if (count === 2) return 'grid-cols-2';
    if (count <= 4) return 'grid-cols-2 grid-rows-2';
    return 'grid-cols-3 grid-rows-2';
  };

  // PiP floating window
  if (isPiP && isConnected) {
    return (
      <>
        {/* Placeholder in original position */}
        <div className="rounded-xl bg-gradient-to-br from-card/60 to-card/40 backdrop-blur-xl border border-border/30 shadow-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 flex items-center justify-center rounded-lg bg-primary/20 text-primary">
                <PictureInPicture2 className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Video Call</h3>
                <p className="text-xs text-muted-foreground">In picture-in-picture mode</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={togglePiP}>
              Restore
            </Button>
          </div>
        </div>

        {/* Floating PiP window */}
        <div
          ref={pipRef}
          className={cn(
            'fixed z-50 rounded-xl overflow-hidden shadow-2xl border border-border/50',
            'bg-gradient-to-br from-card to-card/90 backdrop-blur-xl',
            (isDragging || isResizing) && 'transition-none',
            !isDragging && !isResizing && 'transition-shadow duration-200'
          )}
          style={{
            left: pipPosition.x,
            top: pipPosition.y,
            width: pipSize.width,
            height: pipSize.height,
          }}
        >
          {/* Resize handles */}
          {/* Corners */}
          <div
            className="absolute top-0 left-0 w-4 h-4 cursor-nw-resize z-10 group"
            onMouseDown={handleResizeStart('nw')}
            onTouchStart={handleResizeStart('nw')}
          >
            <div className="absolute top-1 left-1 w-2 h-2 rounded-full bg-primary/0 group-hover:bg-primary/60 transition-colors" />
          </div>
          <div
            className="absolute top-0 right-0 w-4 h-4 cursor-ne-resize z-10 group"
            onMouseDown={handleResizeStart('ne')}
            onTouchStart={handleResizeStart('ne')}
          >
            <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary/0 group-hover:bg-primary/60 transition-colors" />
          </div>
          <div
            className="absolute bottom-0 left-0 w-4 h-4 cursor-sw-resize z-10 group"
            onMouseDown={handleResizeStart('sw')}
            onTouchStart={handleResizeStart('sw')}
          >
            <div className="absolute bottom-1 left-1 w-2 h-2 rounded-full bg-primary/0 group-hover:bg-primary/60 transition-colors" />
          </div>
          <div
            className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize z-10 group"
            onMouseDown={handleResizeStart('se')}
            onTouchStart={handleResizeStart('se')}
          >
            <div className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-primary/0 group-hover:bg-primary/60 transition-colors" />
          </div>
          {/* Edges */}
          <div
            className="absolute top-0 left-4 right-4 h-2 cursor-n-resize z-10"
            onMouseDown={handleResizeStart('n')}
            onTouchStart={handleResizeStart('n')}
          />
          <div
            className="absolute bottom-0 left-4 right-4 h-2 cursor-s-resize z-10"
            onMouseDown={handleResizeStart('s')}
            onTouchStart={handleResizeStart('s')}
          />
          <div
            className="absolute left-0 top-4 bottom-4 w-2 cursor-w-resize z-10"
            onMouseDown={handleResizeStart('w')}
            onTouchStart={handleResizeStart('w')}
          />
          <div
            className="absolute right-0 top-4 bottom-4 w-2 cursor-e-resize z-10"
            onMouseDown={handleResizeStart('e')}
            onTouchStart={handleResizeStart('e')}
          />

          {/* Drag handle */}
          <div
            className={cn(
              "flex items-center justify-between p-2 bg-background/80 backdrop-blur-sm",
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            )}
            onMouseDown={handleDragStart}
            onTouchStart={handleDragStart}
          >
            <div className="flex items-center gap-2">
              <GripHorizontal className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground">
                {participants.length} in call
              </span>
              <NetworkQualityIndicator quality={networkQuality} />
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 rounded-full hover:bg-muted/50"
                onClick={togglePiP}
              >
                <Maximize2 className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 rounded-full hover:bg-destructive/20 hover:text-destructive"
                onClick={handleToggleCall}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>

          {/* Video grid - flexible height */}
          <div 
            className="p-1.5 flex-1"
            style={{ height: `calc(100% - 80px)` }}
          >
            <div className={cn(
              'grid gap-1 h-full w-full',
              participants.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
            )}>
              {participants.slice(0, 4).map((p) => (
                <VideoCallParticipant
                  key={p.identity}
                  participant={p}
                  isCurrentUser={p.identity === sessionId}
                />
              ))}
            </div>
          </div>

          {/* Compact controls */}
          <div className="flex items-center justify-center gap-2 p-2 bg-background/80 backdrop-blur-sm border-t border-border/30">
            <Button
              variant={isMuted ? 'secondary' : 'default'}
              size="icon"
              className={cn(
                'h-8 w-8 rounded-full',
                !isMuted && 'bg-primary hover:bg-primary/90'
              )}
              onClick={toggleMute}
            >
              {isMuted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            </Button>
            <Button
              variant={isVideoEnabled ? 'default' : 'secondary'}
              size="icon"
              className={cn(
                'h-8 w-8 rounded-full',
                isVideoEnabled && 'bg-primary hover:bg-primary/90'
              )}
              onClick={toggleVideo}
            >
              {isVideoEnabled ? <Video className="h-3.5 w-3.5" /> : <VideoOff className="h-3.5 w-3.5" />}
            </Button>
            {!isMobile && (
              <Button
                variant={isScreenSharing ? 'default' : 'secondary'}
                size="icon"
                className={cn(
                  'h-8 w-8 rounded-full',
                  isScreenSharing && 'bg-primary hover:bg-primary/90'
                )}
                onClick={toggleScreenShare}
              >
                {isScreenSharing ? <MonitorOff className="h-3.5 w-3.5" /> : <Monitor className="h-3.5 w-3.5" />}
              </Button>
            )}
            <Button
              variant="destructive"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={handleToggleCall}
            >
              <PhoneOff className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div 
      ref={containerRef}
      className={cn(
        'rounded-xl overflow-hidden transition-all duration-300',
        isFullscreen 
          ? 'bg-background' 
          : 'bg-gradient-to-br from-card/60 to-card/40 backdrop-blur-xl border border-border/30 shadow-lg'
      )}
    >
      {/* Header */}
      <div className={cn(
        'flex items-center justify-between transition-all',
        isFullscreen 
          ? 'p-4 bg-background/80 backdrop-blur-sm' 
          : 'p-3 border-b border-border/30'
      )}>
        <div className="flex items-center gap-3">
          <div className={cn(
            'flex items-center justify-center rounded-lg',
            isConnected 
              ? 'bg-primary/20 text-primary' 
              : 'bg-muted text-muted-foreground',
            isFullscreen ? 'h-10 w-10' : 'h-8 w-8'
          )}>
            <Video className={isFullscreen ? 'h-5 w-5' : 'h-4 w-4'} />
          </div>
          <div>
            <h3 className={cn(
              'font-semibold',
              isFullscreen ? 'text-lg' : 'text-sm'
            )}>
              Video Call
            </h3>
            {isConnected && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Users className="h-3 w-3" />
                <span>{participants.length} participant{participants.length !== 1 ? 's' : ''}</span>
                {screenSharingParticipant && (
                  <span className="flex items-center gap-1 text-primary">
                    <Monitor className="h-3 w-3" />
                    {screenSharingParticipant.identity === sessionId ? 'You' : screenSharingParticipant.name}
                  </span>
                )}
                <NetworkQualityIndicator quality={networkQuality} />
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isConnected && (
            <>
              {/* PiP toggle */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(
                        'rounded-full hover:bg-muted/50',
                        isFullscreen ? 'h-12 w-12' : 'h-9 w-9'
                      )}
                      onClick={togglePiP}
                    >
                      <PictureInPicture2 className={isFullscreen ? 'h-5 w-5' : 'h-4 w-4'} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Picture-in-picture</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {/* Screen share toggle - only on desktop */}
              {!isMobile && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant={isScreenSharing ? 'default' : 'secondary'}
                        size="icon"
                        className={cn(
                          'rounded-full transition-all',
                          isFullscreen ? 'h-12 w-12' : 'h-9 w-9',
                          isScreenSharing && 'bg-primary hover:bg-primary/90'
                        )}
                        onClick={toggleScreenShare}
                      >
                        {isScreenSharing ? (
                          <MonitorOff className={isFullscreen ? 'h-5 w-5' : 'h-4 w-4'} />
                        ) : (
                          <Monitor className={isFullscreen ? 'h-5 w-5' : 'h-4 w-4'} />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {isScreenSharing ? 'Stop sharing' : 'Share screen'}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}

              {/* Video toggle */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={isVideoEnabled ? 'default' : 'secondary'}
                      size="icon"
                      className={cn(
                        'rounded-full transition-all',
                        isFullscreen ? 'h-12 w-12' : 'h-9 w-9',
                        isVideoEnabled && 'bg-primary hover:bg-primary/90'
                      )}
                      onClick={toggleVideo}
                    >
                      {isVideoEnabled ? (
                        <Video className={isFullscreen ? 'h-5 w-5' : 'h-4 w-4'} />
                      ) : (
                        <VideoOff className={isFullscreen ? 'h-5 w-5' : 'h-4 w-4'} />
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
                      variant={isMuted ? 'secondary' : 'default'}
                      size="icon"
                      className={cn(
                        'rounded-full transition-all',
                        isFullscreen ? 'h-12 w-12' : 'h-9 w-9',
                        !isMuted && 'bg-primary hover:bg-primary/90'
                      )}
                      onClick={toggleMute}
                    >
                      {isMuted ? (
                        <MicOff className={isFullscreen ? 'h-5 w-5' : 'h-4 w-4'} />
                      ) : (
                        <Mic className={isFullscreen ? 'h-5 w-5' : 'h-4 w-4'} />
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
                      className={cn(
                        'rounded-full hover:bg-muted/50',
                        isFullscreen ? 'h-12 w-12' : 'h-9 w-9'
                      )}
                      onClick={toggleFullscreen}
                    >
                      {isFullscreen ? (
                        <Minimize2 className={isFullscreen ? 'h-5 w-5' : 'h-4 w-4'} />
                      ) : (
                        <Maximize2 className={isFullscreen ? 'h-5 w-5' : 'h-4 w-4'} />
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
                  size={isFullscreen ? 'default' : 'sm'}
                  onClick={handleToggleCall}
                  disabled={isConnecting}
                  className={cn(
                    'gap-2 rounded-full font-medium',
                    isFullscreen && 'px-6 py-2'
                  )}
                >
                  {isConnecting ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      <span className="hidden sm:inline">Connecting...</span>
                    </>
                  ) : isConnected ? (
                    <>
                      <PhoneOff className="h-4 w-4" />
                      <span>Leave</span>
                    </>
                  ) : (
                    <>
                      <Phone className="h-4 w-4" />
                      <span>Join</span>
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
              className="h-9 w-9 rounded-full hover:bg-muted/50"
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
        <div className="px-4 py-3 bg-destructive/10 border-b border-destructive/20 flex items-center gap-3 text-destructive text-sm">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span className="flex-1">{error}</span>
        </div>
      )}

      {/* Video grid */}
      <Collapsible open={isConnected && (isExpanded || isFullscreen)}>
        <CollapsibleContent>
          <div className={cn(
            'p-3',
            isFullscreen 
              ? 'h-[calc(100vh-80px)] p-4' 
              : isMobile 
                ? 'aspect-[3/4] max-h-[400px]' 
                : 'aspect-video max-h-[320px]'
          )}>
            {participants.length > 0 ? (
              <div className={cn(
                'grid gap-3 h-full w-full',
                screenSharingParticipant ? '' : getGridClasses()
              )}>
                {/* Screen sharing layout */}
                {screenSharingParticipant ? (
                  <div className="flex flex-col lg:flex-row gap-3 h-full">
                    {/* Large screen share view */}
                    <div className="flex-1 min-h-0">
                      <VideoCallParticipant
                        participant={screenSharingParticipant}
                        isCurrentUser={screenSharingParticipant.identity === sessionId}
                        isLarge
                        showScreenShare
                      />
                    </div>
                    {/* Participant thumbnails */}
                    <div className={cn(
                      'flex gap-2',
                      isMobile ? 'flex-row overflow-x-auto' : 'flex-col w-32 lg:w-40 overflow-y-auto'
                    )}>
                      {participants.map((p) => (
                        <div 
                          key={p.identity} 
                          className={cn(
                            'flex-shrink-0',
                            isMobile ? 'w-20 h-28' : 'w-full aspect-[3/4]'
                          )}
                        >
                          <VideoCallParticipant
                            participant={p}
                            isCurrentUser={p.identity === sessionId}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : isFullscreen && remoteParticipants.length > 0 ? (
                  // Fullscreen spotlight layout (no screen share)
                  <div className="flex gap-4 h-full">
                    {/* Large main video - first remote participant */}
                    <div className="flex-1 min-w-0">
                      <VideoCallParticipant
                        participant={remoteParticipants[0]}
                        isCurrentUser={false}
                        isLarge
                      />
                    </div>
                    {/* Sidebar with local + other remotes */}
                    <div className={cn(
                      'flex gap-3',
                      isMobile ? 'flex-row w-full' : 'flex-col w-48'
                    )}>
                      {localParticipant && (
                        <div className={isMobile ? 'flex-1' : ''}>
                          <VideoCallParticipant
                            participant={localParticipant}
                            isCurrentUser
                          />
                        </div>
                      )}
                      {remoteParticipants.slice(1).map((p) => (
                        <div key={p.identity} className={isMobile ? 'flex-1' : ''}>
                          <VideoCallParticipant
                            participant={p}
                            isCurrentUser={false}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  // Regular grid layout
                  participants.map((p) => (
                    <VideoCallParticipant
                      key={p.identity}
                      participant={p}
                      isCurrentUser={p.identity === sessionId}
                      isLarge={participants.length <= 2 || isFullscreen}
                    />
                  ))
                )}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center">
                <div className="text-center space-y-2">
                  <div className="mx-auto h-16 w-16 rounded-full bg-muted/50 flex items-center justify-center">
                    <Users className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Waiting for others to join...
                  </p>
                </div>
              </div>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Not connected state */}
      {!isConnected && !isConnecting && !error && (
        <div className="p-6 text-center">
          <div className="mx-auto h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mb-3">
            <Video className="h-7 w-7 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground">
            Click "Join" to start a video call
          </p>
        </div>
      )}
    </div>
  );
};
