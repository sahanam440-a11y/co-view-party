import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, Plus, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { withRetry } from '@/lib/supabaseRetry';

interface RoomCreationFlowProps {
  sessionId: string;
  userName: string;
  onNameChange: (name: string) => void;
  updateUserName: (name: string) => void;
}

const validateName = (name: string): string | null => {
  const trimmed = name.trim();
  if (!trimmed) return 'Please enter your name';
  if (trimmed.length < 2) return 'Name must be at least 2 characters';
  if (trimmed.length > 30) return 'Name must be 30 characters or less';
  if (!/^[a-zA-Z0-9\s._-]+$/.test(trimmed)) return 'Name can only contain letters, numbers, spaces, dots, hyphens';
  return null;
};

const validateRoomCode = (code: string): string | null => {
  const trimmed = code.trim();
  if (!trimmed) return 'Please enter a room code';
  if (trimmed.length < 3) return 'Room code must be at least 3 characters';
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
  const [tab, setTab] = useState<'create' | 'join'>('create');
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

  const handleNameChange = useCallback((value: string) => {
    setName(value);
    onNameChange(value);
    if (nameTouched) setNameError(validateName(value));
  }, [onNameChange, nameTouched]);

  const handleCodeChange = useCallback((value: string) => {
    setRoomCode(value);
    if (codeTouched) setCodeError(validateRoomCode(value));
  }, [codeTouched]);

  const handleCustomCodeChange = useCallback((value: string) => {
    setCustomCode(value);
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
      const existing = await withRetry(async () => {
        const { data, error } = await supabase.from('rooms').select('id').eq('code', code).maybeSingle();
        if (error) throw error;
        return data;
      });
      if (existing) { setCustomCodeError('This room code is already taken.'); setIsCreating(false); return; }

      await withRetry(async () => {
        const { error } = await supabase.from('rooms').insert({
          code, name: `${name.trim()}'s Room`, host_id: sessionId,
          playback_state: 'paused', playback_position: 0,
        }).select();
        if (error) throw error;
      });
      navigate(`/room/${code}`);
    } catch (err: any) {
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
      const data = await withRetry(async () => {
        const { data, error } = await supabase.from('rooms').select('code').eq('code', roomCode.trim()).maybeSingle();
        if (error) throw error;
        return data;
      });
      if (!data) { setCodeError('Room not found.'); return; }
      navigate(`/room/${data.code}`);
    } catch (err: any) {
      toast.error(err?.message || 'Network error.');
    } finally { setIsJoining(false); }
  };

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl',
        'bg-card/60 backdrop-blur-lg',
        'border border-border/30',
        'p-5 md:p-6',
        'transition-all duration-500 ease-out',
        'hover:bg-card/80',
        'hover:shadow-[0_12px_40px_-15px_hsl(var(--primary)/0.2)]',
        'hover:border-primary/40',
        'animate-fade-in-up'
      )}
      style={{ animationDelay: '200ms' }}
    >
      {/* Gradient shine */}
      <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-br from-primary/10 via-transparent to-secondary/5" />

      {/* Tab switcher */}
      <div className="relative flex mb-5 bg-background/40 rounded-xl p-1 border border-border/20">
        <button
          onClick={() => setTab('create')}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-300',
            tab === 'create'
              ? 'bg-primary text-primary-foreground shadow-md'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Plus className="h-3.5 w-3.5" />
          Create
        </button>
        <button
          onClick={() => setTab('join')}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-300',
            tab === 'join'
              ? 'bg-secondary text-secondary-foreground shadow-md'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <LogIn className="h-3.5 w-3.5" />
          Join
        </button>
      </div>

      {/* Shared name field */}
      <div className="relative space-y-3">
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

        {tab === 'create' ? (
          <>
            <div>
              <label className="text-xs font-medium mb-1.5 block text-muted-foreground uppercase tracking-wider">Room Code</label>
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
                  Create Room
                  <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </>
        ) : (
          <>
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
                  Join Room
                  <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </>
        )}
      </div>

      {/* Corner glow */}
      <span className="pointer-events-none absolute -bottom-8 -right-8 h-28 w-28 rounded-full bg-primary/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
    </div>
  );
};
