import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Zap, Play, ArrowRight, Download, Share, CheckCircle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { HeroSection } from '@/components/HeroSection';
import { MoonlightBackground } from '@/components/MoonlightBackground';
import { MountainSilhouette } from '@/components/MountainSilhouette';
import { FeatureCard } from '@/components/FeatureCard';
import { ActionCard } from '@/components/ActionCard';
import { LoveBirdsCard } from '@/components/LoveBirdsCard';
import { FocusRoomCard } from '@/components/FocusRoomCard';
import { useSession } from '@/hooks/useSession';
import { usePWAInstall } from '@/hooks/usePWAInstall';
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
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [name, setName] = useState(userName);
  const [roomCode, setRoomCode] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  const handleInstallClick = async () => {
    if (isIOS) {
      toast.info('Tap the Share button, then "Add to Home Screen"', {
        duration: 5000,
      });
      return;
    }
    
    const installed = await promptInstall();
    if (installed) {
      toast.success('App installed successfully!');
    }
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
    <div className="min-h-screen relative overflow-hidden">
      {/* Moonlight Background - Stars, Moon, Night Sky */}
      <MoonlightBackground />
      
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-20">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer">
            {/* Animated Play Icon with Glow */}
            <div className="relative">
              <div className="absolute inset-0 bg-primary/40 rounded-full blur-lg animate-pulse" />
              <div className="relative w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Play className="h-5 w-5 text-primary-foreground fill-current ml-0.5" />
              </div>
            </div>
            {/* Brand Name with Sparkle */}
            <div className="flex items-center gap-1">
              <span className="text-2xl font-bold bg-gradient-to-r from-primary via-white to-secondary bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                Manyu's Play
              </span>
              <Sparkles className="h-4 w-4 text-primary animate-pulse" />
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section with AI-generated image */}
      <HeroSection />

      {/* Main Content */}
      <main className="relative container mx-auto px-4 py-12 md:py-16">
        {/* Features */}
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <FeatureCard
              icon={Users}
              title="Watch & Listen Together"
              description="Synchronized playback keeps everyone in perfect sync"
              delay={100}
            />
            <FeatureCard
              icon={Zap}
              title="Real-Time Chat"
              description="React with emojis and chat while watching"
              delay={200}
            />
            <FeatureCard
              icon={Play}
              title="Shared Playlists"
              description="Build and manage playlists together"
              delay={300}
            />
          </div>
        </div>

        {/* Action Cards */}
        <div className="max-w-2xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create Room */}
          <ActionCard title="Create a Room" variant="primary" delay={400}>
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
          <ActionCard title="Join a Room" variant="secondary" delay={500}>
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

          {/* Love Birds Library */}
          <LoveBirdsCard 
            sessionId={sessionId}
            userName={name}
            onNameChange={setName}
            updateUserName={updateUserName}
          />

          {/* Focus Mode Room (Pomodoro) */}
          <FocusRoomCard
            sessionId={sessionId}
            userName={name}
            onNameChange={setName}
            updateUserName={updateUserName}
          />
        </div>
      </main>

      {/* Footer with Mountain Silhouette */}
      <footer className="relative mt-16 pb-0">
        {/* Mountain silhouette background */}
        <MountainSilhouette />
        
        {/* Footer content */}
        <div className="relative z-10 pt-32 pb-8">
          <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
            <p className="drop-shadow-sm">Watch videos and listen to music together with friends in real-time.</p>
            
            {/* Install App Button */}
            <div className="mt-4 flex justify-center">
              {isInstalled ? (
                <div className="flex items-center gap-2 text-primary">
                  <CheckCircle className="h-4 w-4" />
                  <span>App Installed</span>
                </div>
              ) : (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleInstallClick}
                  className="gap-2"
                >
                  {isIOS ? (
                    <>
                      <Share className="h-4 w-4" />
                      Add to Home Screen
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      Install App
                    </>
                  )}
                </Button>
              )}
            </div>
            
            <p className="mt-4 opacity-70">powered by <a href="https://www.pranabhaytechsolutions.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary transition-colors">Pranabhay Tech Solutions</a></p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
