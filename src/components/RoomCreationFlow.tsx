import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, Zap, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ActionCard } from '@/components/ActionCard';
import { cn } from '@/lib/utils';

interface RoomCreationFlowProps {
  sessionId: string;
  userName: string;
  onNameChange: (name: string) => void;
  updateUserName: (name: string) => void;
}

const sanitizeRoomName = (name: string): string => {
  return name.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
};

const validateName = (name: string): string | null => {
  const trimmed = name.trim();
  if (!trimmed) return 'Please enter your name';
  if (trimmed.length < 2) return 'Name must be at least 2 characters';
  if (trimmed.length > 20) return 'Name must be 20 characters or less';
  if (!/^[a-zA-Z0-9\s._-]+$/.test(trimmed)) return 'Only letters, numbers, spaces, dots, hyphens';
  const sanitized = sanitizeRoomName(trimmed);
  if (sanitized.length < 2) return 'Name must have at least 2 letters or numbers';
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
  const [friendName, setFriendName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [friendError, setFriendError] = useState<string | null>(null);
  const [nameTouched, setNameTouched] = useState(false);
  const [friendTouched, setFriendTouched] = useState(false);

  const handleNameChange = useCallback((value: string) => {
    setName(value);
    onNameChange(value);
    if (nameTouched) setNameError(validateName(value));
  }, [onNameChange, nameTouched]);

  // Go to YOUR room — /room/yourname
  const handleGoToMyRoom = () => {
    setNameTouched(true);
    const err = validateName(name);
    setNameError(err);
    if (err) return;

    updateUserName(name.trim());
    const roomSlug = sanitizeRoomName(name);
    navigate(`/room/${roomSlug}`, {
      state: {
        createRoom: true,
        hostId: sessionId,
        roomName: `${name.trim()}'s Room`,
      },
    });
  };

  // Join someone else's room — /room/theirname
  const handleJoinFriend = () => {
    setNameTouched(true);
    setFriendTouched(true);
    const nErr = validateName(name);
    setNameError(nErr);

    const fTrimmed = friendName.trim();
    let fErr: string | null = null;
    if (!fTrimmed) fErr = "Enter your friend's name";
    else if (fTrimmed.length < 2) fErr = 'Must be at least 2 characters';
    else {
      const sanitized = sanitizeRoomName(fTrimmed);
      if (sanitized.length < 2) fErr = 'Must have at least 2 letters or numbers';
    }
    setFriendError(fErr);
    if (nErr || fErr) return;

    updateUserName(name.trim());
    const roomSlug = sanitizeRoomName(friendName);
    navigate(`/room/${roomSlug}`);
  };

  const roomSlug = sanitizeRoomName(name);

  return (
    <>
      {/* My Room — one click */}
      <div className="col-span-1 md:col-span-2">
        <ActionCard title="Your Room" variant="primary" delay={300} className="border-primary/40">
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Enter your name to get your own permanent room. Share your name with friends so they can join!
            </p>
            <div>
              <label className="text-sm font-medium mb-1.5 block text-muted-foreground">
                Your Name
              </label>
              <Input
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                onBlur={() => { setNameTouched(true); setNameError(validateName(name)); }}
                placeholder="e.g. Manyu"
                maxLength={20}
                aria-invalid={!!nameError}
                className={cn(
                  'transition-all duration-300 focus:shadow-md text-lg',
                  nameError && nameTouched && 'border-destructive/60 focus-visible:border-destructive'
                )}
              />
              <FieldError error={nameTouched ? nameError : null} />
              {name.trim().length >= 2 && !nameError && (
                <p className="text-xs text-muted-foreground mt-1.5">
                  Your room link: <span className="text-primary font-mono font-medium">/room/{roomSlug}</span>
                </p>
              )}
            </div>
            <Button
              onClick={handleGoToMyRoom}
              size="lg"
              className="w-full gap-2 min-h-[48px] text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <Zap className="h-5 w-5" />
              Go to My Room
            </Button>
          </div>
        </ActionCard>
      </div>

      {/* Join Friend's Room */}
      <ActionCard title="Join a Friend" variant="secondary" delay={400}>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Enter your friend's name to join their room
          </p>
          <div>
            <label className="text-sm font-medium mb-1.5 block text-muted-foreground">
              Your Name
            </label>
            <Input
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              onBlur={() => { setNameTouched(true); setNameError(validateName(name)); }}
              placeholder="Your name"
              maxLength={20}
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
              Friend's Name
            </label>
            <Input
              value={friendName}
              onChange={(e) => {
                setFriendName(e.target.value);
                if (friendTouched) {
                  const s = sanitizeRoomName(e.target.value);
                  setFriendError(s.length < 2 ? 'Must be at least 2 characters' : null);
                }
              }}
              onBlur={() => { setFriendTouched(true); }}
              placeholder="e.g. Pranab"
              maxLength={20}
              aria-invalid={!!friendError}
              className={cn(
                'transition-all duration-300 focus:shadow-md',
                friendError && friendTouched && 'border-destructive/60 focus-visible:border-destructive'
              )}
            />
            <FieldError error={friendTouched ? friendError : null} />
          </div>
          <Button
            onClick={handleJoinFriend}
            variant="secondary"
            className="w-full group transition-all duration-300 hover:shadow-lg min-h-[44px]"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Join Friend's Room
            <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </ActionCard>
    </>
  );
};
