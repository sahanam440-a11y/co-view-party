import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
 import { Brain, ArrowRight, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface FocusRoomCardProps {
  sessionId: string;
  userName: string;
  onNameChange: (name: string) => void;
  updateUserName: (name: string) => void;
}

const generateRoomCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

export const FocusRoomCard = ({
  sessionId,
  userName,
  onNameChange,
  updateUserName,
}: FocusRoomCardProps) => {
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState(userName);

  const handleNameChange = (value: string) => {
    setName(value);
    onNameChange(value);
  };

  const handleCreate = async () => {
    console.log('[FocusRoom] Create clicked. name:', JSON.stringify(name), 'sessionId:', sessionId);
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }

    if (!sessionId) {
      console.error('[FocusRoom] No sessionId');
      toast.error('Session not ready, please try again');
      return;
    }

    setIsCreating(true);
    updateUserName(name.trim());

    try {
      for (let attempt = 0; attempt < 3; attempt++) {
        const code = generateRoomCode();
        console.log('[FocusRoom] Attempt', attempt + 1, 'inserting with code:', code);
        const { data, error, status } = await supabase.from('rooms').insert({
          code,
          name: `${name.trim()}'s Focus Room`,
          host_id: sessionId,
          room_type: 'pomodoro',
          playback_state: 'paused',
          playback_position: 0,
        }).select();

        console.log('[FocusRoom] Result - status:', status, 'error:', JSON.stringify(error), 'data:', JSON.stringify(data));

        if (error) {
          if (error.code === '23505' && attempt < 2) continue;
          console.error('[FocusRoom] Supabase error:', error.message, error.code, error.details);
          toast.error(`Failed to create focus room: ${error.message}`);
          return;
        }

        navigate(`/room/${code}`);
        return;
      }
      toast.error('Failed to create room. Please try again.');
    } catch (err: any) {
      console.error('[FocusRoom] Catch error:', err?.message, err);
      toast.error('Network error. Please check your connection and try again.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl',
        'bg-card/60 backdrop-blur-lg',
         'border border-emerald-500/20',
        'p-6 md:p-7',
        'transition-all duration-500 ease-out',
        'hover:bg-card/80 hover:-translate-y-2',
         'hover:border-emerald-500/40',
         'hover:shadow-[0_12px_40px_-15px_rgba(16,185,129,0.25)]',
        'animate-fade-in-up'
      )}
      style={{ animationDelay: '700ms' }}
    >
      {/* Gradient shine overlay */}
       <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-br from-emerald-500/10 via-transparent to-teal-500/10" />

      {/* Floating icon */}
      <div className="absolute top-5 right-5 opacity-20 group-hover:opacity-40 transition-opacity duration-500">
         <Brain className="h-10 w-10 text-emerald-500" />
      </div>

      {/* Corner glow */}
       <span className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-emerald-500/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

      <div className="relative space-y-5">
        {/* Header */}
        <div className="flex items-center gap-3">
           <span className="h-7 w-1 rounded-full bg-emerald-500/70 group-hover:bg-emerald-500 group-hover:h-8 transition-all duration-300" />
          <div className="flex items-center gap-2">
             <Timer className="h-5 w-5 text-emerald-500" />
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              Focus Mode Room
            </h3>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          Pomodoro timer with focus & break cycles
        </p>

        {/* Feature pills */}
        <div className="flex flex-wrap gap-2 text-xs">
           <span className="bg-emerald-500/10 text-emerald-500 px-2.5 py-1 rounded-full font-medium">⏱️ 25/5 Timer</span>
           <span className="bg-teal-500/10 text-teal-400 px-2.5 py-1 rounded-full font-medium">🧘 Focus</span>
          <span className="bg-muted/50 text-muted-foreground px-2.5 py-1 rounded-full font-medium">☕ Breaks</span>
        </div>

        {/* Form */}
        <div className="space-y-3 pt-1">
          <div>
            <label className="text-sm font-medium mb-2 block text-muted-foreground">Your Name</label>
            <Input
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Enter your name"
               className="rounded-xl border-border/50 bg-background/50 focus:border-emerald-500/50 transition-colors"
            />
          </div>

          <Button
            onClick={handleCreate}
            disabled={isCreating}
             className="w-full rounded-xl group/btn shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white border-0"
          >
            {isCreating ? (
              'Creating...'
            ) : (
              <>
                Create Focus Room
                <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
