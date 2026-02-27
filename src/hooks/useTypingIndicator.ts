import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface TypingUser {
  sessionId: string;
  userName: string;
  userColor: string;
}

export const useTypingIndicator = (
  roomId: string | undefined,
  sessionId: string,
  userName: string,
  userColor: string
) => {
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTypingRef = useRef(false);

  useEffect(() => {
    if (!roomId) return;

    const channel = supabase.channel(`typing:${roomId}`);
    channelRef.current = channel;

    channel
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (payload.sessionId === sessionId) return;

        setTypingUsers(prev => {
          const exists = prev.some(u => u.sessionId === payload.sessionId);
          if (payload.isTyping) {
            if (exists) return prev;
            return [...prev, { sessionId: payload.sessionId, userName: payload.userName, userColor: payload.userColor }];
          }
          return prev.filter(u => u.sessionId !== payload.sessionId);
        });

        // Auto-remove after 3s if no stop event received
        if (payload.isTyping) {
          setTimeout(() => {
            setTypingUsers(prev => prev.filter(u => u.sessionId !== payload.sessionId));
          }, 3000);
        }
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
      channelRef.current = null;
    };
  }, [roomId, sessionId]);

  const sendTyping = useCallback((isTyping: boolean) => {
    if (!channelRef.current) return;
    channelRef.current.send({
      type: 'broadcast',
      event: 'typing',
      payload: { sessionId, userName, userColor, isTyping },
    });
  }, [sessionId, userName, userColor]);

  const onTyping = useCallback(() => {
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      sendTyping(true);
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      sendTyping(false);
    }, 2000);
  }, [sendTyping]);

  const stopTyping = useCallback(() => {
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    if (isTypingRef.current) {
      isTypingRef.current = false;
      sendTyping(false);
    }
  }, [sendTyping]);

  return { typingUsers, onTyping, stopTyping };
};
