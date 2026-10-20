import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ArrowRight, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { isNameBlocked, BLOCKED_NAME_MESSAGE } from '@/lib/nameBlocklist';

interface PranabhayMansionCardProps {
  userName: string;
  onNameChange: (name: string) => void;
  updateUserName: (name: string) => void;
}

export const PranabhayMansionCard = ({
  userName,
  onNameChange,
  updateUserName,
}: PranabhayMansionCardProps) => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [isEntering, setIsEntering] = useState(false);

  const handleEnterMansion = async () => {
    if (!userName.trim()) { toast.error('Please enter your name'); return; }
    if (isNameBlocked(userName.trim())) { toast.error(BLOCKED_NAME_MESSAGE); return; }
    if (!password.trim()) { toast.error('Please enter the password'); return; }

    setIsEntering(true);
    updateUserName(userName.trim());

    try {
      const { data: room, error } = await supabase
        .from('rooms').select('code, room_password')
        .eq('code', 'PRANABHAY').maybeSingle();

      if (error) { toast.error('Failed to connect.'); return; }
      if (!room) { toast.error('Mansion not found'); return; }
      if (room.room_password !== password.toUpperCase()) { toast.error('Incorrect password'); return; }

      navigate('/room/PRANABHAY');
    } catch (err) {
      toast.error('Network error.');
    } finally { setIsEntering(false); }
  };

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl',
        'animate-fade-in-up'
      )}
      style={{ animationDelay: '800ms' }}
    >
      {/* Moonlit edge accent */}
      <div
        className="absolute -inset-[1px] rounded-2xl opacity-60 group-hover:opacity-100 transition-opacity duration-700"
        style={{
          background: 'linear-gradient(135deg, transparent 40%, hsl(var(--primary) / 0.16) 50%, transparent 60%)',
          backgroundSize: '200% 200%',
          animation: 'subtleShine 4s ease-in-out infinite'
        }}
      />

      {/* Main card */}
      <div className="relative rounded-2xl bg-card/80 border border-primary/20 group-hover:border-primary/40 transition-all duration-500 p-5 md:p-6 shadow-cinematic backdrop-blur-xl">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-primary/5 blur-3xl pointer-events-none" />
        <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-primary/35 to-transparent" />

        <div className="relative space-y-4">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-primary/80 text-xs font-medium tracking-widest uppercase">
                <Lock className="h-3 w-3" />
                Private Access
              </div>
              <h3 className="text-xl md:text-2xl font-light text-foreground tracking-tight">
                Ahens Mansion
              </h3>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-primary/15 blur-md rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <Crown className="relative h-5 w-5 text-primary/70 group-hover:text-primary transition-colors duration-300" />
            </div>
          </div>

          <p className="text-muted-foreground text-sm leading-relaxed">
            An exclusive private space. Password required.
          </p>

          <div className="h-px bg-border/80" />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</label>
              <Input
                value={userName}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Your name"
                className="rounded-lg border-border bg-background/60 text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:ring-primary/20 transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value.toUpperCase())}
                placeholder="Enter password"
                className="rounded-lg border-border bg-background/60 text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:ring-primary/20 font-mono tracking-widest transition-all"
              />
            </div>
          </div>

          <Button
            onClick={handleEnterMansion}
            className="w-full rounded-lg py-5 font-medium group/btn bg-gradient-to-r from-primary to-secondary hover:brightness-105 text-primary-foreground border-0 shadow-md hover:shadow-glow-primary transition-all duration-300 min-h-[44px]"
            disabled={isEntering}
          >
            {isEntering ? 'Entering...' : 'Enter Mansion'}
            <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-0.5 transition-transform" />
          </Button>
        </div>
      </div>

      <style>{`
        @keyframes subtleShine {
          0%, 100% { background-position: 200% 200%; }
          50% { background-position: 0% 0%; }
        }
      `}</style>
    </div>
  );
};
