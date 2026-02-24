 import { useState } from 'react';
 import { useNavigate } from 'react-router-dom';
 import { Moon, ArrowRight, CloudMoon, Stars } from 'lucide-react';
 import { Button } from '@/components/ui/button';
 import { Input } from '@/components/ui/input';
 import { cn } from '@/lib/utils';
 import { supabase } from '@/integrations/supabase/client';
 import { toast } from 'sonner';
 
 interface SleepTogetherCardProps {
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
 
 export const SleepTogetherCard = ({
   sessionId,
   userName,
   onNameChange,
   updateUserName,
 }: SleepTogetherCardProps) => {
   const navigate = useNavigate();
   const [isCreating, setIsCreating] = useState(false);
   const [name, setName] = useState(userName);
 
   const handleNameChange = (value: string) => {
     setName(value);
     onNameChange(value);
   };
 
    const handleCreate = async () => {
      console.log('[SleepRoom] Create clicked. name:', JSON.stringify(name), 'sessionId:', sessionId);
      if (!name.trim()) {
        toast.error('Please enter your name');
        return;
      }

      if (!sessionId) {
        console.error('[SleepRoom] No sessionId');
        toast.error('Session not ready, please try again');
        return;
      }

      setIsCreating(true);
      updateUserName(name.trim());

      try {
        for (let attempt = 0; attempt < 3; attempt++) {
          const code = generateRoomCode();
          console.log('[SleepRoom] Attempt', attempt + 1, 'inserting with code:', code);
          const { data, error, status } = await supabase.from('rooms').insert({
            code,
            name: `${name.trim()}'s Sleep Room`,
            host_id: sessionId,
            room_type: 'sleep',
            playback_state: 'paused',
            playback_position: 0,
            max_participants: 2,
          }).select();

          console.log('[SleepRoom] Result - status:', status, 'error:', JSON.stringify(error), 'data:', JSON.stringify(data));

          if (error) {
            if (error.code === '23505' && attempt < 2) continue;
            console.error('[SleepRoom] Supabase error:', error.message, error.code, error.details);
            toast.error(`Failed to create sleep room: ${error.message}`);
            return;
          }

          navigate(`/room/${code}`);
          return;
        }
        toast.error('Failed to create room. Please try again.');
      } catch (err: any) {
        console.error('[SleepRoom] Catch error:', err?.message, err);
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
         'border border-indigo-500/20',
         'p-6 md:p-7',
         'transition-all duration-500 ease-out',
         'hover:bg-card/80 hover:-translate-y-2',
         'hover:border-indigo-500/40',
         'hover:shadow-[0_12px_40px_-15px_rgba(99,102,241,0.25)]',
         'animate-fade-in-up'
       )}
       style={{ animationDelay: '800ms' }}
     >
       {/* Gradient shine overlay */}
       <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-br from-indigo-500/10 via-transparent to-purple-500/10" />

       {/* Floating stars background */}
       <div className="absolute inset-0 overflow-hidden pointer-events-none">
         {[...Array(4)].map((_, i) => (
           <Stars
             key={i}
             className="absolute text-indigo-500/10 group-hover:text-indigo-500/20 transition-colors duration-500 w-4 h-4"
             style={{
               left: `${15 + i * 22}%`,
               top: `${20 + (i % 2) * 35}%`,
             }}
           />
         ))}
       </div>
 
       {/* Floating icon */}
       <div className="absolute top-5 right-5 opacity-20 group-hover:opacity-40 transition-opacity duration-500">
         <CloudMoon className="h-10 w-10 text-indigo-500" />
       </div>
 
       {/* Corner glow */}
       <span className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-indigo-500/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
 
       <div className="relative space-y-5">
         {/* Header */}
         <div className="flex items-center gap-3">
           <span className="h-7 w-1 rounded-full bg-indigo-500/70 group-hover:bg-indigo-500 group-hover:h-8 transition-all duration-300" />
           <div className="flex items-center gap-2">
             <Moon className="h-5 w-5 text-indigo-500" />
             <h3 className="text-lg font-semibold tracking-tight text-foreground">
               Sleep Together
             </h3>
           </div>
         </div>
 
         <p className="text-sm text-muted-foreground">
           Listen to relaxing music together while falling asleep 💤
         </p>
 
         {/* Feature pills */}
         <div className="flex flex-wrap gap-2 text-xs">
           <span className="bg-indigo-500/10 text-indigo-400 px-2.5 py-1 rounded-full font-medium">🎵 Synced Music</span>
           <span className="bg-purple-500/10 text-purple-400 px-2.5 py-1 rounded-full font-medium">😴 Sleep Sounds</span>
           <span className="bg-muted/50 text-muted-foreground px-2.5 py-1 rounded-full font-medium">👥 2 People</span>
         </div>
 
         {/* Form */}
         <div className="space-y-3 pt-1">
           <div>
             <label className="text-sm font-medium mb-2 block text-muted-foreground">Your Name</label>
             <Input
               value={name}
               onChange={(e) => handleNameChange(e.target.value)}
               placeholder="Enter your name"
               className="rounded-xl border-border/50 bg-background/50 focus:border-indigo-500/50 transition-colors"
             />
           </div>
 
           <Button
             onClick={handleCreate}
             disabled={isCreating}
             className="w-full rounded-xl group/btn shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white border-0"
           >
             {isCreating ? (
               'Creating...'
             ) : (
               <>
                 <Moon className="h-4 w-4 mr-2" />
                 Create Sleep Room
                 <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
               </>
             )}
           </Button>
         </div>
       </div>
     </div>
   );
 };