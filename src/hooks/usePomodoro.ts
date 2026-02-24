import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { PomodoroMode } from '@/components/pomodoro/PomodoroTimer';

interface PomodoroSession {
  id: string;
  room_id: string;
  session_id: string;
  user_name: string;
  focus_duration: number;
  break_duration: number;
  mode: PomodoroMode;
  started_at: string | null;
  cycles_completed: number;
}

export const usePomodoro = (roomId: string | undefined, sessionId: string, userName: string) => {
  const [pomodoroSession, setPomodoroSession] = useState<PomodoroSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCelebration, setShowCelebration] = useState(false);

  // Fetch or create pomodoro session
  useEffect(() => {
    if (!roomId || !sessionId || !userName) {
      setLoading(false);
      return;
    }

    const fetchOrCreateSession = async () => {
      setLoading(true);

      // Try to fetch existing session
      const { data: existing } = await supabase
        .from('pomodoro_sessions')
        .select('*')
        .eq('room_id', roomId)
        .eq('session_id', sessionId)
        .maybeSingle();

      if (existing) {
        setPomodoroSession(existing as PomodoroSession);
        setLoading(false);
        return;
      }

      // Create new session
      const { data: newSession, error } = await supabase
        .from('pomodoro_sessions')
        .insert({
          room_id: roomId,
          session_id: sessionId,
          user_name: userName,
          focus_duration: 25,
          break_duration: 5,
          mode: 'idle',
          started_at: null,
          cycles_completed: 0,
        })
        .select()
        .single();

      if (!error && newSession) {
        setPomodoroSession(newSession as PomodoroSession);
      }
      setLoading(false);
    };

    fetchOrCreateSession();
  }, [roomId, sessionId, userName]);

  // Real-time subscription
  useEffect(() => {
    if (!roomId || !sessionId) return;

    const channel = supabase
      .channel(`pomodoro-${roomId}-${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'pomodoro_sessions',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
            const updated = payload.new as PomodoroSession;
            if (updated.session_id === sessionId) {
              setPomodoroSession(updated);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, sessionId]);

  const updateMode = useCallback(
    async (mode: PomodoroMode, startedAt: Date | null) => {
      if (!pomodoroSession?.id) return;

      const { error } = await supabase
        .from('pomodoro_sessions')
        .update({
          mode,
          started_at: startedAt?.toISOString() || null,
        })
        .eq('id', pomodoroSession.id);

      if (!error) {
        setPomodoroSession((prev) =>
          prev ? { ...prev, mode, started_at: startedAt?.toISOString() || null } : null
        );
      }
    },
    [pomodoroSession?.id]
  );

  const completeCycle = useCallback(async () => {
    if (!pomodoroSession?.id) return;

    const newCount = pomodoroSession.cycles_completed + 1;

    const { error } = await supabase
      .from('pomodoro_sessions')
      .update({
        cycles_completed: newCount,
      })
      .eq('id', pomodoroSession.id);

    if (!error) {
      setPomodoroSession((prev) =>
        prev ? { ...prev, cycles_completed: newCount } : null
      );
      setShowCelebration(true);
    }
  }, [pomodoroSession?.id, pomodoroSession?.cycles_completed]);

  const updateSettings = useCallback(
    async (focusDuration: number, breakDuration: number) => {
      if (!pomodoroSession?.id) return;

      const { error } = await supabase
        .from('pomodoro_sessions')
        .update({
          focus_duration: focusDuration,
          break_duration: breakDuration,
        })
        .eq('id', pomodoroSession.id);

      if (!error) {
        setPomodoroSession((prev) =>
          prev
            ? { ...prev, focus_duration: focusDuration, break_duration: breakDuration }
            : null
        );
      }
    },
    [pomodoroSession?.id]
  );

  const closeCelebration = useCallback(() => {
    setShowCelebration(false);
  }, []);

  return {
    pomodoroSession,
    loading,
    showCelebration,
    updateMode,
    completeCycle,
    updateSettings,
    closeCelebration,
  };
};
