import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Room,
  RoomEvent,
  Track,
  RemoteParticipant,
  ConnectionState,
} from 'livekit-client';
import { supabase } from '@/integrations/supabase/client';

export interface VoiceParticipant {
  identity: string;
  name: string;
  isSpeaking: boolean;
  isMuted: boolean;
  audioLevel: number;
}

interface UseVoiceChatOptions {
  roomCode: string;
  userName: string;
  sessionId: string;
  enabled: boolean;
}

export const useVoiceChat = ({ roomCode, userName, sessionId, enabled }: UseVoiceChatOptions) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(true); // Start muted by default
  const [error, setError] = useState<string | null>(null);
  const [participants, setParticipants] = useState<VoiceParticipant[]>([]);
  
  const roomRef = useRef<Room | null>(null);

  // Update participants list
  const updateParticipants = useCallback(() => {
    if (!roomRef.current) return;

    const room = roomRef.current;
    const allParticipants: VoiceParticipant[] = [];

    // Add local participant
    const localParticipant = room.localParticipant;
    if (localParticipant) {
      const audioTrack = localParticipant.getTrackPublication(Track.Source.Microphone);
      allParticipants.push({
        identity: localParticipant.identity,
        name: localParticipant.name || localParticipant.identity,
        isSpeaking: localParticipant.isSpeaking,
        isMuted: audioTrack?.isMuted ?? true,
        audioLevel: localParticipant.audioLevel,
      });
    }

    // Add remote participants
    room.remoteParticipants.forEach((participant: RemoteParticipant) => {
      const audioTrack = participant.getTrackPublication(Track.Source.Microphone);
      allParticipants.push({
        identity: participant.identity,
        name: participant.name || participant.identity,
        isSpeaking: participant.isSpeaking,
        isMuted: audioTrack?.isMuted ?? true,
        audioLevel: participant.audioLevel,
      });
    });

    setParticipants(allParticipants);
  }, []);

  // Connect to voice chat
  const connect = useCallback(async () => {
    if (!enabled || !roomCode || !userName || !sessionId) return;
    if (roomRef.current?.state === ConnectionState.Connected) return;

    setIsConnecting(true);
    setError(null);

    try {
      // Get token from edge function
      const { data, error: fnError } = await supabase.functions.invoke('livekit-token', {
        body: { roomCode, userName, sessionId },
      });

      if (fnError || !data?.token) {
        throw new Error(fnError?.message || 'Failed to get voice chat token');
      }

      // Create and connect room
      const room = new Room({
        adaptiveStream: true,
        dynacast: true,
        audioCaptureDefaults: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      roomRef.current = room;

      // Set up event listeners
      room.on(RoomEvent.Connected, () => {
        setIsConnected(true);
        setIsConnecting(false);
        updateParticipants();
      });

      room.on(RoomEvent.Disconnected, () => {
        setIsConnected(false);
        setParticipants([]);
      });

      room.on(RoomEvent.ParticipantConnected, () => {
        updateParticipants();
      });

      room.on(RoomEvent.ParticipantDisconnected, () => {
        updateParticipants();
      });

      room.on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind === Track.Kind.Audio) {
          // Attach audio to play
          const audioElement = track.attach();
          document.body.appendChild(audioElement);
        }
        updateParticipants();
      });

      room.on(RoomEvent.TrackUnsubscribed, (track) => {
        track.detach().forEach((el) => el.remove());
        updateParticipants();
      });

      room.on(RoomEvent.TrackMuted, () => {
        updateParticipants();
      });

      room.on(RoomEvent.TrackUnmuted, () => {
        updateParticipants();
      });

      room.on(RoomEvent.ActiveSpeakersChanged, () => {
        updateParticipants();
      });

      room.on(RoomEvent.AudioPlaybackStatusChanged, () => {
        if (!room.canPlaybackAudio) {
          // Audio playback is blocked, user needs to interact
          console.log('Audio playback requires user interaction');
        }
      });

      // Connect to the room
      await room.connect(data.url, data.token);

      // Enable microphone but start muted
      await room.localParticipant.setMicrophoneEnabled(true);
      await room.localParticipant.setMicrophoneEnabled(false);
      setIsMuted(true);

    } catch (err) {
      console.error('Voice chat connection error:', err);
      setError(err instanceof Error ? err.message : 'Failed to connect to voice chat');
      setIsConnecting(false);
    }
  }, [enabled, roomCode, userName, sessionId, updateParticipants]);

  // Disconnect from voice chat
  const disconnect = useCallback(async () => {
    if (roomRef.current) {
      await roomRef.current.disconnect();
      roomRef.current = null;
    }
    setIsConnected(false);
    setParticipants([]);
  }, []);

  // Toggle mute
  const toggleMute = useCallback(async () => {
    if (!roomRef.current?.localParticipant) return;

    const newMuted = !isMuted;
    await roomRef.current.localParticipant.setMicrophoneEnabled(!newMuted);
    setIsMuted(newMuted);
  }, [isMuted]);

  // Start audio context (required for some browsers)
  const startAudio = useCallback(async () => {
    if (roomRef.current && !roomRef.current.canPlaybackAudio) {
      await roomRef.current.startAudio();
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (roomRef.current) {
        roomRef.current.disconnect();
      }
    };
  }, []);

  return {
    isConnected,
    isConnecting,
    isMuted,
    error,
    participants,
    connect,
    disconnect,
    toggleMute,
    startAudio,
  };
};
