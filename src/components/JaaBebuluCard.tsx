import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { isNameBlocked, BLOCKED_NAME_MESSAGE } from '@/lib/nameBlocklist';

interface JaaBebuluCardProps {
  userName: string;
  onNameChange: (name: string) => void;
  updateUserName: (name: string) => void;
}

const ROOM_CODE = 'JAABEBULU';

export const JaaBebuluCard = ({ userName, onNameChange, updateUserName }: JaaBebuluCardProps) => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [isEntering, setIsEntering] = useState(false);

  const handleEnter = async () => {
    if (!userName.trim()) { toast.error('Please enter your name'); return; }
    if (isNameBlocked(userName.trim())) { toast.error(BLOCKED_NAME_MESSAGE); return; }
    if (!password.trim()) { toast.error('Please enter the password'); return; }

    setIsEntering(true);
    updateUserName(userName.trim());

    try {
      const { data: room, error } = await supabase
        .from('rooms').select('code, room_password')
        .eq('code', ROOM_CODE).maybeSingle();

      if (error) { toast.error('Failed to connect.'); return; }
      if (!room) { toast.error('Room not found'); return; }
      if (room.room_password !== password.toUpperCase()) { toast.error('Incorrect password'); return; }

      navigate(`/room/${ROOM_CODE}`);
    } catch (err) {
      toast.error('Network error.');
    } finally { setIsEntering(false); }
  };

  return (
    <div
      className="group relative w-full max-w-sm animate-fade-in-up"
      style={{ animationDelay: '650ms', filter: 'drop-shadow(0 0 34px hsl(var(--primary) / 0.22))' }}
    >
      {/* Hourglass (feminine silhouette) clip shape — responsive via objectBoundingBox */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="jaa-bebulu-hourglass" clipPathUnits="objectBoundingBox">
            <path d="M0.5,0 C0.8,0 1,0.04 1,0.14 L1,0.20 C1,0.30 0.95,0.36 0.80,0.42 C0.70,0.46 0.70,0.54 0.80,0.58 C0.95,0.64 1,0.70 1,0.80 L1,0.86 C1,0.96 0.8,1 0.5,1 C0.2,1 0,0.96 0,0.86 L0,0.80 C0,0.70 0.05,0.64 0.20,0.58 C0.30,0.54 0.30,0.46 0.20,0.42 C0.05,0.36 0,0.30 0,0.20 L0,0.14 C0,0.04 0.2,0 0.5,0 Z" />
          </clipPath>
        </defs>
      </svg>

      <div
        className="relative min-h-[560px] w-full flex flex-col items-center transition-transform duration-500 group-hover:scale-[1.01]"
        style={{
          clipPath: 'url(#jaa-bebulu-hourglass)',
          background: 'linear-gradient(168deg, hsl(var(--card) / 0.96) 0%, hsl(var(--card) / 0.78) 46%, hsl(var(--card) / 0.92) 100%)'
        }}
      >
        {/* Ambient glows */}
        <span className="pointer-events-none absolute top-8 left-1/2 -translate-x-1/2 h-40 w-56 rounded-full bg-primary/15 blur-3xl" />
        <span className="pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 h-40 w-64 rounded-full bg-secondary/15 blur-3xl" />

        {/* Top lobe — title */}
        <div className="relative pt-14 px-10 text-center space-y-3">
          <div className="mx-auto h-14 w-14 rounded-full bg-primary/10 ring-1 ring-primary/30 flex items-center justify-center shadow-glow-primary">
            <Heart className="h-7 w-7 text-primary fill-primary/30" />
          </div>
          <h3 className="text-2xl md:text-3xl font-light tracking-wide text-foreground">
            Jaa Bebulu
          </h3>
          <p className="text-xs text-muted-foreground uppercase tracking-[0.25em]">
            Just for us
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-[240px] mx-auto">
            Our own private space. Only our password opens the door.
          </p>
        </div>

        {/* Waist ornament */}
        <div className="relative my-auto flex flex-col items-center">
          <span className="h-px w-14 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
          <Heart className="h-4 w-4 my-2 text-primary/80 fill-primary/40 animate-pulse" />
          <span className="h-px w-14 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        </div>

        {/* Bottom lobe — entry */}
        <div className="relative pb-12 px-12 w-full space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest text-center block">Name</label>
            <Input
              value={userName}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="Your name"
              maxLength={30}
              className="mx-auto max-w-[240px] rounded-full border-primary/25 bg-background/60 text-center text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:ring-primary/25 transition-all"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest text-center block">Secret Password</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value.toUpperCase())}
              placeholder="Our password"
              className="mx-auto max-w-[240px] rounded-full border-primary/25 bg-background/60 text-center font-mono tracking-widest text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:ring-primary/25 transition-all"
              onKeyDown={(e) => e.key === 'Enter' && handleEnter()}
            />
          </div>
          <Button
            onClick={handleEnter}
            className="w-full rounded-full py-5 font-medium bg-gradient-to-r from-primary to-secondary hover:brightness-110 text-primary-foreground border-0 shadow-md hover:shadow-glow-primary transition-all duration-300 min-h-[44px]"
            disabled={isEntering}
          >
            {isEntering ? 'Opening…' : 'Enter Our Space'}
            <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </div>
      </div>
    </div>
  );
};
