import { useState, useCallback, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Check, Share2, LogIn, Flower2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVideoPlayer } from '@/components/VideoPlayer';
import { ChatPanel } from '@/components/ChatPanel';
import { Playlist } from '@/components/Playlist';
import { MusicRoomPlayer } from '@/components/music/MusicRoomPlayer';

import { ParticipantsList } from '@/components/ParticipantsList';
import { ButterflyLoader } from '@/components/ButterflyLoader';
import { RoomBackground } from '@/components/RoomBackground';
import { RoomMountains } from '@/components/RoomMountains';
import { VoiceChat } from '@/components/VoiceChat';
import { VideoCall } from '@/components/VideoCall';
import { ProposalGallery } from '@/components/ProposalGallery';
import { PartnerClock } from '@/components/PartnerClock';
import { PROPOSAL_ROOM_CODE } from '@/lib/proposalConfig';

import { RomanticAmbianceToggle, RomanticAmbianceBackground, type AmbianceTheme } from '@/components/RomanticAmbiance';
import { LoveEffectsOverlay, LoveEffectsPicker, useLoveEffects } from '@/components/LoveEffects';
import { ProposalIntro } from '@/components/ProposalIntro';
import { TheBigQuestion } from '@/components/TheBigQuestion';
import { detectLoveEffects } from '@/lib/loveEffects';
import { cn } from '@/lib/utils';
import { PomodoroTimer } from '@/components/pomodoro/PomodoroTimer';
import { FocusModeBackground } from '@/components/pomodoro/FocusModeBackground';
import { KpopMusicPlayer } from '@/components/pomodoro/KpopMusicPlayer';
import { CycleCompletionToast } from '@/components/pomodoro/CycleCompletionToast';
 import { SleepMusicPlayer } from '@/components/sleep/SleepMusicPlayer';
 import { SleepRoomBackground } from '@/components/sleep/SleepRoomBackground';
import { PartyGamesRoom } from '@/components/party/PartyGamesRoom';
import { useSession } from '@/hooks/useSession';
import { useRoom } from '@/hooks/useRoom';
import { usePomodoro } from '@/hooks/usePomodoro';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTypingIndicator } from '@/hooks/useTypingIndicator';
import { useReadReceipts } from '@/hooks/useReadReceipts';
import { useMessageReactions } from '@/hooks/useMessageReactions';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

type PlaylistItem = Database['public']['Tables']['playlist_items']['Row'];

/** Inline name entry form shown when a user opens a room link without a stored name */
const JoinNameForm = ({ code, onJoin }: { code: string; onJoin: (name: string) => void }) => {
  const [name, setName] = useState('');
  const [err, setErr] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || trimmed.length < 2) {
      setErr('Name must be at least 2 characters');
      return;
    }
    onJoin(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="text-sm font-medium mb-1.5 block text-muted-foreground">Your Name</label>
        <input
          autoFocus
          value={name}
          onChange={(e) => { setName(e.target.value); setErr(''); }}
          placeholder="Enter your name"
          maxLength={30}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {err && <p className="text-destructive text-xs mt-1">{err}</p>}
      </div>
      <button
        type="submit"
        className="w-full inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground h-10 px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors"
      >
        <LogIn className="h-4 w-4 mr-2" />
        Join Room
      </button>
    </form>
  );
};

