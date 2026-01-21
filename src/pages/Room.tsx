import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Check, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ButterflyLogo } from '@/components/ButterflyLogo';
import { YouTubePlayer } from '@/components/YouTubePlayer';
import { ChatPanel } from '@/components/ChatPanel';
import { Playlist } from '@/components/Playlist';
import { ParticipantsList } from '@/components/ParticipantsList';
import { ButterflyLoader } from '@/components/ButterflyLoader';
import { RoomBackground } from '@/components/RoomBackground';
import { RoomMountains } from '@/components/RoomMountains';
import { GamePanel } from '@/components/games/GamePanel';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import { useSession } from '@/hooks/useSession';
import { useRoom } from '@/hooks/useRoom';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

type PlaylistItem = Database['public']['Tables']['playlist_items']['Row'];

const Room = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { sessionId, userName, userColor } = useSession();
  const [copied, setCopied] = useState(false);

  const {
    room,
    participants,
    playlist,
    messages,
    isHost,
    loading,
    error,
    updatePlayback,
    sendMessage,
    addToPlaylist,
    removeFromPlaylist,
  } = useRoom(code || '', sessionId, userName, userColor);

  const handleCopyCode = async () => {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
    toast.success('Room code copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (!code) return;
    const url = `${window.location.origin}/room/${code}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join my Manyu's play room",
          text: `Join me in watching videos together! Room code: ${code}`,
          url,
        });
      } catch {
        await navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard!');
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard!');
    }
  };

  const handlePlaybackChange = useCallback((state: string, position: number) => {
    updatePlayback(state, position);
  }, [updatePlayback]);

  const handlePlayVideo = useCallback((item: PlaylistItem) => {
    updatePlayback('playing', 0, item.video_url, item.video_title);
  }, [updatePlayback]);

  const handleNextVideo = useCallback(() => {
    if (!room?.current_video_url) return;
    
    const currentIndex = playlist.findIndex(p => p.video_url === room.current_video_url);
    const nextItem = playlist[currentIndex + 1];
    
    if (nextItem) {
      handlePlayVideo(nextItem);
    } else if (playlist.length > 0) {
      handlePlayVideo(playlist[0]); // Loop back to start
    }
  }, [room?.current_video_url, playlist, handlePlayVideo]);

  // Get player API for rendering video and controls separately
  const playerAPI = YouTubePlayer({
    videoUrl: room?.current_video_url || null,
    videoTitle: room?.current_video_title || null,
    playbackState: room?.playback_state || 'paused',
    playbackPosition: room?.playback_position || 0,
    isHost: isHost,
    onPlaybackChange: handlePlaybackChange,
    onNextVideo: handleNextVideo,
  });

  if (!userName) {
    // Redirect to home if no username
    navigate('/');
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen relative overflow-hidden">
        <RoomBackground />
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <ButterflyLoader message="Loading room..." />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen relative overflow-hidden">
        <RoomBackground />
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center bg-card/40 backdrop-blur-md border border-border/50 p-8">
            <p className="text-destructive text-lg mb-4">{error}</p>
            <Button onClick={() => navigate('/')}>Go Home</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    // NOTE: Use a fixed, viewport-sized shell so global #root padding/max-width
    // can't clip the desktop split panes.
    <div className="fixed inset-0 flex flex-col overflow-hidden">
      {/* Lightweight Room Background - optimized for video playback */}
      <RoomBackground />
      
      {/* Simplified mountain silhouette */}
      <div className="fixed bottom-0 left-0 right-0 z-0 pointer-events-none">
        <RoomMountains />
      </div>
      
      {/* Header */}
      <header className="relative z-20 bg-background/95 backdrop-blur-sm shrink-0">
        <div className="container mx-auto px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')} className="hover:bg-card/50">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="animate-butterfly-float">
              <ButterflyLogo size="sm" />
            </div>
            <div>
              <h1 className="font-semibold text-sm">{room?.name || 'Room'}</h1>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>Code: {code}</span>
                <button onClick={handleCopyCode} className="hover:text-foreground transition-colors">
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                </button>
              </div>
            </div>
          </div>
          
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
        </div>
      </header>

      {/* Desktop Layout - YouTube Style with Resizable Panels (min-width: 1024px) */}
      <div className="relative z-10 flex-1 hidden lg:block px-4 py-4 min-h-0 overflow-hidden">
        <ResizablePanelGroup direction="horizontal" className="h-full">
          {/* Left Side: Video + Controls + Playlist */}
          <ResizablePanel defaultSize={70} minSize={50} maxSize={80}>
            <div className="h-full flex flex-col gap-3 min-w-0 min-h-0 overflow-hidden pr-3">
              {/* Video + controls: video grows, controls stay below */}
              <div className="flex-1 min-h-0 flex flex-col">
                <div className="flex-1 min-h-0 flex items-center">
                  {/* Keep 16:9 and make it fit available height */}
                  <div className="aspect-video w-full max-h-full">
                    {playerAPI.renderVideoOnly()}
                  </div>
                </div>

                {/* Video Controls - directly below video */}
                <div className="mt-2 shrink-0">
                  {playerAPI.renderControls()}
                </div>
              </div>

              {/* Playlist: always visible (4-5 rows) + internal scroll for long lists */}
              <div className="shrink-0 h-[clamp(260px,32vh,380px)] min-h-0 overflow-hidden">
                <Playlist
                  items={playlist}
                  currentVideoUrl={room?.current_video_url || null}
                  isHost={isHost}
                  onAdd={addToPlaylist}
                  onRemove={removeFromPlaylist}
                  onPlay={handlePlayVideo}
                />
              </div>
            </div>
          </ResizablePanel>

          {/* Draggable Resizer Handle */}
          <ResizableHandle withHandle className="mx-1" />

          {/* Right Sidebar: Participants, Games & Chat */}
          <ResizablePanel defaultSize={30} minSize={20} maxSize={50}>
            <div className="h-full flex flex-col gap-3 shrink-0 min-h-0 overflow-hidden pl-3">
              {/* Participants - compact */}
              <div className="shrink-0">
                <ParticipantsList
                  participants={participants}
                  currentSessionId={sessionId}
                />
              </div>
              
              {/* Games Panel */}
              {room && (
                <div className="shrink-0">
                  <GamePanel
                    roomId={room.id}
                    sessionId={sessionId}
                    userName={userName}
                    userColor={userColor}
                    participantCount={participants.length}
                  />
                </div>
              )}

              {/* Chat - takes remaining space */}
              <div className="flex-1 min-h-0 overflow-hidden">
                <ChatPanel
                  messages={messages}
                  onSendMessage={sendMessage}
                  userName={userName}
                />
              </div>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Mobile Layout (below 1024px) */}
      <div className="relative z-10 flex-1 lg:hidden flex flex-col overflow-y-auto">
        {/* Sticky Video on Mobile */}
        <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-2">
            {playerAPI.renderVideoOnly()}
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-4 flex flex-col gap-4">
          {/* Video Controls */}
          {playerAPI.renderControls()}
          
          {/* Games Panel */}
          {room && (
            <GamePanel
              roomId={room.id}
              sessionId={sessionId}
              userName={userName}
              userColor={userColor}
              participantCount={participants.length}
            />
          )}

          {/* Participants */}
          <ParticipantsList
            participants={participants}
            currentSessionId={sessionId}
          />

          {/* Chat */}
          <div className="min-h-64">
            <ChatPanel
              messages={messages}
              onSendMessage={sendMessage}
              userName={userName}
            />
          </div>

          {/* Playlist */}
          <Playlist
            items={playlist}
            currentVideoUrl={room?.current_video_url || null}
            isHost={isHost}
            onAdd={addToPlaylist}
            onRemove={removeFromPlaylist}
            onPlay={handlePlayVideo}
          />
        </div>
      </div>
    </div>
  );
};

export default Room;
