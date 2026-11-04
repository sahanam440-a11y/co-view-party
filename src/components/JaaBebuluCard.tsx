import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ArrowRight, Sparkles } from 'lucide-react';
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

// Feminine silhouette (head, flowing hair, shoulders, cinched waist, flaring gown)
// in objectBoundingBox coordinates — scales with the card at any size.
const GIRL_SILHOUETTE =
  'M0.5,0 ' +
  'C0.563,0 0.615,0.047 0.615,0.11 ' + // crown of head, right
  'C0.617,0.15 0.633,0.172 0.655,0.19 ' + // hair flaring out
  'C0.672,0.208 0.672,0.244 0.645,0.26 ' + // hair curling back in
  'C0.626,0.273 0.602,0.283 0.585,0.29 ' + // to the neck
  'C0.65,0.305 0.722,0.328 0.775,0.375 ' + // shoulder
  'C0.842,0.44 0.77,0.495 0.68,0.55 ' + // arm curving into the waist
  'C0.80,0.615 0.95,0.67 0.97,0.80 ' + // gown flaring wide
  'C0.985,0.92 0.82,1 0.5,1 ' + // hem to center bottom
  'C0.18,1 0.015,0.92 0.03,0.80 ' + // hem to left
  'C0.05,0.67 0.20,0.615 0.32,0.55 ' + // left gown into waist
  'C0.23,0.495 0.158,0.44 0.225,0.375 ' + // waist up to shoulder
  'C0.278,0.328 0.35,0.305 0.415,0.29 ' + // shoulder to neck
  'C0.398,0.283 0.374,0.273 0.355,0.26 ' + // hair tip
  'C0.328,0.244 0.328,0.208 0.345,0.19 ' + // hair flare
  'C0.367,0.172 0.383,0.15 0.385,0.11 ' + // side of head
  'C0.385,0.047 0.437,0 0.5,0 Z'; // crown to top

const SPARKLES = [
  { left: '50%', top: '6%', size: 'h-1 w-1', delay: '0s' },
  { left: '32%', top: '22%', size: 'h-1.5 w-1.5', delay: '0.8s' },
  { left: '68%', top: '22%', size: 'h-1.5 w-1.5', delay: '1.6s' },
  { left: '24%', top: '38%', size: 'h-1 w-1', delay: '2.2s' },
  { left: '76%', top: '38%', size: 'h-1 w-1', delay: '0.4s' },
  { left: '18%', top: '64%', size: 'h-1.5 w-1.5', delay: '1.2s' },
  { left: '82%', top: '64%', size: 'h-1.5 w-1.5', delay: '2.6s' },
  { left: '50%', top: '90%', size: 'h-1 w-1', delay: '1.9s' },
];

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
      className="bebulu-card group relative w-full max-w-sm animate-fade-in-up transition-transform duration-500 group-hover:scale-[1.015]"
      style={{ animationDelay: '650ms', filter: 'drop-shadow(0 0 44px hsl(var(--primary) / 0.26))' }}
    >
      {/* Hidden defs for the clip shape */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="jaa-bebulu-girl" clipPathUnits="objectBoundingBox">
            <path d={GIRL_SILHOUETTE} />
          </clipPath>
        </defs>
      </svg>

      {/* Silhouette body */}
      <div
        className="relative min-h-[640px] w-full flex flex-col items-center overflow-hidden"
        style={{
          clipPath: 'url(#jaa-bebulu-girl)',
          background:
            'radial-gradient(90% 26% at 50% 6%, hsl(var(--primary) / 0.20) 0%, transparent 70%),' +
            'radial-gradient(120% 34% at 50% 88%, hsl(var(--secondary) / 0.16) 0%, transparent 72%),' +
            'linear-gradient(172deg, hsl(var(--card) / 0.97) 0%, hsl(var(--card) / 0.82) 46%, hsl(var(--primary) / 0.12) 100%)'
        }}
      >
        {/* Sparkles drifting across the silhouette */}
        {SPARKLES.map((s, i) => (
          <span
            key={i}
            className={`pointer-events-none absolute rounded-full bg-primary/80 animate-pulse-soft ${s.size}`}
            style={{ left: s.left, top: s.top, animationDelay: s.delay, boxShadow: '0 0 10px hsl(var(--primary) / 0.8)' }}
          />
        ))}

        {/* Head — glowing heart */}
        <div className="relative pt-[42px] flex flex-col items-center">
          <div className="h-12 w-12 rounded-full bg-primary/12 ring-1 ring-primary/40 flex items-center justify-center shadow-glow-primary">
            <Heart className="h-6 w-6 text-primary fill-primary/40 animate-heartbeat" />
          </div>
        </div>

        {/* Shoulders — title */}
        <div className="relative mt-24 px-8 text-center space-y-2.5">
          <h3 className="text-2xl md:text-[1.7rem] font-light tracking-[0.08em] text-foreground flex items-center justify-center gap-2">
            Jaa Bebulu
            <Sparkles className="h-4 w-4 text-secondary" />
          </h3>
          <p className="text-[10px] text-primary uppercase tracking-[0.3em]">
            Just for us
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed max-w-[190px] mx-auto">
            Our own private space. Only our password opens the door.
          </p>
        </div>

        {/* Waist — ornament */}
        <div className="relative my-auto flex flex-col items-center py-3">
          <span className="h-px w-10 bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
          <Heart className="h-4 w-4 my-1.5 text-primary/90 fill-primary/40 animate-pulse" />
          <span className="h-px w-10 bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
        </div>

        {/* Gown — entry form */}
        <div className="relative pb-10 px-10 w-full flex flex-col items-center gap-4">
          <div className="space-y-1.5 w-full flex flex-col items-center">
            <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Name</label>
            <Input
              value={userName}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="Your name"
              maxLength={30}
              className="max-w-[195px] rounded-full border-primary/25 bg-background/60 text-center text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:ring-primary/25 transition-all"
            />
          </div>
          <div className="space-y-1.5 w-full flex flex-col items-center">
            <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Secret Password</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value.toUpperCase())}
              placeholder="Our password"
              className="max-w-[195px] rounded-full border-primary/25 bg-background/60 text-center font-mono tracking-widest text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:ring-primary/25 transition-all"
              onKeyDown={(e) => e.key === 'Enter' && handleEnter()}
            />
          </div>
          <Button
            onClick={handleEnter}
            className="max-w-[230px] rounded-full py-5 font-medium bg-gradient-to-r from-primary to-secondary hover:brightness-110 text-primary-foreground border-0 shadow-md hover:shadow-glow-primary transition-all duration-300 min-h-[44px]"
            disabled={isEntering}
          >
            {isEntering ? 'Opening…' : 'Enter Our Space'}
            <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </div>
      </div>

      {/* Silhouette outline — soft rose glow tracing her shape */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="jaa-bebulu-line" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.15" />
            <stop offset="35%" stopColor="hsl(var(--primary))" stopOpacity="0.75" />
            <stop offset="70%" stopColor="hsl(var(--secondary))" stopOpacity="0.55" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <path d={GIRL_SILHOUETTE} fill="none" stroke="url(#jaa-bebulu-line)" strokeWidth="5" vectorEffect="non-scaling-stroke" opacity="0.16" />
        <path d={GIRL_SILHOUETTE} fill="none" stroke="url(#jaa-bebulu-line)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" opacity="0.7" />
      </svg>
    </div>
  );
};
