import { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Mic, MicOff, Video, VideoOff, Phone, PhoneOff, 
  Maximize2, Minimize2, AlertCircle, Users, Monitor, MonitorOff,
  PictureInPicture2, RotateCcw, ZoomIn, ZoomOut, Maximize, Minimize
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVideoCall } from '@/hooks/useVideoCall';
import { VideoCallParticipant } from '@/components/VideoCallParticipant';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface VideoCallProps {
  roomCode: string;
  userName: string;
  sessionId: string;
}

type WebkitFullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type WebkitFullscreenElement = HTMLDivElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

export const VideoCall = ({ roomCode, userName, sessionId }: VideoCallProps) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [spotlightId, setSpotlightId] = useState<string | null>(null);
  const [isPiP, setIsPiP] = useState(false);
  const [pipPosition, setPipPosition] = useState({ x: 16, y: 16 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [zoomLevel, setZoomLevel] = useState(1);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [screenShareFitMode, setScreenShareFitMode] = useState<'fit' | 'fill'>('fit');
  const containerRef = useRef<HTMLDivElement>(null);
  const pipRef = useRef<HTMLDivElement>(null);
  const videoAreaRef = useRef<HTMLDivElement>(null);
  const pinchStartRef = useRef<{ distance: number; zoom: number } | null>(null);
  const lastScreenShareErrorToastRef = useRef<string | null>(null);
  const isMobile = useIsMobile();

  const MIN_ZOOM = 1;
  const MAX_ZOOM = 3;

  const {
    isConnected,
    isConnecting,
    isMuted,
    isVideoEnabled,
    isScreenSharing,
    isScreenShareSupported,
    error,
    participants,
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

  // Surface screen-share failures while connected (mobile often fails even if getDisplayMedia exists)
  useEffect(() => {
    if (!isConnected) return;

    if (!error) {
      lastScreenShareErrorToastRef.current = null;
      return;
    }

    const isScreenShareError = /screen\s*sharing|screen\s*share|getdisplaymedia|permission denied/i.test(error);
    if (!isScreenShareError) return;

    if (lastScreenShareErrorToastRef.current === error) return;
    lastScreenShareErrorToastRef.current = error;

    toast.error("Can't start screen sharing", {
      description: error,
    });
  }, [error, isConnected]);

  // Handle screen share with toast for unsupported devices
  const handleScreenShare = useCallback(() => {
    if (!isScreenShareSupported) {
      toast.error('Screen sharing is not supported on this device', {
        description: 'Try using a desktop browser for screen sharing',
      });
      return;
    }
    toggleScreenShare();
  }, [isScreenShareSupported, toggleScreenShare]);

  // Toggle fullscreen
  const toggleFullscreen = async () => {
    if (!containerRef.current) return;

    if (!isFullscreen) {
      try {
        if (containerRef.current.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        } else {
          const container = containerRef.current as WebkitFullscreenElement;
          if (container.webkitRequestFullscreen) await container.webkitRequestFullscreen();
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
        } else {
          const webkitDocument = document as WebkitFullscreenDocument;
          if (webkitDocument.webkitExitFullscreen) await webkitDocument.webkitExitFullscreen();
        }
        setIsFullscreen(false);
      } catch (err) {
        console.error('Failed to exit fullscreen:', err);
      }
    }
  };

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement || 
        (document as WebkitFullscreenDocument).webkitFullscreenElement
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
    if (!pipRef.current) return;
    setIsDragging(true);
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const rect = pipRef.current.getBoundingClientRect();
    
    setDragOffset({
      x: clientX - rect.left,
      y: clientY - rect.top,
    });
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      
      const pipWidth = isMobile ? 120 : 180;
      const pipHeight = isMobile ? 160 : 240;
      
      const newX = Math.max(8, Math.min(window.innerWidth - pipWidth - 8, clientX - dragOffset.x));
      const newY = Math.max(8, Math.min(window.innerHeight - pipHeight - 8, clientY - dragOffset.y));
      
      setPipPosition({ x: newX, y: newY });
    };

    const handleEnd = () => setIsDragging(false);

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
  }, [isDragging, dragOffset, isMobile]);

  const handleToggleCall = async () => {
    if (isConnected) {
      await disconnect();
      setIsPiP(false);
      setSpotlightId(null);
    } else {
      await connect();
      await startAudio();
    }
  };

  const togglePiP = () => {
    setIsPiP(!isPiP);
    if (!isPiP) {
      setPipPosition({ x: 16, y: window.innerHeight - (isMobile ? 180 : 260) });
    }
  };

  const handleParticipantClick = (participantId: string) => {
    if (spotlightId === participantId) {
      setSpotlightId(null);
    } else {
      setSpotlightId(participantId);
    }
  };

  // Zoom controls
  const handleZoomIn = useCallback(() => {
    setZoomLevel(prev => Math.min(MAX_ZOOM, prev + 0.5));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoomLevel(prev => {
      const newZoom = Math.max(MIN_ZOOM, prev - 0.5);
      if (newZoom === MIN_ZOOM) {
        setZoomPosition({ x: 0, y: 0 });
      }
      return newZoom;
    });
  }, []);

  const resetZoom = useCallback(() => {
    setZoomLevel(1);
    setZoomPosition({ x: 0, y: 0 });
  }, []);

  // Quick zoom presets
  const zoomPresets = [1, 1.5, 2, 3];
  
  const setZoomPreset = useCallback((level: number) => {
    setZoomLevel(level);
    if (level === 1) {
      setZoomPosition({ x: 0, y: 0 });
    }
  }, []);

  // Toggle fit/fill mode for screen share
  const toggleScreenShareFitMode = useCallback(() => {
    setScreenShareFitMode(prev => prev === 'fit' ? 'fill' : 'fit');
  }, []);

  // Pinch to zoom for mobile
  const getTouchDistance = (touches: React.TouchList) => {
    if (touches.length < 2) return 0;
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      pinchStartRef.current = {
        distance: getTouchDistance(e.touches),
        zoom: zoomLevel
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      e.preventDefault();
      const currentDistance = getTouchDistance(e.touches);
      const scale = currentDistance / pinchStartRef.current.distance;
      const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, pinchStartRef.current.zoom * scale));
      setZoomLevel(newZoom);
    }
  };

  const handleTouchEnd = () => {
    pinchStartRef.current = null;
  };

  // Pan when zoomed
  const handlePan = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (zoomLevel <= 1) return;
    
    const container = videoAreaRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const x = ((clientX - rect.left) / rect.width - 0.5) * (zoomLevel - 1) * 100;
    const y = ((clientY - rect.top) / rect.height - 0.5) * (zoomLevel - 1) * 100;
    
    setZoomPosition({ x: -x, y: -y });
  }, [zoomLevel]);

  // Get spotlight participant
  const spotlightParticipant = spotlightId 
    ? participants.find(p => p.identity === spotlightId)
    : null;
  
  const localParticipant = participants.find(p => p.identity === sessionId);
  const otherParticipants = participants.filter(p => p.identity !== sessionId);
  const screenSharingParticipant = participants.find(p => p.isScreenSharing);

  // Auto-spotlight screen sharer
  useEffect(() => {
    if (screenSharingParticipant && !spotlightId) {
      setSpotlightId(screenSharingParticipant.identity);
    } else if (!screenSharingParticipant && spotlightId) {
      const stillExists = participants.find(p => p.identity === spotlightId);
      if (!stillExists) {
        setSpotlightId(null);
      }
    }
  }, [screenSharingParticipant, spotlightId, participants]);

  // Control button component
  const ControlButton = ({ 
    onClick, 
    active, 
    danger, 
    icon: Icon,
    size = 'default',
    disabled = false,
  }: { 
    onClick: () => void; 
    active?: boolean; 
    danger?: boolean;
    icon: React.ElementType;
    size?: 'default' | 'large';
    disabled?: boolean;
  }) => (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        if (!disabled) onClick();
      }}
      className={cn(
        'flex flex-col items-center justify-center rounded-full transition-all',
        size === 'large' ? 'w-16 h-16' : 'w-14 h-14',
        disabled && 'opacity-50 cursor-not-allowed',
        danger 
          ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
          : active 
            ? 'bg-primary text-primary-foreground' 
            : 'bg-background/80 hover:bg-background text-foreground backdrop-blur-sm border border-border/70'
      )}
    >
      <Icon className={size === 'large' ? 'h-7 w-7' : 'h-6 w-6'} />
    </button>
  );

  // Not connected state
  if (!isConnected && !isConnecting) {
    return (
      <div className="rounded-xl bg-card/80 backdrop-blur-xl border border-border/60 shadow-cinematic overflow-hidden">
        <div className="p-6 text-center">
          <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Video className="h-8 w-8 text-primary" />
          </div>
          <h3 className="font-semibold text-lg mb-2">Video Call</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Join a video call with everyone in this room
          </p>
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 flex items-center gap-2 text-destructive text-sm">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <Button onClick={handleToggleCall} className="gap-2">
            <Phone className="h-4 w-4" />
            Join Video Call
          </Button>
        </div>
      </div>
    );
  }

  // Connecting state
  if (isConnecting) {
    return (
      <div className="rounded-xl bg-card/80 backdrop-blur-xl border border-border/60 shadow-cinematic overflow-hidden">
        <div className="p-8 text-center">
          <div className="mx-auto h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center mb-4 animate-pulse">
            <Phone className="h-8 w-8 text-primary" />
          </div>
          <h3 className="font-semibold text-lg mb-2">Connecting...</h3>
          <p className="text-sm text-muted-foreground">
            Setting up your video call
          </p>
        </div>
      </div>
    );
  }

  // PiP mode
  if (isPiP) {
    return (
      <>
        {/* Placeholder */}
        <div className="rounded-xl bg-card/75 backdrop-blur-xl border border-border/60 shadow-cinematic p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 flex items-center justify-center rounded-full bg-primary/20 text-primary">
                <PictureInPicture2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Video Call Active</h3>
                <p className="text-xs text-muted-foreground">{participants.length} participant{participants.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={togglePiP}>
              Restore
            </Button>
          </div>
        </div>

        {/* Floating PiP */}
        <div
          ref={pipRef}
          className={cn(
            'fixed z-50 rounded-2xl overflow-hidden shadow-cinematic border border-border/80',
            'bg-background',
            isDragging && 'scale-105'
          )}
          style={{
            left: pipPosition.x,
            top: pipPosition.y,
            width: isMobile ? 120 : 180,
            height: isMobile ? 160 : 240,
          }}
        >
          {/* Main video */}
          <div className="h-full w-full" onMouseDown={handleDragStart} onTouchStart={handleDragStart}>
            {localParticipant && (
              <VideoCallParticipant
                participant={localParticipant}
                isCurrentUser
                isThumbnail
              />
            )}
          </div>

          {/* Mini controls */}
          <div className="absolute bottom-2 left-0 right-0 flex items-center justify-center gap-2">
            <button
              onClick={toggleMute}
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center transition-colors',
                isMuted ? 'bg-destructive' : 'bg-background/80 border border-border/70'
              )}
            >
              {isMuted ? <MicOff className="h-4 w-4 text-destructive-foreground" /> : <Mic className="h-4 w-4 text-foreground" />}
            </button>
            <button
              onClick={handleToggleCall}
              className="w-8 h-8 rounded-full bg-destructive flex items-center justify-center"
            >
              <PhoneOff className="h-4 w-4 text-destructive-foreground" />
            </button>
            <button
              onClick={togglePiP}
              className="w-8 h-8 rounded-full bg-background/80 border border-border/70 flex items-center justify-center"
            >
              <Maximize2 className="h-4 w-4 text-foreground" />
            </button>
          </div>
        </div>
      </>
    );
  }

  // Fullscreen mode
  if (isFullscreen) {
    return (
      <div 
        ref={containerRef}
        className="fixed inset-0 z-50 bg-background flex flex-col"
      >
        {/* Main video area */}
        <div className="flex-1 relative">
          {spotlightParticipant ? (
            // Spotlight view
            <VideoCallParticipant
              participant={spotlightParticipant}
              isCurrentUser={spotlightParticipant.identity === sessionId}
              isSpotlight
              showScreenShare={spotlightParticipant.isScreenSharing}
              screenShareFitMode={screenShareFitMode}
            />
          ) : otherParticipants.length > 0 ? (
            // Show first other participant as main
            <VideoCallParticipant
              participant={otherParticipants[0]}
              isCurrentUser={false}
              isSpotlight
            />
          ) : localParticipant ? (
            // Show self if alone
            <VideoCallParticipant
              participant={localParticipant}
              isCurrentUser
              isSpotlight
            />
          ) : null}

          {/* Fit/Fill toggle for fullscreen screen share */}
          {screenSharingParticipant && isMobile && (
            <div className="absolute top-4 right-4 flex flex-col gap-2">
              <button
                onClick={toggleScreenShareFitMode}
                className="h-10 px-3 rounded-full flex items-center justify-center gap-2 bg-background/85 backdrop-blur-sm text-foreground hover:bg-background transition-colors text-sm font-medium border border-border/60"
              >
                {screenShareFitMode === 'fit' ? (
                  <>
                    <Maximize className="h-4 w-4" />
                    <span>Fill</span>
                  </>
                ) : (
                  <>
                    <Minimize className="h-4 w-4" />
                    <span>Fit</span>
                  </>
                )}
              </button>
              {/* Quick zoom presets */}
              <div className="flex gap-1 justify-center">
                {zoomPresets.map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setZoomPreset(preset)}
                    className={cn(
                      'w-9 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-colors',
                      zoomLevel === preset 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-background/85 backdrop-blur-sm text-foreground hover:bg-background border border-border/60'
                    )}
                  >
                    {preset}x
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Thumbnails strip */}
          {participants.length > 1 && (
            <div className={cn(
              'absolute flex gap-2 p-2',
              isMobile ? 'bottom-24 left-0 right-0 justify-center' : 'top-4 right-4 flex-col'
            )}>
              {participants
                .filter(p => spotlightParticipant ? p.identity !== spotlightParticipant.identity : p.identity !== otherParticipants[0]?.identity)
                .slice(0, 4)
                .map(p => (
                  <div 
                    key={p.identity}
                    className={cn(
                      isMobile ? 'w-16 h-20' : 'w-24 h-32'
                    )}
                  >
                    <VideoCallParticipant
                      participant={p}
                      isCurrentUser={p.identity === sessionId}
                      isThumbnail
                      onClick={() => handleParticipantClick(p.identity)}
                    />
                  </div>
                ))}
            </div>
          )}

          {/* Reset spotlight button */}
          {spotlightParticipant && (
            <button
              onClick={() => setSpotlightId(null)}
              className="absolute top-4 left-4 p-2 rounded-full bg-background/85 hover:bg-background text-foreground border border-border/60 transition-colors"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Bottom controls */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background/70 to-transparent">
          <div className="flex items-center justify-center gap-4">
            <ControlButton
              onClick={toggleVideo}
              active={isVideoEnabled}
              icon={isVideoEnabled ? Video : VideoOff}
            />
            <ControlButton
              onClick={toggleMute}
              active={!isMuted}
              icon={isMuted ? MicOff : Mic}
            />
            <ControlButton
              onClick={handleScreenShare}
              active={isScreenSharing}
              icon={isScreenSharing ? MonitorOff : Monitor}
              disabled={!isScreenShareSupported}
            />
            <ControlButton
              onClick={handleToggleCall}
              danger
              icon={PhoneOff}
              size="large"
            />
            <ControlButton
              onClick={toggleFullscreen}
              icon={Minimize2}
            />
          </div>
        </div>
      </div>
    );
  }

  // Normal embedded view
  return (
    <div 
      ref={containerRef}
      className="rounded-xl bg-card/80 backdrop-blur-xl border border-border/60 shadow-cinematic overflow-hidden"
    >
      {/* Video area */}
      <div 
        ref={videoAreaRef}
        className={cn(
          'relative bg-background overflow-hidden',
          isMobile ? 'aspect-[3/4]' : 'aspect-video'
        )}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseMove={zoomLevel > 1 ? handlePan : undefined}
      >
        {/* Zoomable container */}
        <div 
          className="absolute inset-0 transition-transform duration-100"
          style={{
            transform: `scale(${zoomLevel}) translate(${zoomPosition.x}%, ${zoomPosition.y}%)`,
            transformOrigin: 'center center'
          }}
        >
          {/* Main view */}
          {spotlightParticipant ? (
            <VideoCallParticipant
              participant={spotlightParticipant}
              isCurrentUser={spotlightParticipant.identity === sessionId}
              showScreenShare={spotlightParticipant.isScreenSharing}
              screenShareFitMode={screenShareFitMode}
              onClick={() => setSpotlightId(null)}
            />
          ) : participants.length === 1 ? (
          <VideoCallParticipant
            participant={participants[0]}
            isCurrentUser={participants[0].identity === sessionId}
          />
        ) : participants.length === 2 ? (
          // 2 participants: other person main, self in corner
          <>
            {otherParticipants[0] && (
              <VideoCallParticipant
                participant={otherParticipants[0]}
                isCurrentUser={false}
                onClick={() => handleParticipantClick(otherParticipants[0].identity)}
              />
            )}
            {/* Self thumbnail in corner */}
            {localParticipant && (
              <div 
                className={cn(
                  'absolute shadow-xl',
                  isMobile ? 'top-3 right-3 w-20 h-28' : 'top-4 right-4 w-28 h-36'
                )}
              >
                <VideoCallParticipant
                  participant={localParticipant}
                  isCurrentUser
                  isThumbnail
                  onClick={() => handleParticipantClick(localParticipant.identity)}
                />
              </div>
            )}
          </>
        ) : (
          // 3+ participants: grid with click to spotlight
          <div className={cn(
            'grid gap-1 h-full w-full p-1',
            participants.length <= 4 ? 'grid-cols-2 grid-rows-2' : 'grid-cols-3 grid-rows-2'
          )}>
            {participants.slice(0, 6).map(p => (
              <VideoCallParticipant
                key={p.identity}
                participant={p}
                isCurrentUser={p.identity === sessionId}
                isThumbnail
                onClick={() => handleParticipantClick(p.identity)}
              />
            ))}
          </div>
        )}
        </div>

        {/* Participant count badge */}
        <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/85 backdrop-blur-sm text-foreground text-sm border border-border/60">
          <Users className="h-4 w-4" />
          <span>{participants.length}</span>
        </div>

        {/* Zoom controls */}
        <div className="absolute top-3 right-3 flex items-center gap-1">
          {/* Fit/Fill toggle - only show when viewing screen share */}
          {screenSharingParticipant && isMobile && (
            <button
              onClick={toggleScreenShareFitMode}
              className="h-8 px-2 rounded-full flex items-center justify-center gap-1.5 bg-background/85 backdrop-blur-sm text-foreground hover:bg-background transition-colors text-xs font-medium border border-border/60"
            >
              {screenShareFitMode === 'fit' ? (
                <>
                  <Maximize className="h-3.5 w-3.5" />
                  <span>Fill</span>
                </>
              ) : (
                <>
                  <Minimize className="h-3.5 w-3.5" />
                  <span>Fit</span>
                </>
              )}
            </button>
          )}
          {zoomLevel > 1 && (
            <button
              onClick={resetZoom}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-background/85 backdrop-blur-sm text-foreground hover:bg-background transition-colors border border-border/60"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={handleZoomOut}
            disabled={zoomLevel <= MIN_ZOOM}
            className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center bg-background/85 border border-border/60 backdrop-blur-sm transition-colors',
              zoomLevel <= MIN_ZOOM ? 'text-muted-foreground/50' : 'text-foreground hover:bg-background'
            )}
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <div className="px-2 py-1 rounded-full bg-background/85 backdrop-blur-sm text-foreground text-xs min-w-[40px] text-center border border-border/60">
            {Math.round(zoomLevel * 100)}%
          </div>
          <button
            onClick={handleZoomIn}
            disabled={zoomLevel >= MAX_ZOOM}
            className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center bg-background/85 border border-border/60 backdrop-blur-sm transition-colors',
              zoomLevel >= MAX_ZOOM ? 'text-muted-foreground/50' : 'text-foreground hover:bg-background'
            )}
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>

        {/* Quick zoom presets - show on mobile when viewing screen share */}
        {screenSharingParticipant && isMobile && (
          <div className="absolute top-12 right-3 flex flex-col gap-1">
            {zoomPresets.map((preset) => (
              <button
                key={preset}
                onClick={() => setZoomPreset(preset)}
                className={cn(
                  'w-10 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-colors',
                  zoomLevel === preset 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-background/85 backdrop-blur-sm text-foreground hover:bg-background border border-border/60'
                )}
              >
                {preset}x
              </button>
            ))}
          </div>
        )}

        {/* Tap hint for spotlight */}
        {spotlightParticipant && (
          <div className="absolute top-12 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-background/85 backdrop-blur-sm text-foreground/80 text-xs border border-border/60">
            Tap to exit spotlight
          </div>
        )}

        {/* Pinch to zoom hint - show once on mobile */}
        {isMobile && zoomLevel === 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-background/85 backdrop-blur-sm text-foreground/60 text-xs border border-border/60">
            Pinch to zoom
          </div>
        )}
      </div>

      {/* Controls bar */}
      <div className="flex items-center justify-between p-3 bg-background/50 backdrop-blur-sm border-t border-border/20">
        <div className="flex items-center gap-2">
          <button
            onClick={toggleVideo}
            className={cn(
              'w-10 h-10 rounded-full flex items-center justify-center transition-colors',
              isVideoEnabled 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {isVideoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
          </button>
          <button
            onClick={toggleMute}
            className={cn(
              'w-10 h-10 rounded-full flex items-center justify-center transition-colors',
              !isMuted 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>
          <button
            onClick={handleScreenShare}
            className={cn(
              'w-10 h-10 rounded-full flex items-center justify-center transition-colors',
              !isScreenShareSupported && 'opacity-50 cursor-not-allowed',
              isScreenSharing 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
            disabled={!isScreenShareSupported}
          >
            {isScreenSharing ? <MonitorOff className="h-5 w-5" /> : <Monitor className="h-5 w-5" />}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={togglePiP}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-muted text-muted-foreground hover:bg-muted/80 transition-colors"
          >
            <PictureInPicture2 className="h-5 w-5" />
          </button>
          <button
            onClick={toggleFullscreen}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-muted text-muted-foreground hover:bg-muted/80 transition-colors"
          >
            <Maximize2 className="h-5 w-5" />
          </button>
          <button
            onClick={handleToggleCall}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors"
          >
            <PhoneOff className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};