const Room = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { sessionId, userName, userColor, updateUserName } = useSession();
  const isMobile = useIsMobile();
  const [copied, setCopied] = useState(false);
  const [ambianceTheme, setAmbianceTheme] = useState<AmbianceTheme>('none');
  const [blushMode, setBlushMode] = useState(() => {
    try {
      return localStorage.getItem('proposal-blush-mode') === '1';
    } catch {
      return false;
    }
  });

  const toggleBlush = useCallback(() => {
    setBlushMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('proposal-blush-mode', next ? '1' : '0');
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  }, []);

  // Love effects (falling flowers, kisses, love words)
  const { bursts, trigger } = useLoveEffects();

  const {
    room,
    participants,
    playlist,
    messages,
    isHost,
    loading,
    error,
    sessionId: roomSessionId,
    onlineSessionIds,
    playbackCommand,
    updatePlayback,
    sendMessage,
    deleteMessage,
    editMessage,
    addToPlaylist,
    removeFromPlaylist,
  } = useRoom(code || '', sessionId, userName, userColor);

  // Typing indicator
  const { typingUsers, onTyping, stopTyping } = useTypingIndicator(room?.id, sessionId, userName, userColor);

  // Read receipts
  const { markAsRead, getReadBy } = useReadReceipts(room?.id, sessionId, userName, userColor);

  // Message reactions
  const { getReactions, toggleReaction } = useMessageReactions(room?.id, sessionId);
  const handleToggleReaction = useCallback((messageId: string, emoji: string) => {
    toggleReaction(messageId, emoji, userName);
  }, [toggleReaction, userName]);

  // Partner's device clock — her local phone time, reported by her own device
  // (never from a region lookup). The last known offset is kept so the clock
  // keeps ticking between her visits.
  const partner = participants.find((p) => p.session_id !== sessionId) || null;
  const partnerClockStorageKey = `partner-clock-${(code || '').toUpperCase()}`;
  const [lastKnownClock, setLastKnownClock] = useState<{ name: string | null; offset: number } | null>(() => {
    try {
      const raw = localStorage.getItem(partnerClockStorageKey);
      return raw ? (JSON.parse(raw) as { name: string | null; offset: number }) : null;
    } catch {
      return null;
    }
  });
  useEffect(() => {
    if (partner && typeof partner.device_tz_offset_minutes === 'number') {
      const value = { name: partner.user_name, offset: partner.device_tz_offset_minutes };
      setLastKnownClock(value);
      try {
        localStorage.setItem(partnerClockStorageKey, JSON.stringify(value));
      } catch {
        /* storage unavailable */
      }
    }
  }, [partner, partnerClockStorageKey]);
  const partnerOffset =
    partner && typeof partner.device_tz_offset_minutes === 'number'
      ? partner.device_tz_offset_minutes
      : lastKnownClock?.offset ?? null;
  const partnerName = partner?.user_name ?? lastKnownClock?.name ?? null;
  const partnerClockLive = !!(partner && typeof partner.device_tz_offset_minutes === 'number');

  // Auto-trigger love effects when the latest chat message is romantic
  // (skips the first sync so loading history doesn't flood the room)
  const lastEffectMessageRef = useRef<string | null>(null);
  useEffect(() => {
    if (messages.length === 0) return;
    const latest = messages[messages.length - 1];
    if (lastEffectMessageRef.current === latest.id) return;
    const isFirstSync = lastEffectMessageRef.current === null;
    lastEffectMessageRef.current = latest.id;
    if (isFirstSync) return;
    detectLoveEffects(latest.message).forEach((effect, i) => {
      setTimeout(() => trigger(effect), i * 700);
    });
  }, [messages, trigger]);

  // Pomodoro state
  const {
    pomodoroSession,
    showCelebration,
    updateMode,
    completeCycle,
    updateSettings,
    updateMusic,
    closeCelebration,
  } = usePomodoro(room?.id, sessionId, userName);
  const handleCopyCode = async () => {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
  };

  // "The Big Question" — post her YES into the room chat and celebrate
  const handleBigQuestionYes = useCallback(() => {
    sendMessage('💍 She said YES! Forever starts now. ❤️');
    (['hearts', 'flowers', 'loveWords'] as const).forEach((effect, i) =>
      setTimeout(() => trigger(effect), i * 800)
    );
  }, [sendMessage, trigger]);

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
  // Use the hook version to maintain consistent hook order
  const playerAPI = useVideoPlayer({
    videoUrl: room?.current_video_url || null,
    videoTitle: room?.current_video_title || null,
    playbackState: room?.playback_state || 'paused',
    playbackPosition: room?.playback_position || 0,
    isHost: isHost,
    onPlaybackChange: handlePlaybackChange,
    onNextVideo: handleNextVideo,
    playbackCommand,
  });

  if (!userName) {
    // Show a name entry form instead of redirecting away
    return (
      <div className="min-h-screen relative overflow-hidden">
        <RoomBackground />
        <div className="relative z-10 flex items-center justify-center min-h-screen px-4">
          <div className="w-full max-w-sm bg-card/60 backdrop-blur-md border border-border/50 rounded-2xl p-6 space-y-4 animate-fade-in">
            <div className="text-center space-y-2">
              <LogIn className="h-8 w-8 mx-auto text-primary" />
              <h2 className="text-xl font-semibold">Join Room</h2>
              <p className="text-sm text-muted-foreground">Enter your name to join room <span className="font-mono font-semibold text-foreground">{code}</span></p>
            </div>
            <JoinNameForm code={code || ''} onJoin={(name) => {
              updateUserName(name);
            }} />
          </div>
        </div>
      </div>
    );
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
        <div className="relative z-10 flex items-center justify-center min-h-screen px-4">
          <div className="text-center bg-card/60 backdrop-blur-md border border-border/50 rounded-2xl p-8 max-w-sm w-full space-y-4">
            <p className="text-destructive text-lg font-medium">{error}</p>
            <p className="text-sm text-muted-foreground">The room code may be incorrect or the room may have expired.</p>
            <div className="flex flex-col gap-2">
              <Button onClick={() => navigate('/')}>Go Home</Button>
              <Button variant="outline" onClick={() => { window.location.reload(); }}>Try Again</Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isLovebirdsRoom = room?.room_type === 'lovebirds';
  const isProposalRoom = code === PROPOSAL_ROOM_CODE;
  const isPomodoroRoom = room?.room_type === 'pomodoro';
  const isSleepRoom = room?.room_type === 'sleep';
  const isMusicRoom = room?.room_type === 'music';
  const isPartyRoom = room?.room_type === 'party';
  const pomodoroMode = pomodoroSession?.mode || 'idle';
  const isIOS =
    typeof navigator !== 'undefined' &&
    (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

  return (
    <div className={cn('min-h-screen relative flex flex-col', isProposalRoom && blushMode && 'blush-room')}>
       {/* Lightweight Room Background */}
       {!isPomodoroRoom && !isSleepRoom && !isMusicRoom && <RoomBackground />}
      {isPomodoroRoom && pomodoroMode === 'idle' && <RoomBackground />}
      
      {/* Focus Mode Background for Pomodoro rooms */}
      {isPomodoroRoom && <FocusModeBackground mode={pomodoroMode} />}
      
       {/* Sleep Room Background */}
       {isSleepRoom && <SleepRoomBackground />}
       
      {/* Romantic Ambiance Effects for Lovebirds rooms */}
      {isLovebirdsRoom && <RomanticAmbianceBackground theme={ambianceTheme} />}

      {/* Proposal room: love effects overlay + blush veil */}
      {isProposalRoom && (
        <>
          <LoveEffectsOverlay bursts={bursts} />
          <ProposalIntro />
          {blushMode && (
            <div className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-b from-primary/15 via-transparent to-secondary/15" />
          )}
        </>
      )}
      
      {/* Simplified mountain silhouette - hidden during focus mode */}
       {pomodoroMode !== 'focus' && !isSleepRoom && !isMusicRoom && (
        <div className="fixed bottom-0 left-0 right-0 z-0 pointer-events-none">
          <RoomMountains />
        </div>
      )}
      
      {/* Header - Fixed at top */}
      <header className="sticky top-0 z-30 border-b border-border/30 bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')} className="hover:bg-card/50">
              <ArrowLeft className="h-5 w-5" />
            </Button>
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
          
          <div className="flex items-center gap-2">
            {/* Romantic Ambiance Toggle for Lovebirds rooms */}
            {isLovebirdsRoom && (
              <RomanticAmbianceToggle
                theme={ambianceTheme}
                onThemeChange={setAmbianceTheme}
              />
            )}
            {/* Proposal room: blush mode + love effects picker */}
            {isProposalRoom && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleBlush}
                  className={cn('gap-2 border-border hover:border-primary/50', blushMode && 'bg-primary/20 border-primary/50')}
                >
                  <Flower2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Blush</span>
                </Button>
                <LoveEffectsPicker onTrigger={trigger} />
                <TheBigQuestion onYes={handleBigQuestionYes} />
              </>
            )}
            {code !== 'PRANABHAY' && code !== 'JAABEBULU' && (
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Cycle Completion Toast for Pomodoro */}
      {isPomodoroRoom && (
        <CycleCompletionToast
          cyclesCompleted={pomodoroSession?.cycles_completed || 0}
          show={showCelebration}
          onClose={closeCelebration}
        />
      )}

      {/* Main Content - YouTube-style layout on desktop */}
      <main className="relative z-10 flex-1 container mx-auto px-4 py-4">
         {isMusicRoom ? (
           /* Music Room: Audio-only with playlist queue */
           <div className="max-w-2xl mx-auto flex flex-col gap-4 md:gap-6">
             {/* Header - compact on mobile */}
             <div className="text-center py-3 md:py-6">
               <div className="text-4xl md:text-5xl mb-2 md:mb-3">🎵</div>
               <h2 className="text-xl md:text-2xl font-semibold text-foreground mb-1">Music Room</h2>
               <p className="text-sm text-muted-foreground">Listen to YouTube songs together — audio only</p>
             </div>

             {/* Audio Player - sticky on mobile for persistent controls */}
             <div className={isMobile ? 'sticky top-[52px] z-20 -mx-4 px-4 pb-2 bg-background/95 backdrop-blur-sm' : ''}>
               <MusicRoomPlayer
                 playlist={playlist}
                 currentVideoUrl={room?.current_video_url || null}
                 currentVideoTitle={room?.current_video_title || null}
                 playbackState={room?.playback_state || 'paused'}
                 lastSyncAt={room?.last_sync_at || null}
                 isHost={isHost}
                 onPlaybackChange={handlePlaybackChange}
                 onPlayVideo={handlePlayVideo}
               />
             </div>

             {/* Playlist Queue */}
             <div className="min-h-[180px] md:min-h-[200px]">
               <Playlist
                 items={playlist}
                 currentVideoUrl={room?.current_video_url || null}
                 isHost={isHost}
                 onAdd={addToPlaylist}
                 onRemove={removeFromPlaylist}
                 onPlay={handlePlayVideo}
               />
             </div>

             {/* Participants */}
              <ParticipantsList participants={participants} currentSessionId={sessionId} onlineSessionIds={onlineSessionIds} />

             {/* Voice Chat */}
             <VoiceChat roomCode={code || ''} userName={userName} sessionId={sessionId} />

             {/* Chat */}
             <div className={isMobile ? 'h-[480px] flex-shrink-0' : 'h-[350px]'}>
                <ChatPanel messages={messages} onSendMessage={sendMessage} onDeleteMessage={deleteMessage} onEditMessage={editMessage} userName={userName} sessionId={sessionId} typingUsers={typingUsers} onTyping={onTyping} onStopTyping={stopTyping} getReadBy={getReadBy} onMarkAsRead={markAsRead} getReactions={getReactions} onToggleReaction={handleToggleReaction} showStickers={isProposalRoom} />
             </div>
           </div>
         ) : isSleepRoom ? (
           /* Sleep Room: Audio-only centered layout */
           <div className="max-w-2xl mx-auto flex flex-col gap-6">
             {/* Sleep Room Header */}
             <div className="text-center py-8">
               <div className="text-6xl mb-4">🌙</div>
               <h2 className="text-2xl font-semibold text-foreground mb-2">Sleep Together</h2>
               <p className="text-muted-foreground">Listen to relaxing music together while falling asleep</p>
             </div>
 
             {/* Music Player - Main focus */}
             <SleepMusicPlayer
               roomId={room?.id || ''}
               isHost={isHost}
               currentVideoUrl={room?.current_video_url || null}
               currentVideoTitle={room?.current_video_title || null}
               playbackState={room?.playback_state || 'paused'}
               playbackPosition={room?.playback_position || 0}
               lastSyncAt={room?.last_sync_at || null}
               onPlaybackChange={handlePlaybackChange}
             />
 
             {/* Participants */}
              <ParticipantsList participants={participants} currentSessionId={sessionId} onlineSessionIds={onlineSessionIds} />
 
             {/* Voice Chat for talking before sleep */}
             <VoiceChat roomCode={code || ''} userName={userName} sessionId={sessionId} />
 
             {/* Chat */}
             <div className="h-[300px]">
                <ChatPanel messages={messages} onSendMessage={sendMessage} onDeleteMessage={deleteMessage} onEditMessage={editMessage} userName={userName} sessionId={sessionId} typingUsers={typingUsers} onTyping={onTyping} onStopTyping={stopTyping} getReadBy={getReadBy} onMarkAsRead={markAsRead} getReactions={getReactions} onToggleReaction={handleToggleReaction} showStickers={isProposalRoom} />
             </div>
           </div>
         ) : isPartyRoom ? (
           /* Party Games Room */
           <div className="flex flex-col gap-4">
             <PartyGamesRoom />

             {/* Participants */}
             <ParticipantsList participants={participants} currentSessionId={sessionId} onlineSessionIds={onlineSessionIds} />

             {/* Voice Chat */}
             <VoiceChat roomCode={code || ''} userName={userName} sessionId={sessionId} />

             {/* Chat */}
             <div className={isMobile ? 'h-[480px] flex-shrink-0' : 'h-[350px]'}>
               <ChatPanel messages={messages} onSendMessage={sendMessage} onDeleteMessage={deleteMessage} onEditMessage={editMessage} userName={userName} sessionId={sessionId} typingUsers={typingUsers} onTyping={onTyping} onStopTyping={stopTyping} getReadBy={getReadBy} onMarkAsRead={markAsRead} getReactions={getReactions} onToggleReaction={handleToggleReaction} showStickers={isProposalRoom} />
             </div>
           </div>
         ) : isMobile ? (
          /* Mobile: Stacked layout with sticky video */
          <div className="flex flex-col gap-4">
            {/* Pomodoro Timer for Focus rooms */}
            {isPomodoroRoom && pomodoroSession && (
              <>
                <PomodoroTimer
                  focusDuration={pomodoroSession.focus_duration}
                  breakDuration={pomodoroSession.break_duration}
                  mode={pomodoroMode}
                  startedAt={pomodoroSession.started_at ? new Date(pomodoroSession.started_at) : null}
                  cyclesCompleted={pomodoroSession.cycles_completed}
                  onModeChange={updateMode}
                  onCycleComplete={completeCycle}
                  onSettingsChange={updateSettings}
                />
                <KpopMusicPlayer
                  isActive
                  currentPlaylist={pomodoroSession.current_playlist}
                  currentTrackIndex={pomodoroSession.current_track_index}
                  musicPlaying={pomodoroSession.music_playing}
                  onMusicStateChange={updateMusic}
                />
              </>
            )}

            {/* Sticky Video Player - only video, not controls */}
            <div className={`${isIOS ? 'relative' : 'sticky top-[60px]'} z-20 bg-background`}>
              {playerAPI.renderVideoOnly()}
            </div>

            {/* Controls - scrolls with content */}
            <div className="-mt-2">
              {playerAPI.renderControls()}
            </div>

            {/* Proposal room: gallery takes the place of calls */}
            {isProposalRoom ? (
              <ProposalGallery roomName={room?.name || 'our room'} />
            ) : (
              <>
                {/* Video Call */}
                <VideoCall roomCode={code || ''} userName={userName} sessionId={sessionId} />

                {/* Voice Chat */}
                <VoiceChat roomCode={code || ''} userName={userName} sessionId={sessionId} />
              </>
            )}

            {/* Partner's device clock (proposal room) */}
            {isProposalRoom && (
              <PartnerClock partnerName={partnerName} offsetMinutes={partnerOffset} isLive={partnerClockLive} />
            )}

            {/* Participants */}
            <ParticipantsList participants={participants} currentSessionId={sessionId} onlineSessionIds={onlineSessionIds} />

            {/* Playlist */}
            <Playlist
              items={playlist}
              currentVideoUrl={room?.current_video_url || null}
              isHost={isHost}
              onAdd={addToPlaylist}
              onRemove={removeFromPlaylist}
              onPlay={handlePlayVideo}
              showSecretOption={isProposalRoom}
            />

            {/* Chat - Fixed height container for WhatsApp-like scrolling */}
            <div className="h-[480px] flex-shrink-0">
                <ChatPanel messages={messages} onSendMessage={sendMessage} onDeleteMessage={deleteMessage} onEditMessage={editMessage} userName={userName} sessionId={sessionId} typingUsers={typingUsers} onTyping={onTyping} onStopTyping={stopTyping} getReadBy={getReadBy} onMarkAsRead={markAsRead} getReactions={getReactions} onToggleReaction={handleToggleReaction} showStickers={isProposalRoom} />
            </div>
          </div>
        ) : (
          /* Desktop: Side-by-side layout */
          <div className="flex gap-6 h-[calc(100vh-80px)]">
            {/* Left Column: Video + Playlist */}
            <div className="flex-1 flex flex-col gap-4 min-w-0">
              {/* Video Player */}
              <div className="flex-shrink-0">
                {playerAPI.renderVideoOnly()}
                <div className="mt-2">{playerAPI.renderControls()}</div>
              </div>

              {/* Playlist - shows at least 3 rows */}
              <div className="flex-1 min-h-[200px] overflow-y-auto">
                <Playlist
                  items={playlist}
                  currentVideoUrl={room?.current_video_url || null}
                  isHost={isHost}
                  onAdd={addToPlaylist}
                  onRemove={removeFromPlaylist}
                  onPlay={handlePlayVideo}
                  showSecretOption={isProposalRoom}
                />
              </div>
            </div>

            {/* Right Sidebar: Pomodoro, Participants & Chat */}
            <div className="w-96 flex flex-col gap-4 overflow-y-auto">
              {/* Pomodoro Timer for Focus rooms */}
              {isPomodoroRoom && pomodoroSession && (
                <>
                  <PomodoroTimer
                    focusDuration={pomodoroSession.focus_duration}
                    breakDuration={pomodoroSession.break_duration}
                    mode={pomodoroMode}
                    startedAt={pomodoroSession.started_at ? new Date(pomodoroSession.started_at) : null}
                    cyclesCompleted={pomodoroSession.cycles_completed}
                    onModeChange={updateMode}
                    onCycleComplete={completeCycle}
                    onSettingsChange={updateSettings}
                  />
                  <KpopMusicPlayer
                    isActive
                    currentPlaylist={pomodoroSession.current_playlist}
                    currentTrackIndex={pomodoroSession.current_track_index}
                    musicPlaying={pomodoroSession.music_playing}
                    onMusicStateChange={updateMusic}
                  />
                </>
              )}

              {/* Proposal room: gallery takes the place of calls */}
              {isProposalRoom ? (
                <ProposalGallery roomName={room?.name || 'our room'} />
              ) : (
                <>
                  {/* Video Call */}
                  <VideoCall roomCode={code || ''} userName={userName} sessionId={sessionId} />

                  {/* Voice Chat */}
                  <VoiceChat roomCode={code || ''} userName={userName} sessionId={sessionId} />
                </>
              )}

              {/* Partner's device clock (proposal room) */}
              {isProposalRoom && (
                <PartnerClock partnerName={partnerName} offsetMinutes={partnerOffset} isLive={partnerClockLive} />
              )}

              {/* Participants */}
              <ParticipantsList participants={participants} currentSessionId={sessionId} onlineSessionIds={onlineSessionIds} />

              {/* Chat */}
              <div className="flex-1 min-h-64">
                <ChatPanel messages={messages} onSendMessage={sendMessage} onDeleteMessage={deleteMessage} onEditMessage={editMessage} userName={userName} sessionId={sessionId} typingUsers={typingUsers} onTyping={onTyping} onStopTyping={stopTyping} getReadBy={getReadBy} onMarkAsRead={markAsRead} getReactions={getReactions} onToggleReaction={handleToggleReaction} showStickers={isProposalRoom} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Room;
