 import { useState } from 'react';
 import { useNavigate } from 'react-router-dom';
 import { Lock, ArrowRight, Crown } from 'lucide-react';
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
         'md:col-span-2',
         'animate-fade-in-up'
       )}
       style={{ animationDelay: '900ms' }}
     >
      {/* Subtle border glow on hover */}
      <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-stone-700/50 to-stone-800/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Main card */}
      <div className="relative rounded-2xl bg-stone-950 border border-stone-800/80 group-hover:border-stone-700/80 transition-colors duration-500 p-7 md:p-8">
        
        {/* Subtle ambient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-stone-600/5 blur-3xl pointer-events-none" />
        
        <div className="relative space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-stone-500 text-xs font-medium tracking-widest uppercase">
                <Lock className="h-3 w-3" />
                Private Access
              </div>
              <h3 className="text-2xl md:text-3xl font-light text-stone-100 tracking-tight">
                Pranabhay Mansion
              </h3>
            </div>
            <Crown className="h-6 w-6 text-stone-600 group-hover:text-stone-500 transition-colors" />
          </div>

          <p className="text-stone-500 text-sm leading-relaxed max-w-md">
            An exclusive private space. Password required to enter.
          </p>

          {/* Minimal divider */}
          <div className="h-px bg-stone-800/80" />

          {/* Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-stone-500 uppercase tracking-wider">
                Name
              </label>
              <Input
                value={userName}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Your name"
                className="rounded-lg border-stone-800 bg-stone-900/50 text-stone-200 placeholder:text-stone-600 focus:border-stone-600 focus:ring-stone-700/30 transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-stone-500 uppercase tracking-wider">
                Password
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value.toUpperCase())}
                placeholder="Enter password"
                className="rounded-lg border-stone-800 bg-stone-900/50 text-stone-200 placeholder:text-stone-600 focus:border-stone-600 focus:ring-stone-700/30 font-mono tracking-widest transition-all"
              />
            </div>
          </div>

          <Button 
            onClick={handleEnterMansion} 
            className="w-full rounded-lg py-5 font-medium group/btn bg-stone-100 hover:bg-white text-stone-900 border-0 transition-all duration-300"
            disabled={isEntering}
          >
            {isEntering ? 'Entering...' : 'Enter Mansion'}
            <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-0.5 transition-transform" />
          </Button>
         </div>
       </div>
     </div>
   );
 };