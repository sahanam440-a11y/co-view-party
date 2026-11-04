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

// Woman's torso silhouette — chest curving in to a slim waist and flaring out
// to full hips (no head, cropped at the collarbones and thighs), in
// objectBoundingBox coordinates so it scales with the card at any size.
const WOMAN_TORSO =
  'M0.26,0 ' +
  'C0.36,0.04 0.44,0.05 0.5,0.05 ' + // collarbone dip
  'C0.56,0.05 0.64,0.04 0.74,0 ' +
  'C0.80,0.05 0.835,0.13 0.815,0.22 ' + // chest curve out
  'C0.79,0.31 0.70,0.37 0.67,0.46 ' + // ribs curving into the waist
  'C0.655,0.54 0.70,0.615 0.83,0.69 ' + // waist sweeping out to the hip
  'C0.93,0.755 0.965,0.84 0.955,0.92 ' + // full hip curve
  'C0.945,0.985 0.78,1 0.5,1 ' + // thigh to center bottom
  'C0.22,1 0.055,0.985 0.045,0.92 ' + // left thigh
  'C0.035,0.84 0.07,0.755 0.17,0.69 ' + // left hip
  'C0.30,0.615 0.345,0.54 0.33,0.46 ' + // hip into left waist
  'C0.30,0.37 0.21,0.31 0.185,0.22 ' + // waist up the left ribs
  'C0.165,0.13 0.20,0.05 0.26,0 Z'; // left chest to collarbone

const SPARKLES = [
  { left: '50%', top: '4%', size: 'h-1 w-1', delay: '0s' },
  { left: '30%', top: '12%', size: 'h-1.5 w-1.5', delay: '0.8s' },
  { left: '70%', top: '12%', size: 'h-1.5 w-1.5', delay: '1.6s' },
  { left: '34%', top: '46%', size: 'h-1 w-1', delay: '2.2s' },
  { left: '66%', top: '46%', size: 'h-1 w-1', delay: '0.4s' },
  { left: '14%', top: '78%', size: 'h-1.5 w-1.5', delay: '1.2s' },
  { left: '86%', top: '78%', size: 'h-1.5 w-1.5', delay: '2.6s' },
  { left: '50%', top: '93%', size: 'h-1 w-1', delay: '1.9s' },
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
            <path d={WOMAN_TORSO} />
          </clipPath>
        </defs>
      </svg>

      {/* Silhouette body */}
      <div
        className="relative min-h-[620px] w-full flex flex-col items-center overflow-hidden"
        style={{
          clipPath: 'url(#jaa-bebulu-girl)',
          background:
            'radial-gradient(80% 22% at 50% 12%, hsl(var(--primary) / 0.22) 0%, transparent 70%),' +
            'radial-gradient(110% 30% at 50% 86%, hsl(var(--secondary) / 0.18) 0%, transparent 72%),' +
            'linear-gradient(172deg, hsl(var(--card) / 0.97) 0%, hsl(var(--card) / 0.80) 44%, hsl(var(--primary) / 0.14) 100%)'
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

        {/* Chest — glowing heart and title */}
        <div className="relative pt-14 flex flex-col items-center text-center">
          <div className="mb-3 h-9 w-9 rounded-full bg-primary/12 ring-1 ring-primary/40 flex items-center justify-center shadow-glow-primary">
            <Heart className="h-5 w-5 text-primary fill-primary/40 animate-heartbeat" />
          </div>
          <h3 className="text-2xl md:text-[1.7rem] font-light tracking-[0.08em] text-foreground flex items-center justify-center gap-2">
            Jaa Bebulu
            <Sparkles className="h-4 w-4 text-secondary" />
          </h3>
          <p className="mt-2 text-[10px] text-primary uppercase tracking-[0.3em]">
            Just for us
          </p>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed max-w-[170px] mx-auto">
            Our own private space. Only our password opens the door.
          </p>
        </div>

        {/* Waist — ornament sitting on her slim waist */}
        <div className="relative my-auto flex flex-col items-center py-2">
          <span className="h-px w-8 bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
          <Heart className="h-4 w-4 my-1.5 text-primary/90 fill-primary/40 animate-pulse" />
          <span className="h-px w-8 bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
        </div>

        {/* Hips — entry form resting on her curves */}
        <div className="relative pb-9 px-8 w-full flex flex-col items-center gap-4">
          <div className="space-y-1.5 w-full flex flex-col items-center">
            <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Name</label>
            <Input
              value={userName}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="Your name"
              maxLength={30}
              className="max-w-[180px] rounded-full border-primary/25 bg-background/60 text-center text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:ring-primary/25 transition-all"
            />
          </div>
          <div className="space-y-1.5 w-full flex flex-col items-center">
            <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Secret Password</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value.toUpperCase())}
              placeholder="Our password"
              className="max-w-[190px] rounded-full border-primary/25 bg-background/60 text-center font-mono tracking-widest text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:ring-primary/25 transition-all"
              onKeyDown={(e) => e.key === 'Enter' && handleEnter()}
            />
          </div>
          <Button
            onClick={handleEnter}
            className="max-w-[240px] rounded-full py-5 font-medium bg-gradient-to-r from-primary to-secondary hover:brightness-110 text-primary-foreground border-0 shadow-md hover:shadow-glow-primary transition-all duration-300 min-h-[44px]"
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
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.2" />
            <stop offset="45%" stopColor="hsl(var(--primary))" stopOpacity="0.75" />
            <stop offset="72%" stopColor="hsl(var(--secondary))" stopOpacity="0.55" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <path d={WOMAN_TORSO} fill="none" stroke="url(#jaa-bebulu-line)" strokeWidth="5" vectorEffect="non-scaling-stroke" opacity="0.16" />
        <path d={WOMAN_TORSO} fill="none" stroke="url(#jaa-bebulu-line)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" opacity="0.7" />
      </svg>
    </div>
  );
};
