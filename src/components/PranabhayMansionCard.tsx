 import { useState } from 'react';
 import { useNavigate } from 'react-router-dom';
 import { Castle, Lock, ArrowRight, Crown, Sparkles, Gem, Star } from 'lucide-react';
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
         'group relative overflow-hidden rounded-3xl',
         'md:col-span-2',
         'animate-fade-in-up'
       )}
       style={{ animationDelay: '900ms' }}
     >
       {/* Animated border gradient */}
       <div className="absolute -inset-[2px] rounded-3xl bg-gradient-to-r from-amber-400 via-yellow-300 via-orange-400 to-amber-400 opacity-75 blur-sm group-hover:opacity-100 group-hover:blur-md transition-all duration-700 animate-pulse" />
       <div className="absolute -inset-[1px] rounded-3xl bg-gradient-to-r from-amber-500 via-yellow-400 via-orange-500 to-amber-500 opacity-90" 
         style={{ 
           backgroundSize: '300% 100%',
           animation: 'shimmer 3s linear infinite'
         }} 
       />
       
       {/* Main card content */}
       <div className="relative rounded-3xl bg-gradient-to-br from-amber-950/95 via-stone-900/95 to-orange-950/95 backdrop-blur-xl p-6 md:p-8">
         
         {/* Luxury pattern overlay */}
         <div className="absolute inset-0 rounded-3xl opacity-5 pointer-events-none"
           style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23fbbf24' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
           }}
         />
 
         {/* Floating animated stars */}
         <div className="absolute inset-0 overflow-hidden pointer-events-none">
           {[...Array(12)].map((_, i) => (
             <Star
               key={i}
               className="absolute text-amber-400/30 group-hover:text-amber-300/50 transition-all duration-1000"
               style={{
                 width: `${8 + (i % 3) * 4}px`,
                 height: `${8 + (i % 3) * 4}px`,
                 left: `${5 + i * 8}%`,
                 top: `${10 + (i % 4) * 22}%`,
                 animation: `float ${3 + (i % 3)}s ease-in-out infinite`,
                 animationDelay: `${i * 0.2}s`,
                 fill: 'currentColor'
               }}
             />
           ))}
         </div>
 
         {/* Premium corner decorations */}
         <div className="absolute top-0 left-0 w-20 h-20 pointer-events-none">
           <div className="absolute top-3 left-3 w-8 h-[2px] bg-gradient-to-r from-amber-400 to-transparent" />
           <div className="absolute top-3 left-3 w-[2px] h-8 bg-gradient-to-b from-amber-400 to-transparent" />
         </div>
         <div className="absolute top-0 right-0 w-20 h-20 pointer-events-none">
           <div className="absolute top-3 right-3 w-8 h-[2px] bg-gradient-to-l from-amber-400 to-transparent" />
           <div className="absolute top-3 right-3 w-[2px] h-8 bg-gradient-to-b from-amber-400 to-transparent" />
         </div>
         <div className="absolute bottom-0 left-0 w-20 h-20 pointer-events-none">
           <div className="absolute bottom-3 left-3 w-8 h-[2px] bg-gradient-to-r from-amber-400 to-transparent" />
           <div className="absolute bottom-3 left-3 w-[2px] h-8 bg-gradient-to-t from-amber-400 to-transparent" />
         </div>
         <div className="absolute bottom-0 right-0 w-20 h-20 pointer-events-none">
           <div className="absolute bottom-3 right-3 w-8 h-[2px] bg-gradient-to-l from-amber-400 to-transparent" />
           <div className="absolute bottom-3 right-3 w-[2px] h-8 bg-gradient-to-t from-amber-400 to-transparent" />
         </div>
 
         {/* Crown icon with glow */}
         <div className="absolute top-4 right-4 md:top-6 md:right-6">
           <div className="relative">
             <div className="absolute inset-0 bg-amber-400/40 blur-xl rounded-full scale-150" />
             <Crown className="relative h-10 w-10 md:h-12 md:w-12 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]" />
           </div>
         </div>
 
         {/* Multiple glow effects */}
         <div className="absolute -top-20 -left-20 w-40 h-40 bg-amber-500/20 rounded-full blur-3xl" />
         <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-orange-500/15 rounded-full blur-3xl" />
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-yellow-500/5 rounded-full blur-3xl" />
 
         <div className="relative space-y-6">
           {/* VIP Badge */}
           <div className="flex items-center gap-2">
             <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-400/30">
               <Gem className="h-3.5 w-3.5 text-amber-400" />
               <span className="text-xs font-bold text-amber-300 tracking-wider">VIP ACCESS</span>
             </div>
           </div>
 
           {/* Header */}
           <div className="space-y-2">
             <div className="flex items-center gap-3">
               <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-400/20">
                 <Castle className="h-6 w-6 text-amber-400" />
               </div>
               <div>
                 <h3 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-200 bg-clip-text text-transparent">
                   Pranabhay Mansion
                 </h3>
                 <p className="text-amber-400/60 text-sm font-medium">Exclusive Private Estate</p>
               </div>
             </div>
           </div>
 
           <p className="text-amber-100/70 text-sm md:text-base leading-relaxed">
             Enter the most exclusive space — a private sanctuary reserved for distinguished guests only. Password required. 🏰✨
           </p>
 
           {/* Premium feature pills */}
           <div className="flex flex-wrap gap-2">
             <span className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500/15 to-amber-500/5 text-amber-300 px-3 py-1.5 rounded-full text-xs font-semibold border border-amber-400/20">
               <Lock className="h-3 w-3" />
               Password Protected
             </span>
             <span className="flex items-center gap-1.5 bg-gradient-to-r from-orange-500/15 to-orange-500/5 text-orange-300 px-3 py-1.5 rounded-full text-xs font-semibold border border-orange-400/20">
               <Crown className="h-3 w-3" />
               Royal Access
             </span>
             <span className="flex items-center gap-1.5 bg-gradient-to-r from-yellow-500/15 to-yellow-500/5 text-yellow-300 px-3 py-1.5 rounded-full text-xs font-semibold border border-yellow-400/20">
               <Sparkles className="h-3 w-3" />
               Premium Features
             </span>
           </div>
 
           {/* Elegant divider */}
           <div className="flex items-center gap-4">
             <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
             <Sparkles className="h-4 w-4 text-amber-400/50" />
             <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
           </div>
 
           {/* Form */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="space-y-2">
               <label className="text-sm font-medium text-amber-200/80 flex items-center gap-2">
                 <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                 Your Name
               </label>
               <Input
                 value={userName}
                 onChange={(e) => onNameChange(e.target.value)}
                 placeholder="Enter your name"
                 className="rounded-xl border-amber-400/20 bg-amber-950/50 text-amber-100 placeholder:text-amber-400/40 focus:border-amber-400/50 focus:ring-amber-400/20 transition-all duration-300"
               />
             </div>
             <div className="space-y-2">
               <label className="text-sm font-medium text-amber-200/80 flex items-center gap-2">
                 <Lock className="w-3.5 h-3.5 text-amber-400" />
                 Secret Password
               </label>
               <Input
                 type="password"
                 value={password}
                 onChange={(e) => setPassword(e.target.value.toUpperCase())}
                 placeholder="Enter mansion password"
                 className="rounded-xl border-amber-400/20 bg-amber-950/50 text-amber-100 placeholder:text-amber-400/40 focus:border-amber-400/50 focus:ring-amber-400/20 font-mono tracking-widest transition-all duration-300"
               />
             </div>
           </div>
 
           <Button 
             onClick={handleEnterMansion} 
             className="w-full rounded-xl py-6 text-base font-bold group/btn shadow-[0_0_30px_rgba(251,191,36,0.3)] hover:shadow-[0_0_50px_rgba(251,191,36,0.5)] transition-all duration-500 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 hover:from-amber-400 hover:via-yellow-400 hover:to-orange-400 text-amber-950 border-0"
             disabled={isEntering}
           >
             <Castle className="h-5 w-5 mr-2" />
             {isEntering ? 'Opening the Gates...' : 'Enter the Mansion'}
             <ArrowRight className="h-5 w-5 ml-2 group-hover/btn:translate-x-1 transition-transform" />
           </Button>
         </div>
       </div>
 
       {/* CSS for animations */}
       <style>{`
         @keyframes shimmer {
           0% { background-position: 100% 50%; }
           100% { background-position: -100% 50%; }
         }
         @keyframes float {
           0%, 100% { transform: translateY(0) rotate(0deg); opacity: 0.3; }
           50% { transform: translateY(-10px) rotate(10deg); opacity: 0.6; }
         }
       `}</style>
     </div>
   );
 };