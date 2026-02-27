import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ActionCard } from '@/components/ActionCard';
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

interface FieldErrorProps {
  error: string | null;
}

const FieldError = ({ error }: FieldErrorProps) => {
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

  const handleNameChange = useCallback((value: string) => {
    setName(value);
    onNameChange(value);
    if (nameTouched) {
      setNameError(validateName(value));
    }
  }, [onNameChange, nameTouched]);

  const handleCodeChange = useCallback((value: string) => {
    setRoomCode(value);
    if (codeTouched) {
      setCodeError(validateRoomCode(value));
    }
  }, [codeTouched]);

  const handleCustomCodeChange = useCallback((value: string) => {
    setCustomCode(value);
    if (customCodeTouched) {
      setCustomCodeError(validateRoomCode(value));
    }
  }, [customCodeTouched]);

  const handleCreateRoom = async () => {
    setNameTouched(true);
    setCustomCodeTouched(true);
    const nameErr = validateName(name);
    const codeErr = validateRoomCode(customCode);
    setNameError(nameErr);
    setCustomCodeError(codeErr);
    if (nameErr || codeErr) return;

    if (!sessionId) {
      toast.error('Session not ready. Please wait a moment and try again.');
      return;
    }

    setIsCreating(true);
    updateUserName(name.trim());

    try {
      const code = customCode.trim();

      // Check if code already exists
      const existing = await withRetry(async () => {
        const { data, error } = await supabase
          .from('rooms')
          .select('id')
          .eq('code', code)
          .maybeSingle();
        if (error) throw error;
        return data;
      });

      if (existing) {
        setCustomCodeError('This room code is already taken. Try a different one.');
        setIsCreating(false);
        return;
      }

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
      console.error('[RoomCreation] Error:', err?.message);
      toast.error(err?.message || 'Failed to create room. Please try again.');
    } finally {
      setIsCreating(false);
    }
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
        const { data, error } = await supabase
          .from('rooms')
          .select('code')
          .eq('code', roomCode.trim())
          .maybeSingle();
        if (error) throw error;
        return data;
      });

      if (!data) {
        setCodeError('Room not found. Check the code and try again.');
        return;
      }

      navigate(`/room/${data.code}`);
    } catch (err: any) {
      toast.error(err?.message || 'Network error. Please check your connection and try again.');
    } finally {
      setIsJoining(false);
    }
  };

   return (
    <>
      {/* Create Room */}
      <ActionCard title="Create a Room" variant="primary" delay={400}>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block text-muted-foreground">
              Your Name
            </label>
            <Input
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              onBlur={() => {
                setNameTouched(true);
                setNameError(validateName(name));
              }}
              placeholder="Enter your name"
              maxLength={30}
              aria-invalid={!!nameError}
              aria-describedby="create-name-error"
              className={cn(
                'transition-all duration-300 focus:shadow-md',
                nameError && nameTouched && 'border-destructive/60 focus-visible:border-destructive'
              )}
            />
            <div id="create-name-error">
              <FieldError error={nameTouched ? nameError : null} />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block text-muted-foreground">
              Custom Room Code
            </label>
            <Input
              value={customCode}
              onChange={(e) => handleCustomCodeChange(e.target.value)}
              onBlur={() => {
                setCustomCodeTouched(true);
                setCustomCodeError(validateRoomCode(customCode));
              }}
              placeholder="e.g. my-room, study-group"
              maxLength={20}
              aria-invalid={!!customCodeError}
              className={cn(
                'transition-all duration-300 focus:shadow-md font-mono',
                customCodeError && customCodeTouched && 'border-destructive/60 focus-visible:border-destructive'
              )}
            />
            <FieldError error={customCodeTouched ? customCodeError : null} />
          </div>
          <Button
            onClick={handleCreateRoom}
            className="w-full group transition-all duration-300 hover:shadow-lg min-h-[44px]"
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
                <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </div>
      </ActionCard>

      {/* Join Room */}
      <ActionCard title="Join a Room" variant="secondary" delay={500}>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block text-muted-foreground">
              Your Name
            </label>
            <Input
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              onBlur={() => {
                setNameTouched(true);
                setNameError(validateName(name));
              }}
              placeholder="Enter your name"
              maxLength={30}
              aria-invalid={!!nameError}
              className={cn(
                'transition-all duration-300 focus:shadow-md',
                nameError && nameTouched && 'border-destructive/60 focus-visible:border-destructive'
              )}
            />
            <FieldError error={nameTouched ? nameError : null} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block text-muted-foreground">
              Room Code
            </label>
            <Input
              value={roomCode}
              onChange={(e) => handleCodeChange(e.target.value)}
              onBlur={() => {
                setCodeTouched(true);
                setCodeError(validateRoomCode(roomCode));
              }}
              placeholder="e.g. my-room, study-group"
              maxLength={20}
              aria-invalid={!!codeError}
              className={cn(
                'transition-all duration-300 focus:shadow-md font-mono',
                codeError && codeTouched && 'border-destructive/60 focus-visible:border-destructive'
              )}
            />
            <FieldError error={codeTouched ? codeError : null} />
          </div>
          <Button
            onClick={handleJoinRoom}
            variant="secondary"
            className="w-full group transition-all duration-300 hover:shadow-lg min-h-[44px]"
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
                <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </div>
      </ActionCard>
    </>
  );
};
