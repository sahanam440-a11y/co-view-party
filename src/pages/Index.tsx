import { useState } from 'react';
import { Users, Zap, Play, Download, Share, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HeroSection } from '@/components/HeroSection';
import { MoonlightBackground } from '@/components/MoonlightBackground';
import { MountainSilhouette } from '@/components/MountainSilhouette';
import { FeatureCard } from '@/components/FeatureCard';
import { RoomCreationFlow } from '@/components/RoomCreationFlow';
import { LoveBirdsCard } from '@/components/LoveBirdsCard';
import { FocusRoomCard } from '@/components/FocusRoomCard';
import { SleepTogetherCard } from '@/components/SleepTogetherCard';
import { MusicRoomCard } from '@/components/MusicRoomCard';
import { PranabhayMansionCard } from '@/components/PranabhayMansionCard';
import { useSession } from '@/hooks/useSession';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { toast } from 'sonner';

const Index = () => {
  const { sessionId, userName, updateUserName } = useSession();
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [name, setName] = useState(userName);

  const handleInstallClick = async () => {
    if (isIOS) {
      toast.info('Tap the Share button, then "Add to Home Screen"', { duration: 5000 });
      return;
    }
    const installed = await promptInstall();
    if (installed) {
      toast.success('App installed successfully!');
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Announcement Banner - Remove this block when no longer needed */}
      <div className="relative z-50 bg-destructive text-destructive-foreground text-center py-4 px-4 text-base md:text-lg font-bold animate-pulse shadow-lg">
        🚨 IMPORTANT: I lost my Bottled App account! Contact me on Snapchat 👻 — <span className="underline decoration-2 text-lg md:text-xl">manyu123</span> 🚨
      </div>

      {/* Moonlight Background - Stars, Moon, Night Sky */}
      <MoonlightBackground />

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
          <RoomCreationFlow
            sessionId={sessionId}
            userName={name}
            onNameChange={setName}
            updateUserName={updateUserName}
          />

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

           {/* Sleep Together Room */}
           <SleepTogetherCard
             sessionId={sessionId}
             userName={name}
             onNameChange={setName}
             updateUserName={updateUserName}
           />

           {/* Music Room */}
           <MusicRoomCard
             sessionId={sessionId}
             userName={name}
             onNameChange={setName}
             updateUserName={updateUserName}
           />

           {/* Pranabhay Mansion House - Private Room */}
           <PranabhayMansionCard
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
