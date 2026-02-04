import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Room,
  RoomEvent,
  Track,
  RemoteParticipant,
  RemoteTrackPublication,
  LocalTrackPublication,
  ConnectionState,
  ConnectionQuality,
  VideoPresets,
  createLocalTracks,
  LocalVideoTrack,
  LocalAudioTrack,
} from 'livekit-client';
import { supabase } from '@/integrations/supabase/client';

export type NetworkQuality = 'excellent' | 'good' | 'poor' | 'unknown';

export interface VideoParticipant {
  identity: string;
  name: string;
  isSpeaking: boolean;
  isMuted: boolean;
  isVideoEnabled: boolean;
  audioLevel: number;
  connectionQuality: NetworkQuality;
  videoTrack: RemoteTrackPublication | LocalTrackPublication | null;
}

interface UseVideoCallOptions {
  roomCode: string;
  userName: string;
  sessionId: string;
}

const mapConnectionQuality = (quality: ConnectionQuality): NetworkQuality => {
  switch (quality) {
    case ConnectionQuality.Excellent:
      return 'excellent';
    case ConnectionQuality.Good:
      return 'good';
    case ConnectionQuality.Poor:
    case ConnectionQuality.Lost:
      return 'poor';
    default:
      return 'unknown';
  }
};

export const useVideoCall = ({ roomCode, userName, sessionId }: UseVideoCallOptions) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [participants, setParticipants] = useState<VideoParticipant[]>([]);
  const [networkQuality, setNetworkQuality] = useState<NetworkQuality>('unknown');
  
  const roomRef = useRef<Room | null>(null);
  const localVideoTrackRef = useRef<LocalVideoTrack | null>(null);
  const localAudioTrackRef = useRef<LocalAudioTrack | null>(null);

  // Update participants list
  const updateParticipants = useCallback(() => {
    if (!roomRef.current) return;

    const room = roomRef.current;
    const allParticipants: VideoParticipant[] = [];

    // Add local participant
    const localParticipant = room.localParticipant;
    if (localParticipant) {
      const audioTrack = localParticipant.getTrackPublication(Track.Source.Microphone);
      const videoTrack = localParticipant.getTrackPublication(Track.Source.Camera);
      const quality = mapConnectionQuality(localParticipant.connectionQuality);
      setNetworkQuality(quality);
      
      allParticipants.push({
        identity: localParticipant.identity,
        name: localParticipant.name || localParticipant.identity,
        isSpeaking: localParticipant.isSpeaking,
        isMuted: audioTrack?.isMuted ?? true,
        isVideoEnabled: videoTrack?.isMuted === false,
        audioLevel: localParticipant.audioLevel,
        connectionQuality: quality,
        videoTrack: videoTrack || null,
      });
    }

    // Add remote participants
    room.remoteParticipants.forEach((participant: RemoteParticipant) => {
      const audioTrack = participant.getTrackPublication(Track.Source.Microphone);
      const videoTrack = participant.getTrackPublication(Track.Source.Camera);
      allParticipants.push({
        identity: participant.identity,
        name: participant.name || participant.identity,
        isSpeaking: participant.isSpeaking,
        isMuted: audioTrack?.isMuted ?? true,
        isVideoEnabled: videoTrack?.isMuted === false,
        audioLevel: participant.audioLevel,
        connectionQuality: mapConnectionQuality(participant.connectionQuality),
        videoTrack: videoTrack || null,
      });
    });

    setParticipants(allParticipants);
  }, []);

  // Connect to video call
  const connect = useCallback(async () => {
    if (!roomCode || !userName || !sessionId) return;
    if (roomRef.current?.state === ConnectionState.Connected) return;

    setIsConnecting(true);
    setError(null);

    try {
      // Get token from edge function
      const { data, error: fnError } = await supabase.functions.invoke('livekit-token', {
        body: { roomCode, userName, sessionId },
      });

      if (fnError || !data?.token) {
        throw new Error(fnError?.message || 'Failed to get video call token');
      }

      // Create room with optimized settings for video
      const room = new Room({
        adaptiveStream: true,
        dynacast: true,
        videoCaptureDefaults: {
          resolution: VideoPresets.h540.resolution,
          facingMode: 'user',
        },
        audioCaptureDefaults: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        disconnectOnPageLeave: true,
        stopLocalTrackOnUnpublish: true,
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

      room.on(RoomEvent.ParticipantConnected, updateParticipants);
      room.on(RoomEvent.ParticipantDisconnected, updateParticipants);

      room.on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind === Track.Kind.Audio) {
          const audioElement = track.attach();
          document.body.appendChild(audioElement);
        }
        updateParticipants();
      });

      room.on(RoomEvent.TrackUnsubscribed, (track) => {
        track.detach().forEach((el) => el.remove());
        updateParticipants();
      });

      room.on(RoomEvent.TrackMuted, updateParticipants);
      room.on(RoomEvent.TrackUnmuted, updateParticipants);
      room.on(RoomEvent.ActiveSpeakersChanged, updateParticipants);
      room.on(RoomEvent.ConnectionQualityChanged, updateParticipants);

      room.on(RoomEvent.Reconnecting, () => {
        console.log('Video call reconnecting...');
        setNetworkQuality('poor');
      });

      room.on(RoomEvent.Reconnected, () => {
        console.log('Video call reconnected');
        updateParticipants();
      });

      // Connect to the room
      await room.connect(data.url, data.token);

      // Create and publish local tracks
      const tracks = await createLocalTracks({
        audio: true,
        video: true,
      });

      for (const track of tracks) {
        if (track.kind === Track.Kind.Video) {
          localVideoTrackRef.current = track as LocalVideoTrack;
          await room.localParticipant.publishTrack(track);
        } else if (track.kind === Track.Kind.Audio) {
          localAudioTrackRef.current = track as LocalAudioTrack;
          await room.localParticipant.publishTrack(track);
          // Start muted
          await room.localParticipant.setMicrophoneEnabled(false);
          setIsMuted(true);
        }
      }

      setIsVideoEnabled(true);
      updateParticipants();

    } catch (err) {
      console.error('Video call connection error:', err);
      setError(err instanceof Error ? err.message : 'Failed to connect to video call');
      setIsConnecting(false);
    }
  }, [roomCode, userName, sessionId, updateParticipants]);

  // Disconnect from video call
  const disconnect = useCallback(async () => {
    if (localVideoTrackRef.current) {
      localVideoTrackRef.current.stop();
      localVideoTrackRef.current = null;
    }
    if (localAudioTrackRef.current) {
      localAudioTrackRef.current.stop();
      localAudioTrackRef.current = null;
    }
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

  // Toggle video
  const toggleVideo = useCallback(async () => {
    if (!roomRef.current?.localParticipant) return;
    const newEnabled = !isVideoEnabled;
    await roomRef.current.localParticipant.setCameraEnabled(newEnabled);
    setIsVideoEnabled(newEnabled);
  }, [isVideoEnabled]);

  // Start audio context
  const startAudio = useCallback(async () => {
    if (roomRef.current && !roomRef.current.canPlaybackAudio) {
      await roomRef.current.startAudio();
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (localVideoTrackRef.current) {
        localVideoTrackRef.current.stop();
      }
      if (localAudioTrackRef.current) {
        localAudioTrackRef.current.stop();
      }
      if (roomRef.current) {
        roomRef.current.disconnect();
      }
    };
  }, []);

  return {
    isConnected,
    isConnecting,
    isMuted,
    isVideoEnabled,
    error,
    participants,
    networkQuality,
    connect,
    disconnect,
    toggleMute,
    toggleVideo,
    startAudio,
  };
};
