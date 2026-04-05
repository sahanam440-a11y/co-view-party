import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface ReactionData {
  emoji: string;
  count: number;
  users: string[];
  hasReacted: boolean; // whether current session reacted with this emoji
}

export interface MessageReactions {
  [messageId: string]: ReactionData[];
}

export const useMessageReactions = (roomId: string | undefined, sessionId: string) => {
  const [reactions, setReactions] = useState<MessageReactions>({});

  // Fetch all reactions for the room's messages
  const fetchReactions = useCallback(async () => {
    if (!roomId) return;

    const { data: messages } = await supabase
      .from('chat_messages')
      .select('id')
      .eq('room_id', roomId);

    if (!messages?.length) return;

    const messageIds = messages.map(m => m.id);

    const { data } = await supabase
      .from('message_reactions')
      .select('*')
      .in('message_id', messageIds);

    if (data) {
      const grouped: MessageReactions = {};
      for (const r of data) {
        if (!grouped[r.message_id]) grouped[r.message_id] = [];
        const existing = grouped[r.message_id].find(e => e.emoji === r.emoji);
        if (existing) {
          existing.count++;
          existing.users.push(r.user_name);
          if (r.session_id === sessionId) existing.hasReacted = true;
        } else {
          grouped[r.message_id].push({
            emoji: r.emoji,
            count: 1,
            users: [r.user_name],
            hasReacted: r.session_id === sessionId,
          });
        }
      }
      setReactions(grouped);
    }
  }, [roomId, sessionId]);

  useEffect(() => {
    fetchReactions();
  }, [fetchReactions]);

  // Real-time subscription
  useEffect(() => {
    if (!roomId) return;

    const channel = supabase
      .channel(`reactions-${roomId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'message_reactions' }, () => {
        fetchReactions();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, fetchReactions]);

  const toggleReaction = useCallback(async (messageId: string, emoji: string, userName: string) => {
    // Check if already reacted
    const { data: existing } = await supabase
      .from('message_reactions')
      .select('id')
      .eq('message_id', messageId)
      .eq('emoji', emoji)
      .eq('session_id', sessionId)
      .maybeSingle();

    if (existing) {
      await supabase.from('message_reactions').delete().eq('id', existing.id);
    } else {
      await supabase.from('message_reactions').insert({
        message_id: messageId,
        emoji,
        session_id: sessionId,
        user_name: userName,
      });
    }
  }, [sessionId]);

  const getReactions = useCallback((messageId: string): ReactionData[] => {
    return reactions[messageId] || [];
  }, [reactions]);

  return { getReactions, toggleReaction };
};
