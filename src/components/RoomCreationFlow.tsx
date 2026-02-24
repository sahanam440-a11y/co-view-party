import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ActionCard } from '@/components/ActionCard';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { generateRoomCode } from '@/lib/roomCode';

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

const FieldError = ({ error }: { error: string | null }) => {
  if (!error) return null;
  return (
    <div className="flex items-center gap-1.5 mt-1.5 text-destructive text-xs animate-fade-in">
      <AlertCircle className="h-3 w-3 flex-shrink-0" />
      <span>{error}</span>
    </div>
  );
};

// Quick Start — generates code locally and navigates INSTANTLY, zero network calls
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

  const handleQuickStart = () => {
    const displayName = userName.trim() || 'Guest';
    updateUserName(displayName);
    const code = generateRoomCode();
    // Navigate instantly — Room page will create the DB record
    navigate(`/room/${code}`, {
      state: { createRoom: true, hostId: sessionId, roomName: `${displayName}'s Room` },
    });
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
            className="w-full sm:w-auto gap-2 min-h-[48px] text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <Zap className="h-5 w-5" />
            Instant Room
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
  const [nameError, setNameError] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [nameTouched, setNameTouched] = useState(false);
  const [codeTouched, setCodeTouched] = useState(false);

  const handleNameChange = useCallback((value: string) => {
    setName(value);
    onNameChange(value);
    if (nameTouched) setNameError(validateName(value));
  }, [onNameChange, nameTouched]);

  const handleCodeChange = useCallback((value: string) => {
    const upper = value.toUpperCase();
    setRoomCode(upper);
    if (codeTouched) setCodeError(validateRoomCode(upper));
  }, [codeTouched]);

  // Create Room — NO network calls, just navigate instantly
  const handleCreateRoom = () => {
    setNameTouched(true);
    const nameErr = validateName(name);
    setNameError(nameErr);
    if (nameErr) return;

    if (!sessionId) {
      toast.error('Session not ready. Please wait a moment.');
      return;
    }

    updateUserName(name.trim());
    const code = generateRoomCode();
    navigate(`/room/${code}`, {
      state: { createRoom: true, hostId: sessionId, roomName: `${name.trim()}'s Room` },
    });
  };

  // Join Room — NO network calls, just navigate directly
  const handleJoinRoom = () => {
    setNameTouched(true);
    setCodeTouched(true);
    const nameErr = validateName(name);
    const codeErr = validateRoomCode(roomCode);
    setNameError(nameErr);
    setCodeError(codeErr);
    if (nameErr || codeErr) return;

    updateUserName(name.trim());
    navigate(`/room/${roomCode.toUpperCase()}`);
  };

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
              onBlur={() => { setNameTouched(true); setNameError(validateName(name)); }}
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
          <Button
            onClick={handleCreateRoom}
            className="w-full group transition-all duration-300 hover:shadow-lg min-h-[44px]"
          >
            Create Room
            <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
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
              onBlur={() => { setNameTouched(true); setNameError(validateName(name)); }}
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
              onBlur={() => { setCodeTouched(true); setCodeError(validateRoomCode(roomCode)); }}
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
          >
            Join Room
            <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </ActionCard>
    </>
  );
};
