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
  
      try {
        const { data: room, error } = await supabase
          .from('rooms')
          .select('code, room_password')
          .eq('code', 'PRANABHAY')
          .maybeSingle();
  
        if (error) {
          console.error('Mansion lookup error:', error);
          toast.error('Failed to connect. Please try again.');
          return;
        }

        if (!room) {
          toast.error('Mansion not found');
          return;
        }
  
        if (room.room_password !== password.toUpperCase()) {
          toast.error('Incorrect password');
          return;
        }
  
        navigate('/room/PRANABHAY');
      } catch (err) {
        console.error('Network error entering mansion:', err);
        toast.error('Network error. Please check your connection and try again.');
      } finally {
        setIsEntering(false);
      }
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
      {/* Animated subtle glow ring */}
      <div 
        className="absolute -inset-[1px] rounded-2xl opacity-60 group-hover:opacity-100 transition-opacity duration-700"
        style={{
          background: 'linear-gradient(135deg, transparent 40%, rgba(168, 162, 158, 0.3) 50%, transparent 60%)',
          backgroundSize: '200% 200%',
          animation: 'subtleShine 4s ease-in-out infinite'
        }}
      />
      
      {/* Main card */}
      <div className="relative rounded-2xl bg-stone-950 border border-stone-800/80 group-hover:border-stone-600/60 transition-all duration-500 p-7 md:p-8">
        
        {/* Subtle ambient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-stone-600/5 blur-3xl pointer-events-none" />
        
        {/* Gold accent line at top */}
        <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-amber-600/40 to-transparent" />
        
        <div className="relative space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-amber-600/70 text-xs font-medium tracking-widest uppercase">
                <Lock className="h-3 w-3" />
                Private Access
              </div>
              <h3 className="text-2xl md:text-3xl font-light text-stone-100 tracking-tight">
                Pranabhay Mansion
              </h3>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-amber-500/20 blur-md rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <Crown className="relative h-6 w-6 text-amber-600/60 group-hover:text-amber-500/80 transition-colors duration-300" />
            </div>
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
            className="w-full rounded-lg py-5 font-medium group/btn bg-gradient-to-r from-stone-100 to-stone-200 hover:from-white hover:to-stone-100 text-stone-900 border-0 shadow-lg shadow-stone-900/50 hover:shadow-xl hover:shadow-stone-800/50 transition-all duration-300"
            disabled={isEntering}
          >
            {isEntering ? 'Entering...' : 'Enter Mansion'}
            <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-0.5 transition-transform" />
          </Button>
         </div>
       </div>
      
      {/* Keyframes */}
      <style>{`
        @keyframes subtleShine {
          0%, 100% { background-position: 200% 200%; }
          50% { background-position: 0% 0%; }
        }
      `}</style>
     </div>
   );
 };