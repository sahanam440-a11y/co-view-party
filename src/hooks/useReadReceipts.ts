import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface ReadReceiptData {
  sessionId: string;
  userName: string;
  userColor: string;
  lastReadMessageId: string;
}

export const useReadReceipts = (
  roomId: string | undefined,
  sessionId: string,
  userName: string,
  userColor: string
) => {
  const [readReceipts, setReadReceipts] = useState<Map<string, ReadReceiptData>>(new Map());
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    if (!roomId) return;

    const channel = supabase.channel(`read-receipts:${roomId}`, {
      config: { presence: { key: sessionId } },
    });
    channelRef.current = channel;

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<ReadReceiptData>();
        const newMap = new Map<string, ReadReceiptData>();
        for (const key in state) {
          const entries = state[key];
          if (entries && entries.length > 0) {
            const entry = entries[0] as unknown as ReadReceiptData;
            if (entry.sessionId !== sessionId) {
              newMap.set(entry.sessionId, entry);
            }
          }
        }
        setReadReceipts(newMap);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            sessionId,
            userName,
            userColor,
            lastReadMessageId: '',
          });
        }
      });

    return () => {
      channel.unsubscribe();
      channelRef.current = null;
    };
  }, [roomId, sessionId, userName, userColor]);

  const markAsRead = useCallback((messageId: string) => {
    if (!channelRef.current) return;
    channelRef.current.track({
      sessionId,
      userName,
      userColor,
      lastReadMessageId: messageId,
    });
  }, [sessionId, userName, userColor]);

  // Get who has read up to a specific message
  const getReadBy = useCallback((messageId: string, allMessageIds: string[]): ReadReceiptData[] => {
    const msgIndex = allMessageIds.indexOf(messageId);
    if (msgIndex === -1) return [];
    
    const readers: ReadReceiptData[] = [];
    readReceipts.forEach((receipt) => {
      const readIndex = allMessageIds.indexOf(receipt.lastReadMessageId);
      if (readIndex >= msgIndex) {
        readers.push(receipt);
      }
    });
    return readers;
  }, [readReceipts]);

  return { readReceipts, markAsRead, getReadBy };
};
