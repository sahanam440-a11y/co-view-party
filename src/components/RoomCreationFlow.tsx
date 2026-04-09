import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, Plus, LogIn, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ActionCard } from '@/components/ActionCard';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { withRetry } from '@/lib/supabaseRetry';
import { isNameBlocked, BLOCKED_NAME_MESSAGE } from '@/lib/nameBlocklist';

interface RoomCreationFlowProps {
  sessionId: string;
  userName: string;
  onNameChange: (name: string) => void;
  updateUserName: (name: string) => void;
}

const validateName = (name: string): string | null => {
  const trimmed = name.trim();
  if (!trimmed) return 'Please enter your name';
  if (isNameBlocked(trimmed)) return BLOCKED_NAME_MESSAGE;
  if (trimmed.length < 2) return 'Name must be at least 2 characters';
  if (trimmed.length > 30) return 'Name must be 30 characters or less';
  if (!/^[a-zA-Z0-9\s._-]+$/.test(trimmed)) return 'Name can only contain letters, numbers, spaces, dots, hyphens';
  return null;
};

const validateRoomCode = (code: string): string | null => {
  const trimmed = code.trim();
  if (!trimmed) return 'Please enter a room code';
  if (trimmed.length < 4) return 'Room code must be at least 4 characters';
  if (trimmed.length > 20) return 'Room code must be 20 characters or less';
  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) return 'Only letters, numbers, hyphens, and underscores allowed';
  return null;
};

const FieldError = ({ error }: { error: string | null }) => {
  if (!error) return null;
  return (
    <div className="flex items-center gap-1.5 mt-1.5 text-destructive text-xs animate-fade-in">
      <AlertCircle className="h-3 w-3 flex-shrink-0" />
      <span>{error}</span>
    </div>
  );
};

