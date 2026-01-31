import { useRef, useCallback, useState } from 'react';

/**
 * Creates relaxing ambient lo-fi sounds using Web Audio API.
 * Generates soft, dreamy tones that loop continuously.
 */
export const useAmbientSound = () => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<{
    oscillators: OscillatorNode[];
    gains: GainNode[];
    lfo: OscillatorNode | null;
  }>({ oscillators: [], gains: [], lfo: null });
  const [isPlaying, setIsPlaying] = useState(false);

  const startAmbient = useCallback(() => {
    if (audioContextRef.current) return;

    const ctx = new AudioContext();
    audioContextRef.current = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.15;
    masterGain.connect(ctx.destination);

    // Create dreamy pad sounds - soft low frequencies
    const frequencies = [
      { freq: 110, type: 'sine' as OscillatorType },      // A2 - bass drone
      { freq: 165, type: 'sine' as OscillatorType },      // E3 - fifth
      { freq: 220, type: 'triangle' as OscillatorType },  // A3 - octave
      { freq: 277.18, type: 'sine' as OscillatorType },   // C#4 - major third
    ];

    const oscillators: OscillatorNode[] = [];
    const gains: GainNode[] = [];

    frequencies.forEach(({ freq, type }, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.value = freq;
      
      // Stagger volumes for depth
      gain.gain.value = 0.3 - (index * 0.05);
      
      osc.connect(gain);
      gain.connect(masterGain);
      
      osc.start();
      oscillators.push(osc);
      gains.push(gain);
    });

    // Create LFO for gentle pulsing effect
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.1; // Very slow pulse
    lfoGain.gain.value = 0.03;
    
    lfo.connect(lfoGain);
    gains.forEach(g => lfoGain.connect(g.gain));
    lfo.start();

    // Add a soft noise layer for texture (rain-like)
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * 0.02;
    }
    
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;
    
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 400;
    
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.4;
    
    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);
    noiseSource.start();

    nodesRef.current = { oscillators, gains, lfo };
    setIsPlaying(true);
  }, []);

  const stopAmbient = useCallback(() => {
    const ctx = audioContextRef.current;
    if (!ctx) return;

    const { oscillators, lfo } = nodesRef.current;
    
    // Fade out gracefully
    oscillators.forEach(osc => {
      try { osc.stop(); } catch {}
    });
    if (lfo) {
      try { lfo.stop(); } catch {}
    }

    ctx.close();
    audioContextRef.current = null;
    nodesRef.current = { oscillators: [], gains: [], lfo: null };
    setIsPlaying(false);
  }, []);

  const toggleAmbient = useCallback(() => {
    if (isPlaying) {
      stopAmbient();
    } else {
      startAmbient();
    }
  }, [isPlaying, startAmbient, stopAmbient]);

  return { isPlaying, toggleAmbient, startAmbient, stopAmbient };
};
