import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Zap, Play, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ButterflyLogo } from '@/components/ButterflyLogo';
import { FloatingParticles } from '@/components/FloatingParticles';
import { AnimatedHeroBackground } from '@/components/AnimatedHeroBackground';
import { FeatureCard } from '@/components/FeatureCard';
import { ActionCard } from '@/components/ActionCard';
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
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Animated hero background illustration */}
      <AnimatedHeroBackground />
      
      {/* Floating particles overlay */}
      <FloatingParticles />
      
      {/* Gradient orbs for extra depth */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-glow-pulse" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-glow-pulse" style={{ animationDelay: '1.5s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl animate-glow-pulse" style={{ animationDelay: '0.75s' }} />
      
      {/* Header */}
      <header className="relative border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 group">
            <div className="animate-butterfly-float">
              <ButterflyLogo size="md" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text">
              Manyu's play
            </span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto text-center mb-16">
          {/* Sparkle badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 mb-8 animate-fade-in-up">
            <Sparkles className="h-4 w-4 text-primary animate-pulse" />
            <span className="text-sm font-medium text-primary">Watch videos together in real-time</span>
          </div>
          
          <h1 
            className="text-4xl md:text-6xl font-bold mb-6 animate-fade-in-up"
            style={{ animationDelay: '100ms' }}
          >
            Watch Together,<br />
            <span className="bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent bg-[length:200%_auto] animate-[gradient_3s_linear_infinite]">
              Anywhere
            </span>
          </h1>
          <p 
            className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-fade-in-up"
            style={{ animationDelay: '200ms' }}
          >
            Create a room, invite your friends, and enjoy synchronized video playback with live chat and reactions.
          </p>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <FeatureCard
              icon={Users}
              title="Watch Together"
              description="Synchronized playback keeps everyone in perfect sync"
              delay={300}
            />
            <FeatureCard
              icon={Zap}
              title="Real-Time Chat"
              description="React with emojis and chat while watching"
              delay={400}
            />
            <FeatureCard
              icon={Play}
              title="Shared Playlists"
              description="Build and manage playlists together"
              delay={500}
            />
          </div>
        </div>

        {/* Action Cards */}
        <div className="max-w-2xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create Room */}
          <ActionCard title="Create a Room" variant="primary" delay={600}>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Your Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="transition-all duration-300 focus:shadow-md"
                />
              </div>
              <Button 
                onClick={handleCreateRoom} 
                className="w-full group transition-all duration-300 hover:shadow-lg"
                disabled={isCreating}
              >
                {isCreating ? 'Creating...' : 'Create Room'}
                <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </ActionCard>

          {/* Join Room */}
          <ActionCard title="Join a Room" variant="secondary" delay={700}>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Your Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="transition-all duration-300 focus:shadow-md"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Room Code</label>
                <Input
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                  className="transition-all duration-300 focus:shadow-md font-mono tracking-widest"
                />
              </div>
              <Button 
                onClick={handleJoinRoom} 
                variant="secondary" 
                className="w-full group transition-all duration-300 hover:shadow-lg"
                disabled={isJoining}
              >
                {isJoining ? 'Joining...' : 'Join Room'}
                <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </ActionCard>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative border-t border-border py-8 mt-16 bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Watch YouTube videos together with friends in real-time.</p>
          <p className="mt-2 opacity-70">Powered by YouTube IFrame Player API</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
