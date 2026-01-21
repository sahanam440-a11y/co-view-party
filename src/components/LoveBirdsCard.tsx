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
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }

    setIsCreating(true);
    updateUserName(name.trim());

    const code = generateRoomCode();
    
    const { error } = await supabase.from('rooms').insert({
      code,
      name: `${name.trim()}'s Love Nest 💕`,
      host_id: sessionId,
      playback_state: 'paused',
      playback_position: 0,
      room_type: 'lovebirds',
      max_participants: 2,
    });

    if (error) {
      toast.error('Failed to create love nest');
      setIsCreating(false);
      return;
    }

    navigate(`/room/${code}`);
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

    const { data: room } = await supabase
      .from('rooms')
      .select('code, room_type, max_participants')
      .eq('code', roomCode.toUpperCase())
      .maybeSingle();

    if (!room) {
      toast.error('Room not found');
      setIsJoining(false);
      return;
    }

    // Check participant count for lovebirds rooms
    if (room.room_type === 'lovebirds' && room.max_participants) {
      const { count } = await supabase
        .from('room_participants')
        .select('*', { count: 'exact', head: true })
        .eq('room_id', roomCode.toUpperCase());

      if (count && count >= room.max_participants) {
        toast.error('This love nest is already full! 💔');
        setIsJoining(false);
        return;
      }
    }

    navigate(`/room/${roomCode.toUpperCase()}`);
  };

  return (
    <div 
      className={cn(
        "relative bg-gradient-to-br from-pink-500/20 via-rose-500/10 to-red-500/20 backdrop-blur-md border border-pink-500/30 p-6 overflow-hidden",
        "transition-all duration-500 ease-out",
        "hover:shadow-xl hover:shadow-pink-500/20 hover:-translate-y-1",
        "animate-fade-in-up col-span-1 md:col-span-2"
      )}
      style={{ animationDelay: '600ms' }}
    >
      {/* Floating hearts background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <Heart
            key={i}
            className={cn(
              "absolute text-pink-500/20 animate-pulse",
              i % 2 === 0 ? "w-4 h-4" : "w-6 h-6"
            )}
            style={{
              left: `${15 + i * 15}%`,
              top: `${20 + (i % 3) * 25}%`,
              animationDelay: `${i * 0.3}s`,
            }}
            fill="currentColor"
          />
        ))}
      </div>

      <div className="relative">
        <div className="flex items-center gap-3 mb-4">
          <Heart className="w-6 h-6 text-pink-500 animate-pulse" fill="currentColor" />
          <h2 className="text-xl font-semibold bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent">
            Love Birds Library
          </h2>
          <Heart className="w-6 h-6 text-pink-500 animate-pulse" fill="currentColor" />
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          A private space for couples - only 2 people can join 💕
        </p>

        {mode === 'select' && (
          <div className="flex gap-3">
            <Button 
              onClick={() => setMode('create')}
              className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white border-0"
            >
              <Heart className="w-4 h-4 mr-2" fill="currentColor" />
              Create Love Nest
            </Button>
            <Button 
              onClick={() => setMode('join')}
              variant="outline"
              className="flex-1 border-pink-500/50 text-pink-400 hover:bg-pink-500/10"
            >
              Join Partner
            </Button>
          </div>
        )}

        {mode === 'create' && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block text-pink-300">Your Name</label>
              <Input
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Enter your name"
                className="border-pink-500/30 focus:border-pink-500"
              />
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleCreateRoom} 
                className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white border-0"
                disabled={isCreating}
              >
                {isCreating ? 'Creating...' : 'Create Love Nest'}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => setMode('select')}
                className="text-pink-400"
              >
                Back
              </Button>
            </div>
          </div>
        )}

        {mode === 'join' && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block text-pink-300">Your Name</label>
              <Input
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Enter your name"
                className="border-pink-500/30 focus:border-pink-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block text-pink-300">Room Code</label>
              <Input
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="Enter partner's code"
                maxLength={6}
                className="border-pink-500/30 focus:border-pink-500 font-mono tracking-widest"
              />
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleJoinRoom} 
                className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white border-0"
                disabled={isJoining}
              >
                {isJoining ? 'Joining...' : 'Join Partner'}
                <Heart className="h-4 w-4 ml-2" fill="currentColor" />
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => setMode('select')}
                className="text-pink-400"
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
