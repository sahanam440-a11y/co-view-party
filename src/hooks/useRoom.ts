import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

type Room = Database['public']['Tables']['rooms']['Row'];
type Participant = Database['public']['Tables']['room_participants']['Row'];
type PlaylistItem = Database['public']['Tables']['playlist_items']['Row'];
type ChatMessage = Database['public']['Tables']['chat_messages']['Row'];

export interface PresenceState {
  sessionId: string;
  userName: string;
  isHost: boolean;
  onlineAt: string;
}

// ── Edge function caller with retry ──
const EDGE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/room-api`;

const callApi = async (body: Record<string, unknown>, retries = 2): Promise<any> => {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(EDGE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || `HTTP ${res.status}`);
      }
      return await res.json();
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
    }
  }
};

/**
 * Build a local-only Room object so the UI can render immediately
 */
const buildLocalRoom = (roomCode: string, sessionId: string): Room => {
  const navState = window.history.state?.usr as {
    createRoom?: boolean;
    hostId?: string;
    roomName?: string;
    roomType?: string;
    maxParticipants?: number;
  } | undefined;

  return {
    id: `local-${roomCode}`,
    code: roomCode,
    name: navState?.roomName || `${roomCode}'s Room`,
    host_id: navState?.hostId || sessionId,
    playback_state: 'paused',
    playback_position: 0,
    current_video_url: null,
    current_video_title: null,
    last_sync_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    room_type: navState?.roomType || 'standard',
    max_participants: navState?.maxParticipants || null,
    room_password: null,
  };
};

