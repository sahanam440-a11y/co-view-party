import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Users, Zap, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useSession } from '@/hooks/useSession';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const generateRoomCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

const Index = () => {
  const navigate = useNavigate();
  const { sessionId, userName, updateUserName } = useSession();
  const [name, setName] = useState(userName);
  const [roomCode, setRoomCode] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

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
      name: `${name.trim()}'s Room`,
      host_id: sessionId,
      playback_state: 'paused',
      playback_position: 0,
    });

    if (error) {
      toast.error('Failed to create room');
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

    const { data } = await supabase
      .from('rooms')
      .select('code')
      .eq('code', roomCode.toUpperCase())
      .maybeSingle();

    if (!data) {
      toast.error('Room not found');
      setIsJoining(false);
      return;
    }

    navigate(`/room/${roomCode.toUpperCase()}`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary flex items-center justify-center">
              <Play className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">Group Media Hub</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Watch Together,<br />
            <span className="text-primary">Anywhere</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Create a room, invite your friends, and enjoy synchronized video playback with live chat and reactions.
          </p>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-card border border-border p-6">
              <div className="w-12 h-12 bg-primary/10 flex items-center justify-center mb-4 mx-auto">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Watch Together</h3>
              <p className="text-sm text-muted-foreground">
                Synchronized playback keeps everyone in perfect sync
              </p>
            </div>
            <div className="bg-card border border-border p-6">
              <div className="w-12 h-12 bg-primary/10 flex items-center justify-center mb-4 mx-auto">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Real-Time Chat</h3>
              <p className="text-sm text-muted-foreground">
                React with emojis and chat while watching
              </p>
            </div>
            <div className="bg-card border border-border p-6">
              <div className="w-12 h-12 bg-primary/10 flex items-center justify-center mb-4 mx-auto">
                <Play className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Shared Playlists</h3>
              <p className="text-sm text-muted-foreground">
                Build and manage playlists together
              </p>
            </div>
          </div>
        </div>

        {/* Action Cards */}
        <div className="max-w-2xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create Room */}
          <div className="bg-card border border-border p-6">
            <h2 className="text-xl font-semibold mb-4">Create a Room</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Your Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                />
              </div>
              <Button 
                onClick={handleCreateRoom} 
                className="w-full"
                disabled={isCreating}
              >
                {isCreating ? 'Creating...' : 'Create Room'}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>

          {/* Join Room */}
          <div className="bg-card border border-border p-6">
            <h2 className="text-xl font-semibold mb-4">Join a Room</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Your Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Room Code</label>
                <Input
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                />
              </div>
              <Button 
                onClick={handleJoinRoom} 
                variant="secondary" 
                className="w-full"
                disabled={isJoining}
              >
                {isJoining ? 'Joining...' : 'Join Room'}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 mt-16">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Watch YouTube videos together with friends in real-time.</p>
          <p className="mt-2">Powered by YouTube IFrame Player API</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
