import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, RotateCcw, Coffee, Brain, Settings2, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { usePomodoroSounds } from '@/hooks/usePomodoroSounds';

export type PomodoroMode = 'idle' | 'focus' | 'break';

interface PomodoroTimerProps {
  focusDuration: number; // minutes
  breakDuration: number; // minutes
  mode: PomodoroMode;
  startedAt: Date | null;
  cyclesCompleted: number;
  onModeChange: (mode: PomodoroMode, startedAt: Date | null) => void;
  onCycleComplete: () => void;
  onSettingsChange: (focus: number, breakDur: number) => void;
}

export const PomodoroTimer = ({
  focusDuration,
  breakDuration,
  mode,
  startedAt,
  cyclesCompleted,
  onModeChange,
  onCycleComplete,
  onSettingsChange,
}: PomodoroTimerProps) => {
  const [timeRemaining, setTimeRemaining] = useState(focusDuration * 60);
  const [localFocus, setLocalFocus] = useState(focusDuration);
  const [localBreak, setLocalBreak] = useState(breakDuration);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const hasPlayedWarning = useRef(false);
  
  const { playFocusComplete, playBreakComplete, playTimerStart, playWarningBeep } = usePomodoroSounds();

  const totalSeconds = (mode === 'break' ? breakDuration : focusDuration) * 60;
  const progress = ((totalSeconds - timeRemaining) / totalSeconds) * 100;

  // Calculate time remaining based on startedAt
  useEffect(() => {
    if (mode === 'idle') {
      setTimeRemaining(focusDuration * 60);
      hasPlayedWarning.current = false;
      return;
    }

    if (!startedAt) return;

    const duration = (mode === 'break' ? breakDuration : focusDuration) * 60;
    
    const updateTime = () => {
      const elapsed = Math.floor((Date.now() - startedAt.getTime()) / 1000);
      const remaining = Math.max(0, duration - elapsed);
      setTimeRemaining(remaining);

      // Play warning beep at 1 minute remaining (only once)
      if (soundEnabled && remaining === 60 && !hasPlayedWarning.current) {
        playWarningBeep();
        hasPlayedWarning.current = true;
      }

      if (remaining === 0) {
        // Timer completed - play appropriate sound
        if (mode === 'focus') {
          if (soundEnabled) playFocusComplete();
          onCycleComplete();
          // Auto-switch to break
          onModeChange('break', new Date());
        } else if (mode === 'break') {
          if (soundEnabled) playBreakComplete();
          // Break complete, go back to idle
          onModeChange('idle', null);
        }
        hasPlayedWarning.current = false;
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [mode, startedAt, focusDuration, breakDuration, onModeChange, onCycleComplete, soundEnabled, playFocusComplete, playBreakComplete, playWarningBeep]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartFocus = useCallback(() => {
    if (soundEnabled) playTimerStart();
    onModeChange('focus', new Date());
  }, [onModeChange, soundEnabled, playTimerStart]);

  const handleStartBreak = useCallback(() => {
    if (soundEnabled) playTimerStart();
    onModeChange('break', new Date());
  }, [onModeChange, soundEnabled, playTimerStart]);

  const handlePause = useCallback(() => {
    onModeChange('idle', null);
  }, [onModeChange]);

  const handleReset = useCallback(() => {
    onModeChange('idle', null);
    setTimeRemaining(focusDuration * 60);
  }, [onModeChange, focusDuration]);

  const handleSaveSettings = () => {
    onSettingsChange(localFocus, localBreak);
  };

  const getModeColor = () => {
    switch (mode) {
      case 'focus':
        return 'text-primary';
      case 'break':
        return 'text-green-400';
      default:
        return 'text-muted-foreground';
    }
  };

  const getModeLabel = () => {
    switch (mode) {
      case 'focus':
        return 'Focus Time';
      case 'break':
        return 'Break Time';
      default:
        return 'Ready to Focus';
    }
  };

  return (
    <div className="relative glass-premium ring-luxe border border-white/10 rounded-2xl p-5 space-y-4 overflow-hidden shadow-[0_20px_60px_-25px_hsl(var(--aura-primary)/0.4)]">
      <div className="pointer-events-none absolute inset-0 opacity-50 bg-[radial-gradient(circle_at_50%_-10%,hsl(var(--aura-primary)/0.18),transparent_60%)]" />
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {mode === 'focus' ? (
            <Brain className="h-5 w-5 text-primary animate-pulse" />
          ) : mode === 'break' ? (
            <Coffee className="h-5 w-5 text-green-400" />
          ) : (
            <Brain className="h-5 w-5 text-muted-foreground" />
          )}
          <span className={`font-medium ${getModeColor()}`}>{getModeLabel()}</span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Sound Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-primary" />
            ) : (
              <VolumeX className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>
          
          {/* Cycles Badge */}
          <div className="flex items-center gap-1 bg-primary/20 text-primary px-2 py-0.5 rounded-full text-xs font-medium">
            🔥 {cyclesCompleted}
          </div>
          
          {/* Settings */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" disabled={mode !== 'idle'}>
                <Settings2 className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64" align="end">
              <div className="space-y-4">
                <h4 className="font-medium text-sm">Timer Settings</h4>
                
                <div className="space-y-2">
                  <Label className="text-xs">Focus: {localFocus} min</Label>
                  <Slider
                    value={[localFocus]}
                    onValueChange={([v]) => setLocalFocus(v)}
                    min={5}
                    max={90}
                    step={5}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-xs">Break: {localBreak} min</Label>
                  <Slider
                    value={[localBreak]}
                    onValueChange={([v]) => setLocalBreak(v)}
                    min={1}
                    max={30}
                    step={1}
                  />
                </div>
                
                <Button size="sm" onClick={handleSaveSettings} className="w-full">
                  Save Settings
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Timer Display */}
      <div className="relative flex flex-col items-center justify-center py-4">
        {/* Glow halo behind ring */}
        <div className={`absolute w-40 h-40 rounded-full blur-3xl opacity-50 ${mode === 'break' ? 'bg-green-400/30' : mode === 'focus' ? 'bg-[hsl(var(--aura-primary)/0.35)]' : 'bg-white/5'}`} />
        {/* Progress Ring */}
        <div className="relative w-36 h-36">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="72"
              cy="72"
              r="62"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              className="text-white/8"
            />
            <circle
              cx="72"
              cy="72"
              r="62"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 62}`}
              strokeDashoffset={`${2 * Math.PI * 62 * (1 - progress / 100)}`}
              className={mode === 'break' ? 'text-green-400 transition-all duration-1000 drop-shadow-[0_0_8px_hsl(142_70%_50%/0.6)]' : 'text-[hsl(var(--aura-primary))] transition-all duration-1000 drop-shadow-[0_0_8px_hsl(var(--aura-primary)/0.7)]'}
            />
          </svg>

          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-3xl font-mono font-bold tabular-nums ${getModeColor()}`}>
              {formatTime(timeRemaining)}
            </span>
          </div>
        </div>
      </div>

      {/* Progress Bar (alternative visual) */}
      <Progress value={progress} className="h-1.5" />

      {/* Controls */}
      <div className="flex items-center justify-center gap-2">
        {mode === 'idle' ? (
          <>
            <Button onClick={handleStartFocus} className="gap-2">
              <Play className="h-4 w-4" />
              Start Focus
            </Button>
            <Button onClick={handleStartBreak} variant="outline" className="gap-2">
              <Coffee className="h-4 w-4" />
              Take Break
            </Button>
          </>
        ) : (
          <>
            <Button onClick={handlePause} variant="secondary" className="gap-2">
              <Pause className="h-4 w-4" />
              Pause
            </Button>
            <Button onClick={handleReset} variant="ghost" size="icon">
              <RotateCcw className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
};
