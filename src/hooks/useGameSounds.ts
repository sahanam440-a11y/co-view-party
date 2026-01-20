import { useCallback, useRef, useState, useEffect } from 'react';

// Web Audio API-based sound effects for games
export const useGameSounds = () => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const [isMuted, setIsMuted] = useState(() => {
    const stored = localStorage.getItem('game-sounds-muted');
    return stored === 'true';
  });

  // Persist mute state
  useEffect(() => {
    localStorage.setItem('game-sounds-muted', String(isMuted));
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => !prev);
  }, []);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  // Dice roll sound - rapid clicking/rattling effect
  const playDiceRoll = useCallback(() => {
    if (isMuted) return;
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Create multiple short clicks to simulate dice rattling
    for (let i = 0; i < 8; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.frequency.value = 200 + Math.random() * 400;
      osc.type = 'square';
      
      const startTime = now + i * 0.08;
      gain.gain.setValueAtTime(0.15, startTime);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.05);
      
      osc.start(startTime);
      osc.stop(startTime + 0.05);
    }

    // Final dice land sound
    const finalOsc = ctx.createOscillator();
    const finalGain = ctx.createGain();
    finalOsc.connect(finalGain);
    finalGain.connect(ctx.destination);
    finalOsc.frequency.value = 150;
    finalOsc.type = 'triangle';
    finalGain.gain.setValueAtTime(0.3, now + 0.7);
    finalGain.gain.exponentialRampToValueAtTime(0.01, now + 0.9);
    finalOsc.start(now + 0.7);
    finalOsc.stop(now + 0.9);
  }, [getAudioContext, isMuted]);

  // Token move sound - soft pop
  const playTokenMove = useCallback(() => {
    if (isMuted) return;
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.1);
    osc.type = 'sine';
    
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    
    osc.start(now);
    osc.stop(now + 0.15);
  }, [getAudioContext, isMuted]);

  // Token capture sound - dramatic hit
  const playCapture = useCallback(() => {
    if (isMuted) return;
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Impact sound
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.frequency.setValueAtTime(300, now);
    osc1.frequency.exponentialRampToValueAtTime(50, now + 0.3);
    osc1.type = 'sawtooth';
    gain1.gain.setValueAtTime(0.4, now);
    gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    osc1.start(now);
    osc1.stop(now + 0.3);

    // Noise burst
    const bufferSize = ctx.sampleRate * 0.2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    const noiseGain = ctx.createGain();
    noise.buffer = buffer;
    noise.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseGain.gain.setValueAtTime(0.15, now);
    noise.start(now);
  }, [getAudioContext, isMuted]);

  // Victory fanfare
  const playVictory = useCallback(() => {
    if (isMuted) return;
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.frequency.value = freq;
      osc.type = 'triangle';
      
      const startTime = now + i * 0.15;
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.25, startTime + 0.05);
      gain.gain.setValueAtTime(0.25, startTime + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.5);
      
      osc.start(startTime);
      osc.stop(startTime + 0.5);
    });

    // Final chord
    const chordNotes = [523.25, 659.25, 783.99];
    chordNotes.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = 'sine';
      const startTime = now + 0.6;
      gain.gain.setValueAtTime(0.15, startTime);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.8);
      osc.start(startTime);
      osc.stop(startTime + 0.8);
    });
  }, [getAudioContext, isMuted]);

  // Six rolled - special sound
  const playSixRolled = useCallback(() => {
    if (isMuted) return;
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Ascending notes
    const notes = [400, 500, 600];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = 'sine';
      const startTime = now + i * 0.1;
      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.15);
      osc.start(startTime);
      osc.stop(startTime + 0.15);
    });
  }, [getAudioContext, isMuted]);

  return {
    playDiceRoll,
    playTokenMove,
    playCapture,
    playVictory,
    playSixRolled,
    isMuted,
    toggleMute,
  };
};
