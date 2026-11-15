import { LocalAudioTrack } from 'livekit-client';
import { SoundTouchNode } from '@soundtouchjs/audio-worklet';
import processorUrl from '@soundtouchjs/audio-worklet/processor?url';

export const VOICE_STYLES = [
  { id: 'natural', label: 'Natural', semitones: 0 },
  { id: 'soft', label: 'Soft', semitones: 1 },
  { id: 'sweet', label: 'Sweet', semitones: 2 },
  { id: 'bright', label: 'Bright', semitones: 4 },
] as const;

export type VoiceStyle = (typeof VOICE_STYLES)[number]['id'];

export const isAhensNamed = (name: string): boolean => /ahens/i.test(name.trim());

export const getVoiceStyleSemitones = (style: VoiceStyle): number =>
  VOICE_STYLES.find((voiceStyle) => voiceStyle.id === style)?.semitones ?? 0;

export const supportsVoiceEffects = (): boolean =>
  typeof window !== 'undefined' &&
  typeof AudioContext !== 'undefined' &&
  'audioWorklet' in AudioContext.prototype &&
  !!navigator.mediaDevices?.getUserMedia;

export interface VoiceEffectPipeline {
  audioContext: AudioContext;
  inputStream: MediaStream;
  localTrack: LocalAudioTrack;
  pitchNode: SoundTouchNode;
  dispose: () => Promise<void>;
}

export const createVoiceEffectPipeline = async (style: VoiceStyle): Promise<VoiceEffectPipeline> => {
  if (!supportsVoiceEffects()) {
    throw new Error('Voice effects are not supported by this browser.');
  }

  const inputStream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
      channelCount: 1,
      sampleRate: 48000,
    },
  });

  let audioContext: AudioContext | null = null;
  let localTrack: LocalAudioTrack | null = null;

  try {
    audioContext = new AudioContext();
    await audioContext.resume();
    await SoundTouchNode.register(audioContext, processorUrl);

    const source = audioContext.createMediaStreamSource(inputStream);
    const pitchNode = new SoundTouchNode({ context: audioContext, outputChannelCount: 1 });
    const destination = audioContext.createMediaStreamDestination();
    pitchNode.pitchSemitones.value = getVoiceStyleSemitones(style);
    source.connect(pitchNode);
    pitchNode.connect(destination);

    const processedTrack = destination.stream.getAudioTracks()[0];
    if (!processedTrack) throw new Error('Could not create processed microphone audio.');

    localTrack = new LocalAudioTrack(processedTrack, undefined, true, audioContext);

    const dispose = async () => {
      localTrack?.stop();
      inputStream.getTracks().forEach((track) => track.stop());
      if (audioContext && audioContext.state !== 'closed') await audioContext.close();
    };

    return { audioContext, inputStream, localTrack, pitchNode, dispose };
  } catch (error) {
    inputStream.getTracks().forEach((track) => track.stop());
    if (localTrack) localTrack.stop();
    if (audioContext && audioContext.state !== 'closed') await audioContext.close();
    throw error;
  }
};