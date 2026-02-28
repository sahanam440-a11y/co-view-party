import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PartyPopper, ArrowRight, Gamepad2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { generateUniqueRoomCode } from '@/lib/roomCode';

interface PartyGamesCardProps {
  sessionId: string;
  userName: string;
  onNameChange: (name: string) => void;
  updateUserName: (name: string) => void;
}

export const PartyGamesCard = ({
  sessionId,
  userName,
  onNameChange,
  updateUserName,
}: PartyGamesCardProps) => {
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
      const { error } = await supabase.from('rooms').insert({
        code,
        name: `${name.trim()}'s Party Room`,
        host_id: sessionId,
        room_type: 'party',
        playback_state: 'paused',
        playback_position: 0,
      }).select();

      if (error) {
        toast.error(`Failed to create party room: ${error.message}`);
        return;
      }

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
        'group relative overflow-hidden rounded-2xl',
        'bg-card/60 backdrop-blur-lg',
        'border border-orange-500/20',
        'p-6 md:p-7',
        'transition-all duration-500 ease-out',
        'hover:bg-card/80 hover:-translate-y-2',
        'hover:border-orange-500/40',
        'hover:shadow-[0_12px_40px_-15px_rgba(249,115,22,0.25)]',
        'animate-fade-in-up'
      )}
      style={{ animationDelay: '900ms' }}
    >
      {/* Gradient shine overlay */}
      <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-br from-orange-500/10 via-transparent to-pink-500/10" />

      {/* Floating icon */}
      <div className="absolute top-5 right-5 opacity-20 group-hover:opacity-40 transition-opacity duration-500">
        <Gamepad2 className="h-10 w-10 text-orange-500" />
      </div>

      {/* Corner glow */}
      <span className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-orange-500/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

      <div className="relative space-y-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <span className="h-7 w-1 rounded-full bg-orange-500/70 group-hover:bg-orange-500 group-hover:h-8 transition-all duration-300" />
          <div className="flex items-center gap-2">
            <PartyPopper className="h-5 w-5 text-orange-500" />
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              Party Games
            </h3>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          Truth or Dare, Never Have I Ever, Hot Takes & more! 🎉
        </p>

        {/* Feature pills */}
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="bg-blue-500/10 text-blue-400 px-2.5 py-1 rounded-full font-medium">🎯 Truth or Dare</span>
          <span className="bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full font-medium">🙅 Never Have I Ever</span>
          <span className="bg-purple-500/10 text-purple-400 px-2.5 py-1 rounded-full font-medium">👉 Most Likely To</span>
          <span className="bg-orange-500/10 text-orange-400 px-2.5 py-1 rounded-full font-medium">🔥 Hot Takes</span>
        </div>

        {/* Form */}
        <div className="space-y-3 pt-1">
          <div>
            <label className="text-sm font-medium mb-2 block text-muted-foreground">Your Name</label>
            <Input
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Enter your name"
              className="rounded-xl border-border/50 bg-background/50 focus:border-orange-500/50 transition-colors"
            />
          </div>

          <Button
            onClick={handleCreate}
            disabled={isCreating}
            className="w-full rounded-xl group/btn shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white border-0"
          >
            {isCreating ? (
              'Creating...'
            ) : (
              <>
                <PartyPopper className="h-4 w-4 mr-2" />
                Create Party Room
                <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
