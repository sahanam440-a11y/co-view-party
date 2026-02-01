import { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, Coffee, Brain, Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';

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

  const totalSeconds = (mode === 'break' ? breakDuration : focusDuration) * 60;
  const progress = ((totalSeconds - timeRemaining) / totalSeconds) * 100;

  // Calculate time remaining based on startedAt
  useEffect(() => {
    if (mode === 'idle') {
      setTimeRemaining(focusDuration * 60);
      return;
    }

    if (!startedAt) return;

    const duration = (mode === 'break' ? breakDuration : focusDuration) * 60;
    
    const updateTime = () => {
      const elapsed = Math.floor((Date.now() - startedAt.getTime()) / 1000);
      const remaining = Math.max(0, duration - elapsed);
      setTimeRemaining(remaining);

      if (remaining === 0) {
        // Timer completed
        if (mode === 'focus') {
          onCycleComplete();
          // Auto-switch to break
          onModeChange('break', new Date());
        } else if (mode === 'break') {
          // Break complete, go back to idle or auto-start focus
          onModeChange('idle', null);
        }
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [mode, startedAt, focusDuration, breakDuration, onModeChange, onCycleComplete]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartFocus = useCallback(() => {
    onModeChange('focus', new Date());
  }, [onModeChange]);

  const handleStartBreak = useCallback(() => {
    onModeChange('break', new Date());
  }, [onModeChange]);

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
    <div className="bg-card/60 backdrop-blur-md border border-border/50 rounded-xl p-4 space-y-4">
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
        {/* Progress Ring */}
        <div className="relative w-32 h-32">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background circle */}
            <circle
              cx="64"
              cy="64"
              r="56"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-muted/30"
            />
            {/* Progress circle */}
            <circle
              cx="64"
              cy="64"
              r="56"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 56}`}
              strokeDashoffset={`${2 * Math.PI * 56 * (1 - progress / 100)}`}
              className={mode === 'break' ? 'text-green-400 transition-all duration-1000' : 'text-primary transition-all duration-1000'}
            />
          </svg>
          
          {/* Time Display */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-3xl font-mono font-bold ${getModeColor()}`}>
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
