import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, ArrowRight, Clock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }

    setIsCreating(true);
    updateUserName(name.trim());

    const code = generateRoomCode();

    const { error } = await supabase.from('rooms').insert({
      code,
      name: `${name.trim()}'s Focus Room`,
      host_id: sessionId,
      room_type: 'pomodoro',
      playback_state: 'paused',
      playback_position: 0,
    });

    if (error) {
      toast.error('Failed to create focus room');
      setIsCreating(false);
      return;
    }

    navigate(`/room/${code}`);
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/50 bg-gradient-to-br from-primary/10 via-card/80 to-purple-500/10 backdrop-blur-md p-6 shadow-lg hover:shadow-xl transition-all duration-500 hover:border-primary/30">
      {/* Background decoration */}
      <div className="absolute -top-12 -right-12 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl" />
      
      {/* Floating brain icon */}
      <div className="absolute top-4 right-4 animate-pulse">
        <div className="relative">
          <Brain className="h-8 w-8 text-primary/40" />
          <Sparkles className="h-3 w-3 text-yellow-400 absolute -top-1 -right-1" />
        </div>
      </div>

      <div className="relative space-y-4">
        {/* Header */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/20">
              <Clock className="h-4 w-4 text-primary" />
            </div>
            <h3 className="text-lg font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
              Focus Mode Room
            </h3>
          </div>
          <p className="text-sm text-muted-foreground pl-10">
            Pomodoro timer with focus & break cycles
          </p>
        </div>

        {/* Features list */}
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="bg-primary/10 text-primary px-2 py-1 rounded-full">⏱️ 25/5 Timer</span>
          <span className="bg-purple-500/10 text-purple-400 px-2 py-1 rounded-full">🧘 Focus Mode</span>
          <span className="bg-green-500/10 text-green-400 px-2 py-1 rounded-full">☕ Break Mode</span>
          <span className="bg-yellow-500/10 text-yellow-400 px-2 py-1 rounded-full">🏆 Streaks</span>
        </div>

        {/* Form */}
        <div className="space-y-3 pt-2">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Your Name</label>
            <Input
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Enter your name"
              className="bg-background/50 border-border/50 focus:border-primary/50 transition-colors"
            />
          </div>
          
          <Button
            onClick={handleCreate}
            disabled={isCreating}
            className="w-full group bg-gradient-to-r from-primary to-purple-500 hover:from-primary/90 hover:to-purple-500/90 transition-all duration-300"
          >
            {isCreating ? (
              'Creating...'
            ) : (
              <>
                Create Focus Room
                <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
