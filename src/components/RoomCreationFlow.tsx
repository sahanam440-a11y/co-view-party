import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ActionCard } from '@/components/ActionCard';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface RoomCreationFlowProps {
  sessionId: string;
  userName: string;
  onNameChange: (name: string) => void;
  updateUserName: (name: string) => void;
}

const generateRoomCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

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
  if (trimmed.length !== 6) return 'Room code must be exactly 6 characters';
  if (!/^[A-Z0-9]+$/.test(trimmed.toUpperCase())) return 'Room code can only contain letters and numbers';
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
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [nameTouched, setNameTouched] = useState(false);
  const [codeTouched, setCodeTouched] = useState(false);

  const handleNameChange = useCallback((value: string) => {
    setName(value);
    onNameChange(value);
    if (nameTouched) {
      setNameError(validateName(value));
    }
  }, [onNameChange, nameTouched]);

  const handleCodeChange = useCallback((value: string) => {
    const upper = value.toUpperCase();
    setRoomCode(upper);
    if (codeTouched) {
      setCodeError(validateRoomCode(upper));
    }
  }, [codeTouched]);

  const handleCreateRoom = async () => {
    console.log('[RoomCreation] Create clicked. name:', JSON.stringify(name), 'sessionId:', sessionId);
    setNameTouched(true);
    const nameErr = validateName(name);
    setNameError(nameErr);
    if (nameErr) {
      console.log('[RoomCreation] Name validation failed:', nameErr);
      return;
    }

    if (!sessionId) {
      console.error('[RoomCreation] No sessionId available');
      toast.error('Session not ready. Please wait a moment and try again.');
      return;
    }

    setIsCreating(true);
    updateUserName(name.trim());

    try {
      // Retry up to 3 times in case of code collision
      for (let attempt = 0; attempt < 3; attempt++) {
        const code = generateRoomCode();
        console.log('[RoomCreation] Attempt', attempt + 1, 'inserting room with code:', code);
        const { data, error, status, statusText } = await supabase.from('rooms').insert({
          code,
          name: `${name.trim()}'s Room`,
          host_id: sessionId,
          playback_state: 'paused',
          playback_position: 0,
        }).select();

        console.log('[RoomCreation] Insert result - status:', status, statusText, 'error:', JSON.stringify(error), 'data:', JSON.stringify(data));

        if (error) {
          // Duplicate code — retry with a new code
          if (error.code === '23505' && attempt < 2) {
            console.warn('[RoomCreation] Code collision, retrying...');
            continue;
          }
          console.error('[RoomCreation] Supabase error:', error.message, error.code, error.details, error.hint);
          toast.error(`Failed to create room: ${error.message}`);
          return;
        }

        console.log('[RoomCreation] Success, navigating to /room/' + code);
        navigate(`/room/${code}`);
        return;
      }
      toast.error('Failed to create room after multiple attempts. Please try again.');
    } catch (err: any) {
      console.error('[RoomCreation] Catch block error:', err?.message, err);
      toast.error('Network error. Please check your connection and try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinRoom = async () => {
    console.log('[RoomJoin] Join clicked. name:', JSON.stringify(name), 'code:', roomCode, 'sessionId:', sessionId);
    setNameTouched(true);
    setCodeTouched(true);
    const nameErr = validateName(name);
    const codeErr = validateRoomCode(roomCode);
    setNameError(nameErr);
    setCodeError(codeErr);
    if (nameErr || codeErr) {
      console.log('[RoomJoin] Validation failed - name:', nameErr, 'code:', codeErr);
      return;
    }

    setIsJoining(true);
    updateUserName(name.trim());

    try {
      const { data, error, status } = await supabase
        .from('rooms')
        .select('code')
        .eq('code', roomCode.toUpperCase())
        .maybeSingle();

      console.log('[RoomJoin] Lookup result - status:', status, 'error:', JSON.stringify(error), 'data:', JSON.stringify(data));

      if (error) {
        console.error('[RoomJoin] Supabase error:', error.message, error.code);
        toast.error('Failed to find room. Please try again.');
        return;
      }

      if (!data) {
        setCodeError('Room not found. Check the code and try again.');
        return;
      }

      navigate(`/room/${roomCode.toUpperCase()}`);
    } catch (err: any) {
      console.error('[RoomJoin] Catch block error:', err?.message, err);
      toast.error('Network error. Please check your connection and try again.');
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
              placeholder="Enter 6-digit code"
              maxLength={6}
              aria-invalid={!!codeError}
              className={cn(
                'transition-all duration-300 focus:shadow-md font-mono tracking-widest',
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
