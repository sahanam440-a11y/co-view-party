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

/**
 * Build a local-only Room object so the UI can render immediately
 * even when all network calls fail.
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
  const cleanupIntervalRef = useRef<number | null>(null);
  const presenceChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // ── INSTANT LOCAL INIT ──
  // Render room UI immediately from local state, no network needed
  useEffect(() => {
    if (!roomCode || !sessionId) return;
    const localRoom = buildLocalRoom(roomCode, sessionId);
    setRoom(localRoom);
    setIsHost(localRoom.host_id === sessionId);
    setLoading(false);
    // Clear nav state so refresh doesn't re-read stale data
    window.history.replaceState({}, '');
  }, [roomCode, sessionId]);

  // ── BACKGROUND DB SYNC ──
  // Try to create/fetch from DB silently. If it works, upgrade local state.
  // If it fails, the room keeps working with local state.
  useEffect(() => {
    if (!roomCode || !sessionId || !room || dbSynced) return;

    let cancelled = false;

    const syncWithDb = async () => {
      try {
        // 1. Try to fetch existing room
        const { data: existing } = await supabase
          .from('rooms')
          .select('*')
          .eq('code', roomCode)
          .maybeSingle();

        if (cancelled) return;

        if (existing) {
          setRoom(existing);
          setIsHost(existing.host_id === sessionId);
          setDbSynced(true);
          return;
        }

        // 2. Room doesn't exist — create it
        const { data: newRoom, error: createErr } = await supabase
          .from('rooms')
          .insert({
            code: roomCode,
            name: room.name,
            host_id: room.host_id,
            playback_state: 'paused',
            playback_position: 0,
            room_type: room.room_type,
            max_participants: room.max_participants,
          })
          .select()
          .single();

        if (cancelled) return;

        if (newRoom) {
          setRoom(newRoom);
          setIsHost(newRoom.host_id === sessionId);
          setDbSynced(true);
        } else if (createErr) {
          // Might be a unique constraint — another tab created it, try fetch again
          const { data: retry } = await supabase
            .from('rooms')
            .select('*')
            .eq('code', roomCode)
            .maybeSingle();
          if (!cancelled && retry) {
            setRoom(retry);
            setIsHost(retry.host_id === sessionId);
            setDbSynced(true);
          }
        }
      } catch {
        // Network failure — room keeps working locally
        console.log('[useRoom] DB sync failed, continuing offline');
      }
    };

    syncWithDb();
    return () => { cancelled = true; };
  }, [roomCode, sessionId, room?.name, room?.host_id, room?.room_type, room?.max_participants, dbSynced]);

  // Fetch participants
  const fetchParticipants = useCallback(async () => {
    if (!room?.id || room.id.startsWith('local-')) return;
    try {
      const { data } = await supabase
        .from('room_participants')
        .select('*')
        .eq('room_id', room.id)
        .order('joined_at', { ascending: true });
      if (data) setParticipants(data);
    } catch {}
  }, [room?.id]);

  // Fetch playlist
  const fetchPlaylist = useCallback(async () => {
    if (!room?.id || room.id.startsWith('local-')) return;
    try {
      const { data } = await supabase
        .from('playlist_items')
        .select('*')
        .eq('room_id', room.id)
        .order('position', { ascending: true });
      if (data) setPlaylist(data);
    } catch {}
  }, [room?.id]);

  // Fetch messages
  const fetchMessages = useCallback(async () => {
    if (!room?.id || room.id.startsWith('local-')) return;
    try {
      const { data } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('room_id', room.id)
        .order('created_at', { ascending: true })
        .limit(100);
      if (data) setMessages(data);
    } catch {}
  }, [room?.id]);

  // Join room
  const joinRoom = useCallback(async () => {
    if (!room?.id || room.id.startsWith('local-') || !sessionId || !userName) return;
    try {
      const { data: existing } = await supabase
        .from('room_participants')
        .select('id')
        .eq('room_id', room.id)
        .eq('session_id', sessionId)
        .maybeSingle();

      if (existing) {
        await supabase
          .from('room_participants')
          .update({ last_seen_at: new Date().toISOString(), user_name: userName })
          .eq('id', existing.id);
      } else {
        if (room.max_participants) {
          const { count } = await supabase
            .from('room_participants')
            .select('*', { count: 'exact', head: true })
            .eq('room_id', room.id);
          if (count && count >= room.max_participants) return;
        }

        await supabase.from('room_participants').insert({
          room_id: room.id,
          user_name: userName,
          user_color: userColor,
          session_id: sessionId,
          is_host: room.host_id === sessionId,
          last_seen_at: new Date().toISOString(),
        });
      }

      await fetchParticipants();
    } catch {}
  }, [room?.id, sessionId, userName, userColor, room?.host_id, room?.max_participants, fetchParticipants]);

  // Update playback state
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
      const updates: Partial<Room> = {
        playback_state: state,
        playback_position: position,
        last_sync_at: new Date().toISOString(),
      };
      if (videoUrl !== undefined) updates.current_video_url = videoUrl;
      if (videoTitle !== undefined) updates.current_video_title = videoTitle;

      await supabase.from('rooms').update(updates).eq('id', room.id);
    } catch {}
  }, [room?.id]);

  // Send message
  const sendMessage = useCallback(async (message: string, isReaction = false) => {
    if (!room?.id || !userName) return;

    // Optimistic local message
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
      await supabase.from('chat_messages').insert({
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
      await supabase.from('chat_messages').delete().eq('id', messageId).eq('session_id', sessionId);
    } catch {}
  }, [room?.id, sessionId]);

  // Add to playlist
  const addToPlaylist = useCallback(async (videoUrl: string, videoTitle: string, videoThumbnail?: string) => {
    if (!room?.id || !userName) return;
    const maxPosition = playlist.length > 0 ? Math.max(...playlist.map(p => p.position)) : -1;

    if (room.id.startsWith('local-')) return;
    try {
      await supabase.from('playlist_items').insert({
        room_id: room.id,
        video_url: videoUrl,
        video_title: videoTitle,
        video_thumbnail: videoThumbnail || null,
        added_by: userName,
        position: maxPosition + 1,
      });
    } catch {}
  }, [room?.id, userName, playlist]);

  // Remove from playlist
  const removeFromPlaylist = useCallback(async (itemId: string) => {
    if (!room?.id) return;
    setPlaylist(prev => prev.filter(p => p.id !== itemId));
    if (room.id.startsWith('local-')) return;
    try {
      await supabase.from('playlist_items').delete().eq('id', itemId);
      fetchPlaylist();
    } catch {}
  }, [room?.id, fetchPlaylist]);

  // Fetch data when DB sync completes (real room ID available)
  useEffect(() => {
    if (dbSynced && room?.id && !room.id.startsWith('local-')) {
      fetchParticipants();
      fetchPlaylist();
      fetchMessages();
    }
  }, [dbSynced, room?.id, fetchParticipants, fetchPlaylist, fetchMessages]);

  // Join room when synced
  useEffect(() => {
    if (dbSynced && room?.id && !room.id.startsWith('local-') && userName && sessionId) {
      joinRoom();
    }
  }, [dbSynced, room?.id, userName, sessionId, joinRoom]);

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

  // Real-time subscriptions (DB changes)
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
      .on('postgres_changes', { event: '*', schema: 'public', table: 'playlist_items', filter: `room_id=eq.${room.id}` }, () => {
        fetchPlaylist();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `room_id=eq.${room.id}` }, (payload) => {
        const newMsg = payload.new as ChatMessage;
        setMessages(prev => {
          // Deduplicate: if we already added it optimistically, skip
          if (prev.some(m => m.id === newMsg.id)) return prev;
          // Remove optimistic local messages from same session to avoid doubles
          const filtered = prev.filter(m => !(m.id.startsWith('local-') && m.session_id === newMsg.session_id && m.message === newMsg.message));
          return [...filtered, newMsg];
        });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'chat_messages', filter: `room_id=eq.${room.id}` }, (payload) => {
        setMessages(prev => prev.filter(msg => msg.id !== (payload.old as ChatMessage).id));
      })
      .subscribe();

    return () => { supabase.removeChannel(roomChannel); };
  }, [room?.id, fetchPlaylist, sessionId]);

  // Heartbeat
  useEffect(() => {
    if (!room?.id || room.id.startsWith('local-') || !sessionId) return;

    const sendHeartbeat = async () => {
      try {
        await supabase
          .from('room_participants')
          .update({ last_seen_at: new Date().toISOString() })
          .eq('room_id', room.id)
          .eq('session_id', sessionId);
      } catch {}
    };

    sendHeartbeat();
    heartbeatIntervalRef.current = window.setInterval(sendHeartbeat, 10_000);
    const refetchInterval = window.setInterval(() => { fetchParticipants(); }, 15_000);

    return () => {
      if (heartbeatIntervalRef.current) window.clearInterval(heartbeatIntervalRef.current);
      window.clearInterval(refetchInterval);
    };
  }, [room?.id, sessionId, fetchParticipants]);

  // Cleanup stale participants
  useEffect(() => {
    if (!room?.id || room.id.startsWith('local-')) return;
    const cleanupStale = async () => {
      try { await supabase.rpc('cleanup_stale_participants', { p_room_id: room.id }); } catch {}
    };
    cleanupStale();
    cleanupIntervalRef.current = window.setInterval(cleanupStale, 15_000);
    return () => {
      if (cleanupIntervalRef.current) window.clearInterval(cleanupIntervalRef.current);
    };
  }, [room?.id]);

  // Cleanup on unload
  useEffect(() => {
    if (!room?.id || room.id.startsWith('local-') || !sessionId) return;

    const handleBeforeUnload = () => {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/room_participants?room_id=eq.${room.id}&session_id=eq.${sessionId}`;
      fetch(url, {
        method: 'DELETE',
        headers: {
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        keepalive: true,
      }).catch(() => {});
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      supabase.from('room_participants').delete().eq('room_id', room.id).eq('session_id', sessionId).then(() => {});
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
