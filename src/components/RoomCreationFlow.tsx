import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ActionCard } from '@/components/ActionCard';
import { RoomCreatedConfirmation } from '@/components/RoomCreatedConfirmation';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { generateRoomCode } from '@/lib/roomCode';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Direct fetch with retry + timeout to bypass SDK issues
const roomApi = async (payload: Record<string, unknown>, retries = 3): Promise<{ data: any; error: any }> => {
  const url = `${SUPABASE_URL}/functions/v1/room-api`;

  for (let i = 0; i < retries; i++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      const json = await res.json();
      if (!res.ok || json.error) {
        return { data: null, error: { message: json.error || `Server error ${res.status}` } };
      }
      return { data: json.data ?? json, error: null };
    } catch (err: any) {
      console.warn(`[roomApi] Attempt ${i + 1} failed:`, err.message);
      if (i < retries - 1) {
        await new Promise(r => setTimeout(r, 1500 * (i + 1)));
        continue;
      }
      return { data: null, error: { message: 'Network error. Please check your internet connection and try again.' } };
    }
  }
  return { data: null, error: { message: 'Request failed after retries.' } };
};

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

// Quick Start Card — one-click instant room
const QuickStartCard = ({
  sessionId,
  userName,
  updateUserName,
}: {
  sessionId: string;
  userName: string;
  updateUserName: (name: string) => void;
}) => {
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);

  const handleQuickStart = async () => {
    if (!sessionId) {
      toast.error('Session not ready. Please wait a moment.');
      return;
    }

    setIsCreating(true);
    const displayName = userName.trim() || 'Guest';
    updateUserName(displayName);

    try {
      const code = generateRoomCode();
      const roomName = `${displayName}'s Room`;

      const { error } = await roomApi({
        action: 'create',
        code,
        name: roomName,
        host_id: sessionId,
        playback_state: 'paused',
        playback_position: 0,
      });

      if (error) {
        toast.error(`Failed: ${error.message}`);
        return;
      }

      toast.success(`Room ${code} created!`);
      navigate(`/room/${code}`);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create room.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="col-span-1 md:col-span-2">
      <ActionCard title="Quick Start" variant="primary" delay={300} className="border-primary/40">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex-1 text-center sm:text-left">
            <p className="text-sm text-muted-foreground">
              Jump straight in — create a room instantly with one click
            </p>
          </div>
          <Button
            onClick={handleQuickStart}
            size="lg"
            disabled={isCreating}
            className="w-full sm:w-auto gap-2 min-h-[48px] text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
          >
            {isCreating ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Creating…
              </span>
            ) : (
              <>
                <Zap className="h-5 w-5" />
                Instant Room
              </>
            )}
          </Button>
        </div>
      </ActionCard>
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

  // Confirmation state
  const [createdCode, setCreatedCode] = useState<string | null>(null);
  const [createdRoomName, setCreatedRoomName] = useState('');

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
    setNameTouched(true);
    const nameErr = validateName(name);
    setNameError(nameErr);
    if (nameErr) return;

    if (!sessionId) {
      toast.error('Session not ready. Please wait a moment and try again.');
      return;
    }

    setIsCreating(true);
    updateUserName(name.trim());

    try {
      const code = generateRoomCode();
      const roomName = `${name.trim()}'s Room`;

      const { error } = await roomApi({
        action: 'create',
        code,
        name: roomName,
        host_id: sessionId,
        playback_state: 'paused',
        playback_position: 0,
      });

      if (error) {
        toast.error(`Failed to create room: ${error.message}`);
        return;
      }

      setCreatedCode(code);
      setCreatedRoomName(roomName);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create room. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleEnterRoom = useCallback(() => {
    if (createdCode) {
      navigate(`/room/${createdCode}`);
    }
  }, [createdCode, navigate]);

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
      const { data, error } = await roomApi({
        action: 'join',
        code: roomCode.toUpperCase(),
      });

      if (error) {
        toast.error('Failed to find room. Please try again.');
        return;
      }

      if (!data) {
        setCodeError('Room not found. Check the code and try again.');
        return;
      }

      navigate(`/room/${roomCode.toUpperCase()}`);
    } catch (err: any) {
      toast.error('Network error. Please check your connection and try again.');
    } finally {
      setIsJoining(false);
    }
  };

  // Show confirmation screen after successful creation
  if (createdCode) {
    return (
      <>
        <QuickStartCard sessionId={sessionId} userName={name} updateUserName={updateUserName} />
        <ActionCard title="" variant="primary" delay={0}>
          <RoomCreatedConfirmation
            roomCode={createdCode}
            roomName={createdRoomName}
            onEnterRoom={handleEnterRoom}
          />
        </ActionCard>
      </>
    );
  }

  return (
    <>
      {/* Quick Start — one click instant room */}
      <QuickStartCard sessionId={sessionId} userName={name} updateUserName={updateUserName} />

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
