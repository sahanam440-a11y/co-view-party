import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { generateUniqueRoomCode } from '@/lib/roomCode';
import { withRetry } from '@/lib/supabaseRetry';
import cardImage from '@/assets/card-love-birds.jpg';

interface LoveBirdsCardProps {
  sessionId: string;
  userName: string;
  onNameChange: (name: string) => void;
  updateUserName: (name: string) => void;
}

export const LoveBirdsCard = ({ sessionId, userName, onNameChange, updateUserName }: LoveBirdsCardProps) => {
  const navigate = useNavigate();
  const [name, setName] = useState(userName);
  const [isCreating, setIsCreating] = useState(false);

  const handleNameChange = (value: string) => {
    setName(value);
    onNameChange(value);
  };

  const handleCreateRoom = async () => {
    if (!name.trim()) { toast.error('Please enter your name'); return; }
    if (!sessionId) { toast.error('Session not ready'); return; }

    setIsCreating(true);
    updateUserName(name.trim());

    try {
      const code = await generateUniqueRoomCode();
      await withRetry(async () => {
        const { error } = await supabase.from('rooms').insert({
          code, name: `${name.trim()}'s Love Nest 💕`, host_id: sessionId,
          playback_state: 'paused', playback_position: 0,
          room_type: 'lovebirds', max_participants: 2,
        }).select();
        if (error) throw error;
      });
      navigate(`/room/${code}`);
    } catch (err: any) {
      toast.error(err?.message || 'Network error.');
    } finally { setIsCreating(false); }
  };

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl shimmer-overlay',
        'glass-premium ring-luxe',
        'border border-[hsl(330_90%_62%/0.35)]',
        'p-5 md:p-6',
        'transition-all duration-700 ease-out',
        'hover:-translate-y-1.5',
        'hover:border-[hsl(330_90%_62%/0.7)]',
        'hover:shadow-[0_30px_70px_-20px_hsl(330_90%_62%/0.65),0_0_50px_-15px_hsl(290_92%_65%/0.45)]',
        'animate-fade-in-up'
      )}
      style={{ animationDelay: '400ms' }}
    >
      <div className="absolute inset-0 rounded-2xl overflow-hidden">
        <img src={cardImage} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-45 transition-opacity duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/70 to-card/30" />
      </div>

      <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-[linear-gradient(135deg,hsl(330_90%_62%/0.18),transparent_50%,hsl(290_92%_65%/0.18))]" />

      <div className="absolute top-4 right-4 opacity-30 group-hover:opacity-70 transition-opacity duration-500">
        <Sparkles className="h-8 w-8 text-[hsl(330_90%_62%)]" />
      </div>

      <span className="pointer-events-none absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-[hsl(330_90%_62%/0.25)] blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

      <div className="relative space-y-4">
        <div className="flex items-center gap-3">
          <span className="h-6 w-1 rounded-full bg-[hsl(330_90%_62%)] shadow-[0_0_12px_hsl(330_90%_62%/0.8)] group-hover:h-7 transition-all duration-300" />
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-[hsl(330_90%_62%)]" fill="currentColor" />
            <h3 className="text-base font-semibold tracking-tight text-foreground">Love Birds</h3>
          </div>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed">
          Private space for couples — only 2 can join 💕
        </p>

        <div className="flex flex-wrap gap-1.5 text-xs">
          <span className="bg-pink-500/10 text-pink-400 px-2 py-0.5 rounded-full font-medium">💕 Couples Only</span>
          <span className="bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded-full font-medium">🎮 Love Games</span>
          <span className="bg-muted/50 text-muted-foreground px-2 py-0.5 rounded-full font-medium">🔒 Private</span>
        </div>

        <div className="space-y-2.5 pt-1">
          <div>
            <label className="text-xs font-medium mb-1.5 block text-muted-foreground uppercase tracking-wider">Your Name</label>
            <Input
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Enter your name"
              className="rounded-xl border-border/50 bg-background/50 focus:border-[hsl(330_90%_62%/0.6)] transition-colors"
            />
          </div>

          <Button
            onClick={handleCreateRoom}
            disabled={isCreating}
            className="w-full rounded-xl group/btn shadow-md hover:shadow-lg transition-all duration-300 bg-[linear-gradient(135deg,hsl(330_90%_62%),hsl(290_92%_65%))] hover:brightness-110 text-white border-0 min-h-[44px]"
          >
            {isCreating ? 'Creating...' : (
              <>
                <Heart className="h-4 w-4 mr-2" fill="currentColor" />
                Create Love Nest
                <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