export const useRoom = (roomCode: string, sessionId: string, userName: string, userColor: string) => {
  const [room, setRoom] = useState<Room | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [playlist, setPlaylist] = useState<PlaylistItem[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isHost, setIsHost] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [onlineSessionIds, setOnlineSessionIds] = useState<Set<string>>(new Set());
  const [dbSynced, setDbSynced] = useState(false);
  const heartbeatIntervalRef = useRef<number | null>(null);
  const presenceChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const localRoomRef = useRef<Room | null>(null);

  // ── INSTANT LOCAL INIT ──
  useEffect(() => {
    if (!roomCode || !sessionId) return;
    const localRoom = buildLocalRoom(roomCode, sessionId);
    localRoomRef.current = localRoom;
    setRoom(localRoom);
    setIsHost(localRoom.host_id === sessionId);
    setLoading(false);
    window.history.replaceState({}, '');
  }, [roomCode, sessionId]);

  // ── BACKGROUND DB SYNC via edge function ──
  useEffect(() => {
    if (!roomCode || !sessionId || !localRoomRef.current || dbSynced) return;

    let cancelled = false;
    const local = localRoomRef.current;

    const syncWithDb = async () => {
      try {
        const result = await callApi({
          action: 'get_or_create',
          code: roomCode,
          name: local.name,
          host_id: local.host_id,
          room_type: local.room_type,
          max_participants: local.max_participants,
        });

        if (cancelled || !result?.data) return;

        setRoom(result.data);
        setIsHost(result.data.host_id === sessionId);
        setDbSynced(true);
      } catch {
        console.log('[useRoom] Edge function sync failed, continuing offline');
        // Retry after 5s
        setTimeout(() => {
          if (!cancelled) syncWithDb();
        }, 5000);
      }
    };

    syncWithDb();
    return () => { cancelled = true; };
  }, [roomCode, sessionId, dbSynced]);

  // ── Fetch all room data when synced ──
  useEffect(() => {
    if (!dbSynced || !room?.id || room.id.startsWith('local-')) return;

    const fetchData = async () => {
      try {
        const result = await callApi({ action: 'fetch_data', room_id: room.id });
        if (result) {
          if (result.messages) setMessages(result.messages);
          if (result.playlist) setPlaylist(result.playlist);
          if (result.participants) setParticipants(result.participants);
        }
      } catch {}
    };

    fetchData();
  }, [dbSynced, room?.id]);

  // ── Join room when synced ──
  useEffect(() => {
    if (!dbSynced || !room?.id || room.id.startsWith('local-') || !userName || !sessionId) return;

    const joinRoom = async () => {
      try {
        const result = await callApi({
          action: 'join_participant',
          room_id: room.id,
          session_id: sessionId,
          user_name: userName,
          user_color: userColor,
          is_host: room.host_id === sessionId,
        });
        if (result?.data) setParticipants(result.data);
      } catch {}
    };

    joinRoom();
  }, [dbSynced, room?.id, userName, sessionId, userColor, room?.host_id]);

  // Update playback
  const updatePlayback = useCallback(async (state: string, position: number, videoUrl?: string, videoTitle?: string) => {
    if (!room?.id) return;

    // Optimistic local update
    setRoom(prev => prev ? {
      ...prev,
      playback_state: state,
      playback_position: position,
      ...(videoUrl !== undefined ? { current_video_url: videoUrl } : {}),
      ...(videoTitle !== undefined ? { current_video_title: videoTitle } : {}),
      last_sync_at: new Date().toISOString(),
    } : prev);

    if (room.id.startsWith('local-')) return;

    try {
      await callApi({
        action: 'update_playback',
        room_id: room.id,
        playback_state: state,
        playback_position: position,
        current_video_url: videoUrl,
        current_video_title: videoTitle,
      });
    } catch {}
  }, [room?.id]);

  // Send message
  const sendMessage = useCallback(async (message: string, isReaction = false) => {
    if (!room?.id || !userName) return;

    const localMsg: ChatMessage = {
      id: `local-${Date.now()}`,
      room_id: room.id,
      user_name: userName,
      user_color: userColor,
      message,
      is_reaction: isReaction,
      session_id: sessionId,
      created_at: new Date().toISOString(),
      deleted_at: null,
    };
    setMessages(prev => [...prev, localMsg]);

    if (room.id.startsWith('local-')) return;

    try {
      await callApi({
        action: 'send_message',
        room_id: room.id,
        user_name: userName,
        user_color: userColor,
        message,
        is_reaction: isReaction,
        session_id: sessionId,
      });
    } catch {}
  }, [room?.id, userName, userColor, sessionId]);

  // Delete message
  const deleteMessage = useCallback(async (messageId: string) => {
    if (!room?.id || !sessionId) return;
    setMessages(prev => prev.filter(msg => msg.id !== messageId));
    if (room.id.startsWith('local-') || messageId.startsWith('local-')) return;
    try {
      await callApi({ action: 'delete_message', message_id: messageId, session_id: sessionId });
    } catch {}
  }, [room?.id, sessionId]);

  // Add to playlist
  const addToPlaylist = useCallback(async (videoUrl: string, videoTitle: string, videoThumbnail?: string) => {
    if (!room?.id || !userName || room.id.startsWith('local-')) return;
    const maxPosition = playlist.length > 0 ? Math.max(...playlist.map(p => p.position)) : -1;
    try {
      const result = await callApi({
        action: 'add_playlist',
        room_id: room.id,
        video_url: videoUrl,
        video_title: videoTitle,
        video_thumbnail: videoThumbnail || null,
        added_by: userName,
        position: maxPosition + 1,
      });
      if (result?.data) setPlaylist(result.data);
    } catch {}
  }, [room?.id, userName, playlist]);

  // Remove from playlist
  const removeFromPlaylist = useCallback(async (itemId: string) => {
    if (!room?.id) return;
    setPlaylist(prev => prev.filter(p => p.id !== itemId));
    if (room.id.startsWith('local-')) return;
    try {
      const result = await callApi({ action: 'remove_playlist', item_id: itemId, room_id: room.id });
      if (result?.data) setPlaylist(result.data);
    } catch {}
  }, [room?.id]);

  // ── Supabase Presence Channel ──
  useEffect(() => {
    if (!room?.id || room.id.startsWith('local-') || !sessionId || !userName) return;

    const channel = supabase.channel(`presence-${room.id}`, {
      config: { presence: { key: sessionId } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        setOnlineSessionIds(new Set(Object.keys(state)));
      })
      .on('presence', { event: 'join' }, ({ key }) => {
        setOnlineSessionIds(prev => new Set(prev).add(key));
      })
      .on('presence', { event: 'leave' }, ({ key }) => {
        setOnlineSessionIds(prev => {
          const next = new Set(prev);
          next.delete(key);
          return next;
        });
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            sessionId,
            userName,
            isHost: room.host_id === sessionId,
            onlineAt: new Date().toISOString(),
          } as PresenceState);
        }
      });

    presenceChannelRef.current = channel;

    return () => {
      channel.untrack();
      supabase.removeChannel(channel);
      presenceChannelRef.current = null;
    };
  }, [room?.id, sessionId, userName, room?.host_id]);

  // Real-time subscriptions (DB changes) — these use WebSockets, not REST
  useEffect(() => {
    if (!room?.id || room.id.startsWith('local-')) return;

    const roomChannel = supabase
      .channel(`room-${room.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${room.id}` }, (payload) => {
        if (payload.eventType === 'UPDATE') setRoom(payload.new as Room);
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'room_participants', filter: `room_id=eq.${room.id}` }, (payload) => {
        const p = payload.new as Participant;
        if (p.session_id !== sessionId) {
          toast.success(`${p.user_name} joined the room`, { duration: 3000, icon: p.is_host ? '👑' : '👋' });
        }
        setParticipants(prev => prev.some(x => x.id === p.id) ? prev : [...prev, p]);
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'room_participants', filter: `room_id=eq.${room.id}` }, (payload) => {
        const p = payload.old as Participant;
        if (p.session_id && p.session_id !== sessionId) {
          toast(`${p.user_name || 'Someone'} left the room`, { duration: 3000, icon: '👋' });
        }
        setParticipants(prev => prev.filter(x => x.id !== p.id));
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'room_participants', filter: `room_id=eq.${room.id}` }, (payload) => {
        setParticipants(prev => prev.map(x => x.id === (payload.new as Participant).id ? payload.new as Participant : x));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'playlist_items', filter: `room_id=eq.${room.id}` }, async () => {
        try {
          const result = await callApi({ action: 'fetch_data', room_id: room.id });
          if (result?.playlist) setPlaylist(result.playlist);
        } catch {}
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `room_id=eq.${room.id}` }, (payload) => {
        const newMsg = payload.new as ChatMessage;
        setMessages(prev => {
          if (prev.some(m => m.id === newMsg.id)) return prev;
          const filtered = prev.filter(m => !(m.id.startsWith('local-') && m.session_id === newMsg.session_id && m.message === newMsg.message));
          return [...filtered, newMsg];
        });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'chat_messages', filter: `room_id=eq.${room.id}` }, (payload) => {
        setMessages(prev => prev.filter(msg => msg.id !== (payload.old as ChatMessage).id));
      })
      .subscribe();

    return () => { supabase.removeChannel(roomChannel); };
  }, [room?.id, sessionId]);

  // Heartbeat via edge function
  useEffect(() => {
    if (!room?.id || room.id.startsWith('local-') || !sessionId) return;

    const sendHeartbeat = async () => {
      try {
        const result = await callApi({
          action: 'heartbeat',
          room_id: room.id,
          session_id: sessionId,
        });
        if (result?.data) setParticipants(result.data);
      } catch {}
    };

    sendHeartbeat();
    heartbeatIntervalRef.current = window.setInterval(sendHeartbeat, 15_000);

    return () => {
      if (heartbeatIntervalRef.current) window.clearInterval(heartbeatIntervalRef.current);
    };
  }, [room?.id, sessionId]);

  // Cleanup on unload via edge function
  useEffect(() => {
    if (!room?.id || room.id.startsWith('local-') || !sessionId) return;

    const handleBeforeUnload = () => {
      // Use sendBeacon for reliability on page close
      const body = JSON.stringify({ action: 'leave', room_id: room.id, session_id: sessionId });
      navigator.sendBeacon?.(EDGE_URL, new Blob([body], { type: 'application/json' }));
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      callApi({ action: 'leave', room_id: room.id, session_id: sessionId }).catch(() => {});
    };
  }, [room?.id, sessionId]);

  return {
    room,
    participants,
    playlist,
    messages,
    isHost,
    loading,
    error,
    sessionId,
    onlineSessionIds,
    updatePlayback,
    sendMessage,
    deleteMessage,
    addToPlaylist,
    removeFromPlaylist,
  };
};
