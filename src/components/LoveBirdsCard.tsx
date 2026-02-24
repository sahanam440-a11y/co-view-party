import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface LoveBirdsCardProps {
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

export const LoveBirdsCard = ({ sessionId, userName, onNameChange, updateUserName }: LoveBirdsCardProps) => {
  const navigate = useNavigate();
  const [name, setName] = useState(userName);
  const [roomCode, setRoomCode] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [mode, setMode] = useState<'select' | 'create' | 'join'>('select');

  const handleNameChange = (value: string) => {
    setName(value);
    onNameChange(value);
  };

  const handleCreateRoom = async () => {
    console.log('[LoveBirds] Create clicked. name:', JSON.stringify(name), 'sessionId:', sessionId);
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }

    if (!sessionId) {
      console.error('[LoveBirds] No sessionId');
      toast.error('Session not ready, please try again');
      return;
    }

    setIsCreating(true);
    updateUserName(name.trim());

    try {
      for (let attempt = 0; attempt < 3; attempt++) {
        const code = generateRoomCode();
        console.log('[LoveBirds] Attempt', attempt + 1, 'inserting with code:', code);
        const { data, error, status } = await supabase.from('rooms').insert({
          code,
          name: `${name.trim()}'s Love Nest 💕`,
          host_id: sessionId,
          playback_state: 'paused',
          playback_position: 0,
          room_type: 'lovebirds',
          max_participants: 2,
        }).select();

        console.log('[LoveBirds] Result - status:', status, 'error:', JSON.stringify(error), 'data:', JSON.stringify(data));

        if (error) {
          if (error.code === '23505' && attempt < 2) continue;
          console.error('[LoveBirds] Supabase error:', error.message, error.code, error.details);
          toast.error(`Failed to create love nest: ${error.message}`);
          return;
        }

        navigate(`/room/${code}`);
        return;
      }
      toast.error('Failed to create room. Please try again.');
    } catch (err: any) {
      console.error('[LoveBirds] Catch error:', err?.message, err);
      toast.error('Network error. Please check your connection and try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }

    if (!roomCode.trim()) {
      toast.error('Please enter a room code');
      return;
    }

    setIsJoining(true);
    updateUserName(name.trim());

    try {
      const { data: room, error } = await supabase
        .from('rooms')
        .select('code, room_type, max_participants')
        .eq('code', roomCode.toUpperCase())
        .maybeSingle();

      if (error) {
        console.error('Room lookup error:', error);
        toast.error('Failed to find room. Please try again.');
        return;
      }

      if (!room) {
        toast.error('Room not found');
        return;
      }

      if (room.room_type === 'lovebirds' && room.max_participants) {
        const { count } = await supabase
          .from('room_participants')
          .select('*', { count: 'exact', head: true })
          .eq('room_id', roomCode.toUpperCase());

        if (count && count >= room.max_participants) {
          toast.error('This love nest is already full! 💔');
          return;
        }
      }

      navigate(`/room/${roomCode.toUpperCase()}`);
    } catch (err) {
      console.error('Network error joining room:', err);
      toast.error('Network error. Please check your connection and try again.');
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl',
        'bg-card/60 backdrop-blur-lg',
        'border border-pink-500/20',
        'p-6 md:p-7',
        'transition-all duration-500 ease-out',
        'hover:bg-card/80 hover:-translate-y-2',
        'hover:border-pink-500/40',
        'hover:shadow-[0_12px_40px_-15px_rgba(236,72,153,0.25)]',
        'animate-fade-in-up col-span-1 md:col-span-2'
      )}
      style={{ animationDelay: '600ms' }}
    >
      {/* Gradient shine overlay */}
      <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-br from-pink-500/10 via-transparent to-rose-500/10" />

      {/* Floating hearts background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(5)].map((_, i) => (
          <Heart
            key={i}
            className={cn(
              'absolute text-pink-500/10 group-hover:text-pink-500/20 transition-colors duration-500',
              i % 2 === 0 ? 'w-4 h-4' : 'w-5 h-5'
            )}
            style={{
              left: `${10 + i * 18}%`,
              top: `${15 + (i % 3) * 30}%`,
              animationDelay: `${i * 0.4}s`,
            }}
            fill="currentColor"
          />
        ))}
      </div>

      {/* Corner glow */}
      <span className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-pink-500/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

      <div className="relative">
        {/* Header */}
        <div className="mb-5 flex items-center gap-3">
          <span className="h-7 w-1 rounded-full bg-pink-500/70 group-hover:bg-pink-500 group-hover:h-8 transition-all duration-300" />
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-pink-500" fill="currentColor" />
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Love Birds Library
            </h2>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-5">
          A private space for couples — only 2 people can join 💕
        </p>

        {mode === 'select' && (
          <div className="flex gap-3">
            <Button
              onClick={() => setMode('create')}
              className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white border-0 rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
            >
              <Heart className="w-4 h-4 mr-2" fill="currentColor" />
              Create Love Nest
            </Button>
            <Button
              onClick={() => setMode('join')}
              variant="outline"
              className="flex-1 border-pink-500/40 text-pink-500 hover:bg-pink-500/10 hover:border-pink-500/60 rounded-xl transition-all duration-300"
            >
              Join Partner
            </Button>
          </div>
        )}

        {mode === 'create' && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block text-muted-foreground">Your Name</label>
              <Input
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Enter your name"
                className="rounded-xl border-border/50 bg-background/50 focus:border-pink-500/50 transition-colors"
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleCreateRoom}
                className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white border-0 rounded-xl group/btn"
                disabled={isCreating}
              >
                {isCreating ? 'Creating...' : 'Create Love Nest'}
                <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
              <Button
                variant="ghost"
                onClick={() => setMode('select')}
                className="text-muted-foreground hover:text-foreground rounded-xl"
              >
                Back
              </Button>
            </div>
          </div>
        )}

        {mode === 'join' && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block text-muted-foreground">Your Name</label>
              <Input
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Enter your name"
                className="rounded-xl border-border/50 bg-background/50 focus:border-pink-500/50 transition-colors"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block text-muted-foreground">Room Code</label>
              <Input
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="Enter partner's code"
                maxLength={6}
                className="rounded-xl border-border/50 bg-background/50 focus:border-pink-500/50 font-mono tracking-widest transition-colors"
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleJoinRoom}
                className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white border-0 rounded-xl"
                disabled={isJoining}
              >
                {isJoining ? 'Joining...' : 'Join Partner'}
                <Heart className="h-4 w-4 ml-2" fill="currentColor" />
              </Button>
              <Button
                variant="ghost"
                onClick={() => setMode('select')}
                className="text-muted-foreground hover:text-foreground rounded-xl"
              >
                Back
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
