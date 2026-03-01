import { useState } from 'react';
import { Users, Zap, Play, Download, Share, CheckCircle, Music, Heart, Brain, Moon, PartyPopper, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HeroSection } from '@/components/HeroSection';
import { MoonlightBackground } from '@/components/MoonlightBackground';
import { MountainSilhouette } from '@/components/MountainSilhouette';
import { RoomCreationFlow } from '@/components/RoomCreationFlow';
import { LoveBirdsCard } from '@/components/LoveBirdsCard';
import { FocusRoomCard } from '@/components/FocusRoomCard';
import { SleepTogetherCard } from '@/components/SleepTogetherCard';
import { MusicRoomCard } from '@/components/MusicRoomCard';
import { PranabhayMansionCard } from '@/components/PranabhayMansionCard';
import { PartyGamesCard } from '@/components/PartyGamesCard';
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

  const features = [
    { icon: Play, label: 'Synced Playback' },
    { icon: Users, label: 'Watch Together' },
    { icon: Zap, label: 'Real-Time Chat' },
    { icon: Music, label: 'Shared Playlists' },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      <MoonlightBackground />
      <HeroSection />

      <main className="relative">
        {/* Compact Feature Strip */}
        <div className="container mx-auto px-4 py-6 md:py-8">
          <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-card/40 backdrop-blur-sm border border-border/20 text-muted-foreground text-xs font-medium animate-fade-in-up"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <f.icon className="h-3.5 w-3.5 text-primary" />
                <span>{f.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Section: Get Started */}
        <section className="container mx-auto px-4 pb-8 md:pb-10">
          <div className="max-w-6xl mx-auto">
            {/* Section header */}
            <div className="flex items-center gap-3 mb-6 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              <div className="h-8 w-1 rounded-full bg-primary/60" />
              <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">Get Started</h2>
            </div>

            {/* Create/Join + Music Room side by side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <RoomCreationFlow
                sessionId={sessionId}
                userName={name}
                onNameChange={setName}
                updateUserName={updateUserName}
              />
              <MusicRoomCard
                sessionId={sessionId}
                userName={name}
                onNameChange={setName}
                updateUserName={updateUserName}
              />
            </div>
          </div>
        </section>

        {/* Section: Special Rooms */}
        <section className="container mx-auto px-4 pb-8 md:pb-10">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-3 mb-6 animate-fade-in-up" style={{ animationDelay: '400ms' }}>
              <div className="h-8 w-1 rounded-full bg-pink-500/60" />
              <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">Special Rooms</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <LoveBirdsCard
                sessionId={sessionId}
                userName={name}
                onNameChange={setName}
                updateUserName={updateUserName}
              />
              <FocusRoomCard
                sessionId={sessionId}
                userName={name}
                onNameChange={setName}
                updateUserName={updateUserName}
              />
              <SleepTogetherCard
                sessionId={sessionId}
                userName={name}
                onNameChange={setName}
                updateUserName={updateUserName}
              />
              <PartyGamesCard
                sessionId={sessionId}
                userName={name}
                onNameChange={setName}
                updateUserName={updateUserName}
              />
            </div>
          </div>
        </section>

        {/* Section: Exclusive */}
        <section className="container mx-auto px-4 pb-12 md:pb-16">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-3 mb-6 animate-fade-in-up" style={{ animationDelay: '700ms' }}>
              <div className="h-8 w-1 rounded-full bg-amber-600/60" />
              <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">Exclusive</h2>
            </div>

            <div className="max-w-md mx-auto md:mx-0">
              <PranabhayMansionCard
                userName={name}
                onNameChange={setName}
                updateUserName={updateUserName}
              />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative mt-8 pb-0">
        <MountainSilhouette />
        <div className="relative z-10 pt-32 pb-8">
          <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
            <p className="drop-shadow-sm">Watch videos and listen to music together with friends in real-time.</p>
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
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
