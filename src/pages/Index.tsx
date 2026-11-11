import { useState } from 'react';
import { Download, Share, CheckCircle } from 'lucide-react';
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
import { JaaBebuluCard } from '@/components/JaaBebuluCard';
import { JenniAhensCard } from '@/components/JenniAhensCard';
import { PartyGamesCard } from '@/components/PartyGamesCard';
import { AccessGate } from '@/components/AccessGate';
import { useSession } from '@/hooks/useSession';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { toast } from 'sonner';

const Index = () => {
  const { sessionId, userName, updateUserName } = useSession();
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [name, setName] = useState(userName);
  const [isApproved, setIsApproved] = useState(false);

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

  const handleApproved = (approvedName: string) => {
    setName(approvedName);
    updateUserName(approvedName);
    setIsApproved(true);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <MoonlightBackground showMoon={false} />
      <HeroSection />

      <main className="relative pt-8 md:pt-12">
        {/* Access Gate — shown before approval */}
        {!isApproved && (
          <AccessGate onApproved={handleApproved} initialName={name} sessionId={sessionId} />
        )}

        {/* Room content — only visible after approval */}
        {isApproved && (
          <>
            {/* Section: Get Started */}
            <section className="container mx-auto px-4 pb-8 md:pb-10">
              <div className="max-w-6xl mx-auto">
                <div className="flex items-center gap-3 mb-7 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                  <div className="h-9 w-1 rounded-full bg-gradient-to-b from-primary to-secondary shadow-glow-primary" />
                  <h2 className="text-xl md:text-2xl font-bold tracking-tight text-luxe">Get Started</h2>
                  <div className="flex-1 h-px ml-2 bg-gradient-to-r from-white/15 to-transparent" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <RoomCreationFlow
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
                <div className="flex items-center gap-3 mb-7 animate-fade-in-up" style={{ animationDelay: '400ms' }}>
                  <div className="h-9 w-1 rounded-full bg-gradient-to-b from-primary to-secondary shadow-glow-primary" />
                  <h2 className="text-xl md:text-2xl font-bold tracking-tight text-luxe">Special Rooms</h2>
                  <div className="flex-1 h-px ml-2 bg-gradient-to-r from-white/15 to-transparent" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <MusicRoomCard sessionId={sessionId} userName={name} onNameChange={setName} updateUserName={updateUserName} />
                  <LoveBirdsCard sessionId={sessionId} userName={name} onNameChange={setName} updateUserName={updateUserName} />
                  <FocusRoomCard sessionId={sessionId} userName={name} onNameChange={setName} updateUserName={updateUserName} />
                  <SleepTogetherCard sessionId={sessionId} userName={name} onNameChange={setName} updateUserName={updateUserName} />
                </div>
              </div>
            </section>

            {/* Section: Just Us — private couple space */}
            <section className="container mx-auto pb-8 md:pb-10">
              <div className="max-w-6xl mx-auto">
                <div className="flex items-center gap-3 mb-7 animate-fade-in-up" style={{ animationDelay: '550ms' }}>
                  <div className="h-9 w-1 rounded-full bg-gradient-to-b from-secondary to-primary shadow-glow-primary" />
                  <h2 className="text-xl md:text-2xl font-bold tracking-tight text-luxe">Just Us</h2>
                  <div className="flex-1 h-px ml-2 bg-gradient-to-r from-white/15 to-transparent" />
                </div>
                <div className="flex justify-center">
                  <JaaBebuluCard userName={name} onNameChange={setName} updateUserName={updateUserName} />
                </div>
              </div>
            </section>

            {/* Section: a direct, private entry to Jenni Ahens' room */}
            <section className="container mx-auto px-4 pb-8 md:pb-10">
              <div className="max-w-6xl mx-auto">
                <div className="flex items-center gap-3 mb-7 animate-fade-in-up" style={{ animationDelay: '625ms' }}>
                  <div className="h-9 w-1 rounded-full bg-gradient-to-b from-secondary to-primary shadow-glow-primary" />
                  <h2 className="text-xl md:text-2xl font-bold tracking-tight text-luxe">A Space for Jenni</h2>
                  <div className="flex-1 h-px ml-2 bg-gradient-to-r from-white/15 to-transparent" />
                </div>
                <JenniAhensCard />
              </div>
            </section>

            {/* Section: Exclusive */}
            <section className="container mx-auto px-4 pb-12 md:pb-16">
              <div className="max-w-6xl mx-auto">
                <div className="flex items-center gap-3 mb-7 animate-fade-in-up" style={{ animationDelay: '700ms' }}>
                  <div className="h-9 w-1 rounded-full bg-gradient-to-b from-secondary to-primary shadow-glow-primary" />
                  <h2 className="text-xl md:text-2xl font-bold tracking-tight text-luxe">Exclusive</h2>
                  <div className="flex-1 h-px ml-2 bg-gradient-to-r from-white/15 to-transparent" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <PartyGamesCard sessionId={sessionId} userName={name} onNameChange={setName} updateUserName={updateUserName} />
                  <PranabhayMansionCard userName={name} onNameChange={setName} updateUserName={updateUserName} />
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="relative mt-8 pb-0">
        <MountainSilhouette />
        <div className="relative z-10 pt-32 pb-8">
          <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
            <p className="drop-shadow-sm">Watch videos and listen to music together with friends in real-time.</p>
            <p className="mt-2 text-xs text-muted-foreground/60">Built by Ahens</p>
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
