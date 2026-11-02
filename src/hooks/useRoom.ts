import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

type Room = Database['public']['Tables']['rooms']['Row'];
type Participant = Database['public']['Tables']['room_participants']['Row'];
type PlaylistItem = Database['public']['Tables']['playlist_items']['Row'];
type ChatMessage = Database['public']['Tables']['chat_messages']['Row'];

// Presence state tracked via Supabase Presence channel
export interface PresenceState {
  sessionId: string;
  userName: string;
  isHost: boolean;
  onlineAt: string;
}

// Each device reports its own clock setting (UTC offset + timezone id) so other
// participants can see that person's local phone time — derived from the device
// itself, not from any region lookup.
const deviceClockFields = () => ({
  device_tz_offset_minutes: new Date().getTimezoneOffset(),
  device_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
});

export const useRoom = (roomCode: string, sessionId: string, userName: string, userColor: string) => {
  const [room, setRoom] = useState<Room | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [playlist, setPlaylist] = useState<PlaylistItem[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isHost, setIsHost] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Real-time presence from Supabase Presence channel (instant, no DB polling needed)
  const [onlineSessionIds, setOnlineSessionIds] = useState<Set<string>>(new Set());
  const heartbeatIntervalRef = useRef<number | null>(null);
  const cleanupIntervalRef = useRef<number | null>(null);
  const presenceChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Fetch room data with retry for newly created rooms
  const fetchRoom = useCallback(async () => {
    if (!roomCode) return;
    
    // Retry up to 3 times with delay — the room row may still be propagating
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('code', roomCode)
        .maybeSingle();

      if (error) {
        console.error('[useRoom] fetchRoom error:', error.message);
        if (attempt < 2) {
          await new Promise(r => setTimeout(r, 800));
          continue;
        }
        setError('Failed to fetch room. Please try again.');
        return;
      }

      if (!data) {
        if (attempt < 2) {
          await new Promise(r => setTimeout(r, 800));
          continue;
        }
        setError('Room not found. The code may be incorrect or the room has expired.');
        return;
      }

      setRoom(data);
      setIsHost(data.host_id === sessionId);
      return;
    }
  }, [roomCode, sessionId]);

  // Fetch participants
  const fetchParticipants = useCallback(async () => {
    if (!room?.id) return;

    const { data } = await supabase
      .from('room_participants')
      .select('*')
      .eq('room_id', room.id)
      .order('joined_at', { ascending: true });

    if (data) setParticipants(data);
  }, [room?.id]);

  // Fetch playlist
  const fetchPlaylist = useCallback(async () => {
    if (!room?.id) return;

    const { data } = await supabase
      .from('playlist_items')
      .select('*')
      .eq('room_id', room.id)
      .order('position', { ascending: true });

    if (data) setPlaylist(data);
  }, [room?.id]);

  // Fetch messages
  const fetchMessages = useCallback(async () => {
    if (!room?.id) return;

    const { data } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('room_id', room.id)
      .order('created_at', { ascending: true })
      .limit(100);

    if (data) setMessages(data);
  }, [room?.id]);

  // Join room
  const joinRoom = useCallback(async () => {
    if (!room?.id || !sessionId || !userName) return;

    // Check if already joined
    const { data: existing } = await supabase
      .from('room_participants')
      .select('id')
      .eq('room_id', room.id)
      .eq('session_id', sessionId)
      .maybeSingle();

    if (existing) {
      // Already in the room — refresh last_seen_at so we show as online immediately
      await supabase
        .from('room_participants')
        .update({ last_seen_at: new Date().toISOString(), user_name: userName, ...deviceClockFields() })
        .eq('id', existing.id);
    } else {
      // Check participant limit for lovebirds rooms
      if (room.max_participants) {
        const { count } = await supabase
          .from('room_participants')
          .select('*', { count: 'exact', head: true })
          .eq('room_id', room.id);

        if (count && count >= room.max_participants) {
          setError('This room is full');
          return;
        }
      }

      await supabase.from('room_participants').insert({
        room_id: room.id,
        user_name: userName,
        user_color: userColor,
        session_id: sessionId,
        is_host: room.host_id === sessionId,
        last_seen_at: new Date().toISOString(),
        ...deviceClockFields(),
      });
    }

    // Immediately refetch participants so the UI shows everyone right away
    await fetchParticipants();
  }, [room?.id, sessionId, userName, userColor, room?.host_id, room?.max_participants, fetchParticipants]);

  // Broadcast channel for instant playback commands (faster than postgres_changes)
  const broadcastChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const [playbackCommand, setPlaybackCommand] = useState<{ state: string; position: number; ts: number } | null>(null);

  // Setup broadcast channel for instant playback sync
  useEffect(() => {
    if (!room?.id) return;

    const channel = supabase.channel(`playback-${room.id}`);
    
    channel
      .on('broadcast', { event: 'playback' }, ({ payload }) => {
        // Ignore our own broadcasts
        if (payload.senderId === sessionId) return;
        // Apply the command instantly
        setPlaybackCommand({ state: payload.state, position: payload.position, ts: Date.now() });
        // Also update room state locally for immediate UI response
        setRoom(prev => prev ? { ...prev, playback_state: payload.state, playback_position: payload.position, last_sync_at: new Date().toISOString(), ...(payload.videoUrl !== undefined ? { current_video_url: payload.videoUrl } : {}), ...(payload.videoTitle !== undefined ? { current_video_title: payload.videoTitle } : {}) } : prev);
      })
      .subscribe();

    broadcastChannelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
      broadcastChannelRef.current = null;
    };
  }, [room?.id, sessionId]);

  // Update playback state - allow all participants to control
  const updatePlayback = useCallback(async (state: string, position: number, videoUrl?: string, videoTitle?: string) => {
    if (!room?.id) return;

    // 1. Broadcast instantly to all connected clients (sub-100ms delivery)
    broadcastChannelRef.current?.send({
      type: 'broadcast',
      event: 'playback',
      payload: { state, position, videoUrl, videoTitle, senderId: sessionId },
    });

    // 2. Persist to DB (fallback for clients who missed the broadcast)
    const updates: Partial<Room> = {
      playback_state: state,
      playback_position: position,
      last_sync_at: new Date().toISOString(),
    };

    if (videoUrl !== undefined) updates.current_video_url = videoUrl;
    if (videoTitle !== undefined) updates.current_video_title = videoTitle;

    await supabase
      .from('rooms')
      .update(updates)
      .eq('id', room.id);
  }, [room?.id, sessionId]);

  // Send message
  const sendMessage = useCallback(async (message: string, isReaction = false) => {
    if (!room?.id || !userName) return;

    await supabase.from('chat_messages').insert({
      room_id: room.id,
      user_name: userName,
      user_color: userColor,
      message,
      is_reaction: isReaction,
      session_id: sessionId,
    });
  }, [room?.id, userName, userColor, sessionId]);

  // Delete message - hard delete (completely removes message for everyone)
  const deleteMessage = useCallback(async (messageId: string) => {
    if (!room?.id || !sessionId) return;

    const { error } = await supabase
      .from('chat_messages')
      .delete()
      .eq('id', messageId)
      .eq('session_id', sessionId);

    if (error) {
      console.error('Failed to delete message:', error);
      return;
    }

    setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
  }, [room?.id, sessionId]);

  // Edit message - update message text
  const editMessage = useCallback(async (messageId: string, newText: string) => {
    if (!room?.id || !sessionId) return;

    const { error } = await supabase
      .from('chat_messages')
      .update({ message: newText })
      .eq('id', messageId)
      .eq('session_id', sessionId);

    if (error) {
      console.error('Failed to edit message:', error);
      return;
    }

    setMessages((prev) => prev.map((msg) => 
      msg.id === messageId ? { ...msg, message: newText } : msg
    ));
  }, [room?.id, sessionId]);

  // Add to playlist
  const addToPlaylist = useCallback(async (videoUrl: string, videoTitle: string, videoThumbnail?: string) => {
    if (!room?.id) throw new Error('The room is still loading. Please try again.');
    if (!userName) throw new Error('Enter your name before adding a video.');

    const { data: lastItem, error: positionError } = await supabase
      .from('playlist_items')
      .select('position')
      .eq('room_id', room.id)
      .order('position', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (positionError) throw new Error('Could not load the playlist order. Please try again.');

    const { data: insertedItem, error } = await supabase.from('playlist_items').insert({
      room_id: room.id,
      video_url: videoUrl,
      video_title: videoTitle,
      video_thumbnail: videoThumbnail || null,
      added_by: userName,
      position: (lastItem?.position ?? -1) + 1,
    }).select('*').single();

    if (error) {
      console.error('Failed to add playlist item:', error);
      throw new Error('Could not add this video. Please try again.');
    }

    setPlaylist((current) => current.some((item) => item.id === insertedItem.id)
      ? current
      : [...current, insertedItem].sort((a, b) => a.position - b.position));
  }, [room?.id, userName]);

  // Remove from playlist
  const removeFromPlaylist = useCallback(async (itemId: string) => {
    if (!room?.id) return;

    const { error } = await supabase.from('playlist_items').delete().eq('id', itemId);

    if (error) {
      console.error('Failed to remove playlist item:', error);
      return;
    }

    setPlaylist((prev) => prev.filter((p) => p.id !== itemId));
    fetchPlaylist();
  }, [room?.id, fetchPlaylist]);

  // Initial load
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await fetchRoom();
      setLoading(false);
    };
    init();
  }, [fetchRoom]);

  // Fetch data when room is loaded
  useEffect(() => {
    if (room?.id) {
      fetchParticipants();
      fetchPlaylist();
      fetchMessages();
    }
  }, [room?.id, fetchParticipants, fetchPlaylist, fetchMessages]);

  // Join room when userName becomes available (separate effect to avoid re-fetching data)
  useEffect(() => {
    if (room?.id && userName && sessionId) {
      joinRoom();
    }
  }, [room?.id, userName, sessionId, joinRoom]);

  // ── Supabase Presence Channel ──
  // This gives instant online/offline status for all users in the room
  // without relying on DB heartbeat polling alone.
  useEffect(() => {
    if (!room?.id || !sessionId || !userName) return;

    const channel = supabase.channel(`presence-${room.id}`, {
      config: { presence: { key: sessionId } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const ids = new Set<string>();
        Object.keys(state).forEach((key) => {
          ids.add(key);
        });
        setOnlineSessionIds(ids);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        setOnlineSessionIds((prev) => {
          const next = new Set(prev);
          next.add(key);
          return next;
        });
      })
      .on('presence', { event: 'leave' }, ({ key }) => {
        setOnlineSessionIds((prev) => {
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
    if (!room?.id) return;

    const roomChannel = supabase
      .channel(`room-${room.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${room.id}` }, (payload) => {
        if (payload.eventType === 'UPDATE') {
          setRoom(payload.new as Room);
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'room_participants', filter: `room_id=eq.${room.id}` }, (payload) => {
        const newParticipant = payload.new as Participant;
        if (newParticipant.session_id !== sessionId) {
          const label = newParticipant.is_host
            ? `👑 Host ${newParticipant.user_name} joined the room`
            : `${newParticipant.user_name} joined the room`;
          toast.success(label, {
            duration: 3000,
            icon: newParticipant.is_host ? '👑' : '👋',
          });
        }
        setParticipants(prev => {
          // Avoid duplicates
          if (prev.some(p => p.id === newParticipant.id)) return prev;
          return [...prev, newParticipant];
        });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'room_participants', filter: `room_id=eq.${room.id}` }, (payload) => {
        const leftParticipant = payload.old as Participant;
        const name = leftParticipant.user_name || 'Someone';
        if (leftParticipant.session_id && leftParticipant.session_id !== sessionId) {
          const isHostLeaving = leftParticipant.is_host;
          toast(isHostLeaving ? `👑 Host ${name} left the room` : `${name} left the room`, {
            duration: isHostLeaving ? 5000 : 3000,
            icon: isHostLeaving ? '👑' : '👋',
            description: isHostLeaving
              ? 'The host has disconnected'
              : 'Playback continues uninterrupted',
          });
        }
        setParticipants(prev => prev.filter(p => p.id !== leftParticipant.id));
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'room_participants', filter: `room_id=eq.${room.id}` }, (payload) => {
        const updatedParticipant = payload.new as Participant;
        setParticipants(prev => prev.map(p => p.id === updatedParticipant.id ? updatedParticipant : p));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'playlist_items', filter: `room_id=eq.${room.id}` }, () => {
        fetchPlaylist();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `room_id=eq.${room.id}` }, (payload) => {
        setMessages(prev => [...prev, payload.new as ChatMessage]);
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'chat_messages', filter: `room_id=eq.${room.id}` }, (payload) => {
        setMessages(prev => prev.filter(msg => msg.id !== (payload.old as ChatMessage).id));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(roomChannel);
    };
  }, [room?.id, fetchPlaylist, sessionId]);

  // Heartbeat: update last_seen_at every 10 seconds
  // Also refetch participants periodically to keep the list accurate
  useEffect(() => {
    if (!room?.id || !sessionId) return;

    const sendHeartbeat = async () => {
      await supabase
        .from('room_participants')
        .update({ last_seen_at: new Date().toISOString(), ...deviceClockFields() })
        .eq('room_id', room.id)
        .eq('session_id', sessionId);
    };

    sendHeartbeat();

    heartbeatIntervalRef.current = window.setInterval(sendHeartbeat, 10_000);

    // Periodic refetch as fallback for any missed realtime events
    const refetchInterval = window.setInterval(() => {
      fetchParticipants();
    }, 15_000);

    return () => {
      if (heartbeatIntervalRef.current) {
        window.clearInterval(heartbeatIntervalRef.current);
        heartbeatIntervalRef.current = null;
      }
      window.clearInterval(refetchInterval);
    };
  }, [room?.id, sessionId, fetchParticipants]);

  // Cleanup stale participants every 15 seconds (removes anyone not seen in 30s)
  useEffect(() => {
    if (!room?.id) return;

    const cleanupStale = async () => {
      await supabase.rpc('cleanup_stale_participants', { p_room_id: room.id });
    };

    cleanupStale();

    cleanupIntervalRef.current = window.setInterval(cleanupStale, 15_000);

    return () => {
      if (cleanupIntervalRef.current) {
        window.clearInterval(cleanupIntervalRef.current);
        cleanupIntervalRef.current = null;
      }
    };
  }, [room?.id]);

  // Remove own participant row on tab close / navigation away
  useEffect(() => {
    if (!room?.id || !sessionId) return;

    const handleBeforeUnload = () => {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/room_participants?room_id=eq.${room.id}&session_id=eq.${sessionId}`;
      const headers = {
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      };

      fetch(url, {
        method: 'DELETE',
        headers,
        keepalive: true,
      }).catch(() => {});
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      supabase
        .from('room_participants')
        .delete()
        .eq('room_id', room.id)
        .eq('session_id', sessionId)
        .then(() => {});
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
    playbackCommand,
    updatePlayback,
    sendMessage,
    deleteMessage,
    editMessage,
    addToPlaylist,
    removeFromPlaylist,
  };
};