export const RoomCreationFlow = ({
  sessionId,
  userName,
  onNameChange,
  updateUserName,
}: RoomCreationFlowProps) => {
  const navigate = useNavigate();
  const [name, setName] = useState(userName);
  const [roomCode, setRoomCode] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [customCodeError, setCustomCodeError] = useState<string | null>(null);
  const [nameTouched, setNameTouched] = useState(false);
  const [codeTouched, setCodeTouched] = useState(false);
  const [customCodeTouched, setCustomCodeTouched] = useState(false);
  const [suggestions, setSuggestions] = useState<{ code: string; label: string }[]>([]);
  const [isSuggesting, setIsSuggesting] = useState(false);

  const handleNameChange = useCallback((value: string) => {
    setName(value);
    onNameChange(value);
    if (nameTouched) setNameError(validateName(value));
  }, [onNameChange, nameTouched]);

  const handleCodeChange = useCallback((value: string) => {
    setRoomCode(value);
    if (codeTouched) setCodeError(validateRoomCode(value));
  }, [codeTouched]);

  const handleSuggestNames = useCallback(async () => {
    setIsSuggesting(true);
    setSuggestions([]);
    try {
      const { data, error } = await supabase.functions.invoke('suggest-room-names', {
        body: { userName: name.trim() },
      });
      if (error) throw error;
      if (data?.suggestions) {
        setSuggestions(data.suggestions.slice(0, 5));
      }
    } catch (err: any) {
      toast.error('Could not generate suggestions. Try again.');
      console.error('Suggest error:', err);
    } finally {
      setIsSuggesting(false);
    }
  }, [name]);

  const handlePickSuggestion = useCallback((code: string) => {
    setCustomCode(code);
    setCustomCodeError(null);
    setSuggestions([]);
  }, []);
  const handleCustomCodeChange = useCallback((value: string) => {
    setCustomCode(value);
    setSuggestions([]);
    if (customCodeTouched) setCustomCodeError(validateRoomCode(value));
  }, [customCodeTouched]);

  const handleCreateRoom = async () => {
    setNameTouched(true);
    setCustomCodeTouched(true);
    const nameErr = validateName(name);
    const codeErr = validateRoomCode(customCode);
    setNameError(nameErr);
    setCustomCodeError(codeErr);
    if (nameErr || codeErr) return;
    if (!sessionId) { toast.error('Session not ready.'); return; }

    setIsCreating(true);
    updateUserName(name.trim());

    try {
      const code = customCode.trim();

      await withRetry(async () => {
        const { error } = await supabase.from('rooms').insert({
          code,
          name: `${name.trim()}'s Room`,
          host_id: sessionId,
          playback_state: 'paused',
          playback_position: 0,
        }).select();
        if (error) throw error;
      });
      navigate(`/room/${code}`);
    } catch (err: any) {
      if (err?.code === '23505') {
        setCustomCodeError('This room code is already taken.');
        return;
      }
      toast.error(err?.message || 'Failed to create room.');
    } finally { setIsCreating(false); }
  };

  const handleJoinRoom = async () => {
    setNameTouched(true);
    setCodeTouched(true);
    const nameErr = validateName(name);
    const codeErr = validateRoomCode(roomCode);
    setNameError(nameErr);
    setCodeError(codeErr);
    if (nameErr || codeErr) return;

    setIsJoining(true);
    updateUserName(name.trim());

    try {
      navigate(`/room/${roomCode.trim()}`);
    } catch (err: any) {
      toast.error(err?.message || 'Network error.');
    } finally { setIsJoining(false); }
  };

  return (
    <>
      {/* Create Room Card */}
      <ActionCard title="Create a Room" variant="primary" delay={200}>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium mb-1.5 block text-muted-foreground uppercase tracking-wider">Your Name</label>
            <Input
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              onBlur={() => { setNameTouched(true); setNameError(validateName(name)); }}
              placeholder="Enter your name"
              maxLength={30}
              className={cn(
                'rounded-xl border-border/50 bg-background/50 transition-all duration-300 focus:shadow-md',
                nameError && nameTouched && 'border-destructive/60'
              )}
            />
            <FieldError error={nameTouched ? nameError : null} />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Room Code</label>
              <button
                type="button"
                onClick={handleSuggestNames}
                disabled={isSuggesting}
                className={cn(
                  'flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80 transition-colors disabled:opacity-50',
                  isSuggesting && 'animate-pulse'
                )}
              >
                <Sparkles className="h-3 w-3" />
                {isSuggesting ? 'Thinking...' : 'AI Suggest'}
              </button>
            </div>
            <Input
              value={customCode}
              onChange={(e) => handleCustomCodeChange(e.target.value)}
              onBlur={() => { setCustomCodeTouched(true); setCustomCodeError(validateRoomCode(customCode)); }}
              placeholder="e.g. my-room, study-group"
              maxLength={20}
              className={cn(
                'rounded-xl border-border/50 bg-background/50 font-mono transition-all duration-300 focus:shadow-md',
                customCodeError && customCodeTouched && 'border-destructive/60'
              )}
            />
            <FieldError error={customCodeTouched ? customCodeError : null} />
            {suggestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2 animate-fade-in">
                {suggestions.map((s) => (
                  <button
                    key={s.code}
                    type="button"
                    onClick={() => handlePickSuggestion(s.code)}
                    className="px-2.5 py-1 rounded-lg text-xs font-mono bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 transition-colors"
                    title={s.label}
                  >
                    {s.code}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button
            onClick={handleCreateRoom}
            className="w-full rounded-xl group/btn transition-all duration-300 hover:shadow-lg min-h-[44px]"
            disabled={isCreating}
          >
            {isCreating ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Creating…
              </span>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Create Room
                <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </div>
      </ActionCard>

      {/* Join Room Card */}
      <ActionCard title="Join a Room" variant="secondary" delay={300}>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium mb-1.5 block text-muted-foreground uppercase tracking-wider">Your Name</label>
            <Input
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              onBlur={() => { setNameTouched(true); setNameError(validateName(name)); }}
              placeholder="Enter your name"
              maxLength={30}
              className={cn(
                'rounded-xl border-border/50 bg-background/50 transition-all duration-300 focus:shadow-md',
                nameError && nameTouched && 'border-destructive/60'
              )}
            />
            <FieldError error={nameTouched ? nameError : null} />
          </div>
          <div>
            <label className="text-xs font-medium mb-1.5 block text-muted-foreground uppercase tracking-wider">Room Code</label>
            <Input
              value={roomCode}
              onChange={(e) => handleCodeChange(e.target.value)}
              onBlur={() => { setCodeTouched(true); setCodeError(validateRoomCode(roomCode)); }}
              placeholder="e.g. my-room, study-group"
              maxLength={20}
              className={cn(
                'rounded-xl border-border/50 bg-background/50 font-mono transition-all duration-300 focus:shadow-md',
                codeError && codeTouched && 'border-destructive/60'
              )}
            />
            <FieldError error={codeTouched ? codeError : null} />
          </div>
          <Button
            onClick={handleJoinRoom}
            variant="secondary"
            className="w-full rounded-xl group/btn transition-all duration-300 hover:shadow-lg min-h-[44px]"
            disabled={isJoining}
          >
            {isJoining ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Joining…
              </span>
            ) : (
              <>
                <LogIn className="h-4 w-4 mr-2" />
                Join Room
                <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </div>
      </ActionCard>
    </>
  );
};
