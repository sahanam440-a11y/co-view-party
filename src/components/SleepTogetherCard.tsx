 import { useState } from 'react';
 import { useNavigate } from 'react-router-dom';
 import { Moon, ArrowRight, Music } from 'lucide-react';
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
     if (!name.trim()) {
       toast.error('Please enter your name');
       return;
     }
 
     setIsCreating(true);
     updateUserName(name.trim());
 
     const code = generateRoomCode();
 
     const { error } = await supabase.from('rooms').insert({
       code,
       name: `${name.trim()}'s Sleep Room`,
       host_id: sessionId,
       room_type: 'sleep',
       playback_state: 'paused',
       playback_position: 0,
       max_participants: 2,
     });
 
     if (error) {
       toast.error('Failed to create sleep room');
       setIsCreating(false);
       return;
     }
 
     navigate(`/room/${code}`);
   };
 
   return (
     <div
       className={cn(
         'group relative overflow-hidden rounded-2xl',
         'bg-card/60 backdrop-blur-lg',
         'border border-border/30',
         'p-6 md:p-7',
         'transition-all duration-500 ease-out',
         'hover:bg-card/80 hover:-translate-y-2',
         'hover:border-secondary/40',
         'hover:shadow-[0_12px_40px_-15px_hsl(var(--secondary)/0.2)]',
         'animate-fade-in-up'
       )}
       style={{ animationDelay: '800ms' }}
     >
       {/* Gradient shine overlay */}
       <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-br from-secondary/10 via-transparent to-primary/5" />
 
       {/* Floating icon */}
       <div className="absolute top-5 right-5 opacity-20 group-hover:opacity-40 transition-opacity duration-500">
         <Moon className="h-10 w-10 text-secondary" />
       </div>
 
       {/* Corner glow */}
       <span className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-secondary/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
 
       <div className="relative space-y-5">
         {/* Header */}
         <div className="flex items-center gap-3">
           <span className="h-7 w-1 rounded-full bg-secondary/70 group-hover:bg-secondary group-hover:h-8 transition-all duration-300" />
           <div className="flex items-center gap-2">
             <Moon className="h-5 w-5 text-secondary" />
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
           <span className="bg-secondary/10 text-secondary-foreground px-2.5 py-1 rounded-full font-medium">🎵 Synced Music</span>
           <span className="bg-primary/10 text-primary px-2.5 py-1 rounded-full font-medium">😴 Sleep Sounds</span>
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
               className="rounded-xl border-border/50 bg-background/50 focus:border-secondary/50 transition-colors"
             />
           </div>
 
           <Button
             onClick={handleCreate}
             disabled={isCreating}
             variant="secondary"
             className="w-full rounded-xl group/btn shadow-md hover:shadow-lg transition-all duration-300"
           >
             {isCreating ? (
               'Creating...'
             ) : (
               <>
                 <Music className="h-4 w-4 mr-2" />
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