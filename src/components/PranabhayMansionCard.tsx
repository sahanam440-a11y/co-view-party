 import { useState } from 'react';
 import { useNavigate } from 'react-router-dom';
 import { Home, Lock, ArrowRight } from 'lucide-react';
 import { Button } from '@/components/ui/button';
 import { Input } from '@/components/ui/input';
 import { ActionCard } from '@/components/ActionCard';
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
     <ActionCard 
       title="Pranabhay Mansion House" 
       variant="primary" 
       delay={600}
       className="md:col-span-2"
     >
       <div className="flex items-center gap-2 mb-4 text-primary">
         <Home className="h-5 w-5 text-primary" />
         <span className="text-sm font-medium">Private Mansion</span>
         <Lock className="h-4 w-4 ml-auto text-primary" />
       </div>
       
       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
         <div>
           <label className="text-sm font-medium mb-2 block">Your Name</label>
           <Input
             value={userName}
             onChange={(e) => onNameChange(e.target.value)}
             placeholder="Enter your name"
             className="transition-all duration-300 focus:shadow-md"
           />
         </div>
         <div>
           <label className="text-sm font-medium mb-2 block">Password</label>
           <Input
             type="password"
             value={password}
             onChange={(e) => setPassword(e.target.value.toUpperCase())}
             placeholder="Enter mansion password"
             className="transition-all duration-300 focus:shadow-md font-mono tracking-widest"
           />
         </div>
       </div>
       
       <Button 
         onClick={handleEnterMansion} 
         className="w-full mt-4 group transition-all duration-300 hover:shadow-lg"
         disabled={isEntering}
       >
         {isEntering ? 'Entering...' : 'Enter Mansion'}
         <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
       </Button>
     </ActionCard>
   );
 };