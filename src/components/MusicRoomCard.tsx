import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Music, ArrowRight, Headphones } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { generateUniqueRoomCode } from '@/lib/roomCode';
import { withRetry } from '@/lib/supabaseRetry';
import cardImage from '@/assets/card-music-room.jpg';

interface MusicRoomCardProps {
  sessionId: string;
  userName: string;
  onNameChange: (name: string) => void;
  updateUserName: (name: string) => void;
}

export const MusicRoomCard = ({
  sessionId,
  userName,
  onNameChange,
  updateUserName,
}: MusicRoomCardProps) => {
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState(userName);

  const handleNameChange = (value: string) => {
    setName(value);
    onNameChange(value);
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }
    if (!sessionId) {
      toast.error('Session not ready, please try again');
      return;
    }

    setIsCreating(true);
    updateUserName(name.trim());

    try {
      const code = await generateUniqueRoomCode();
      await withRetry(async () => {
        const { error } = await supabase.from('rooms').insert({
          code,
          name: `${name.trim()}'s Music Room`,
          host_id: sessionId,
          room_type: 'music',
          playback_state: 'paused',
          playback_position: 0,
        }).select();
        if (error) throw error;
      });
      navigate(`/room/${code}`);
    } catch (err: any) {
      toast.error(err?.message || 'Network error. Please check your connection.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl shimmer-overlay',
        'glass-premium ring-luxe',
        'border border-purple-500/25',
        'p-5 md:p-6',
        'transition-all duration-700 ease-out',
        'hover:-translate-y-1.5',
        'hover:border-purple-400/50',
        'hover:shadow-[0_30px_60px_-25px_rgba(168,85,247,0.55)]',
        'animate-fade-in-up'
      )}
      style={{ animationDelay: '300ms' }}
    >
      {/* Card background image */}
      <div className="absolute inset-0 rounded-2xl overflow-hidden">
        <img src={cardImage} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-45 transition-opacity duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/70 to-card/30" />
      </div>

      <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-br from-purple-500/10 via-transparent to-pink-500/10" />

      <div className="absolute top-4 right-4 opacity-20 group-hover:opacity-40 transition-opacity duration-500">
        <Headphones className="h-8 w-8 text-purple-500" />
      </div>

      <span className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-purple-500/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

      <div className="relative space-y-4">
        <div className="flex items-center gap-3">
          <span className="h-6 w-1 rounded-full bg-purple-500/70 group-hover:bg-purple-500 group-hover:h-7 transition-all duration-300" />
          <div className="flex items-center gap-2">
            <Music className="h-4 w-4 text-purple-500" />
            <h3 className="text-base font-semibold tracking-tight text-foreground">
              Music Room
            </h3>
          </div>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed">
          Listen to YouTube songs together — audio only
        </p>

        <div className="flex flex-wrap gap-1.5 text-xs">
          <span className="bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded-full font-medium">🎵 Audio Only</span>
          <span className="bg-pink-500/10 text-pink-400 px-2 py-0.5 rounded-full font-medium">🔍 Search</span>
          <span className="bg-muted/50 text-muted-foreground px-2 py-0.5 rounded-full font-medium">📋 Queue</span>
        </div>

        <div className="space-y-2.5 pt-1">
          <div>
            <label className="text-xs font-medium mb-1.5 block text-muted-foreground uppercase tracking-wider">Your Name</label>
            <Input
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Enter your name"
              className="rounded-xl border-border/50 bg-background/50 focus:border-purple-500/50 transition-colors"
            />
          </div>

          <Button
            onClick={handleCreate}
            disabled={isCreating}
            className="w-full rounded-xl group/btn shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 min-h-[44px]"
          >
            {isCreating ? 'Creating...' : (
              <>
                Create Music Room
                <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
