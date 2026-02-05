 import { useState } from 'react';
 import { useNavigate } from 'react-router-dom';
 import { Castle, Lock, ArrowRight, Crown, Sparkles } from 'lucide-react';
 import { Button } from '@/components/ui/button';
 import { Input } from '@/components/ui/input';
 import { cn } from '@/lib/utils';
 import { supabase } from '@/integrations/supabase/client';
 import { toast } from 'sonner';
 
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
     if (!userName.trim()) {
       toast.error('Please enter your name');
       return;
     }
 
     if (!password.trim()) {
       toast.error('Please enter the password');
       return;
     }
 
     setIsEntering(true);
     updateUserName(userName.trim());
 
     // Check password
     const { data: room } = await supabase
       .from('rooms')
       .select('code, room_password')
       .eq('code', 'PRANABHAY')
       .maybeSingle();
 
     if (!room) {
       toast.error('Mansion not found');
       setIsEntering(false);
       return;
     }
 
     if (room.room_password !== password.toUpperCase()) {
       toast.error('Incorrect password');
       setIsEntering(false);
       return;
     }
 
     navigate('/room/PRANABHAY');
   };
 
   return (
     <div
       className={cn(
         'group relative overflow-hidden rounded-2xl',
         'bg-card/60 backdrop-blur-lg',
         'border border-amber-500/20',
         'p-6 md:p-7',
         'transition-all duration-500 ease-out',
         'hover:bg-card/80 hover:-translate-y-2',
         'hover:border-amber-500/40',
         'hover:shadow-[0_12px_40px_-15px_rgba(245,158,11,0.25)]',
         'animate-fade-in-up',
         'md:col-span-2'
       )}
       style={{ animationDelay: '900ms' }}
     >
       {/* Gradient shine overlay */}
       <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-br from-amber-500/10 via-transparent to-orange-500/10" />

       {/* Floating sparkles background */}
       <div className="absolute inset-0 overflow-hidden pointer-events-none">
         {[...Array(5)].map((_, i) => (
           <Sparkles
             key={i}
             className="absolute text-amber-500/10 group-hover:text-amber-500/20 transition-colors duration-500 w-4 h-4"
             style={{
               left: `${10 + i * 18}%`,
               top: `${15 + (i % 3) * 30}%`,
             }}
           />
         ))}
       </div>

       {/* Floating icon */}
       <div className="absolute top-5 right-5 opacity-20 group-hover:opacity-40 transition-opacity duration-500">
         <Crown className="h-10 w-10 text-amber-500" />
       </div>

       {/* Corner glow */}
       <span className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-amber-500/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

       <div className="relative space-y-5">
         {/* Header */}
         <div className="flex items-center gap-3">
           <span className="h-7 w-1 rounded-full bg-amber-500/70 group-hover:bg-amber-500 group-hover:h-8 transition-all duration-300" />
           <div className="flex items-center gap-2">
             <Castle className="h-5 w-5 text-amber-500" />
             <h3 className="text-lg font-semibold tracking-tight text-foreground">
               Pranabhay Mansion House
             </h3>
           </div>
           <Lock className="h-4 w-4 ml-auto text-amber-500/60" />
         </div>

         <p className="text-sm text-muted-foreground">
           A private mansion — password required to enter 🏰
         </p>

         {/* Feature pills */}
         <div className="flex flex-wrap gap-2 text-xs">
           <span className="bg-amber-500/10 text-amber-500 px-2.5 py-1 rounded-full font-medium">🔒 Private</span>
           <span className="bg-orange-500/10 text-orange-400 px-2.5 py-1 rounded-full font-medium">👑 Exclusive</span>
           <span className="bg-muted/50 text-muted-foreground px-2.5 py-1 rounded-full font-medium">✨ Special</span>
         </div>

         {/* Form */}
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
           <div>
             <label className="text-sm font-medium mb-2 block text-muted-foreground">Your Name</label>
             <Input
               value={userName}
               onChange={(e) => onNameChange(e.target.value)}
               placeholder="Enter your name"
               className="rounded-xl border-border/50 bg-background/50 focus:border-amber-500/50 transition-colors"
             />
           </div>
           <div>
             <label className="text-sm font-medium mb-2 block text-muted-foreground">Password</label>
             <Input
               type="password"
               value={password}
               onChange={(e) => setPassword(e.target.value.toUpperCase())}
               placeholder="Enter mansion password"
               className="rounded-xl border-border/50 bg-background/50 focus:border-amber-500/50 font-mono tracking-widest transition-colors"
             />
           </div>
         </div>

         <Button 
           onClick={handleEnterMansion} 
           className="w-full rounded-xl group/btn shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white border-0"
           disabled={isEntering}
         >
           {isEntering ? 'Entering...' : 'Enter Mansion'}
           <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
         </Button>
         </div>
     </div>
   );
 };