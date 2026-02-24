 import { cn } from '@/lib/utils';
 
 export const SleepRoomBackground = () => {
   return (
     <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
       {/* Deep night sky gradient */}
       <div className="absolute inset-0 bg-gradient-to-b from-[hsl(var(--background))] via-[hsl(220,30%,8%)] to-[hsl(220,35%,4%)]" />
       
       {/* Subtle stars */}
       <div className="absolute inset-0">
         {Array.from({ length: 50 }).map((_, i) => (
           <div
             key={i}
             className="absolute w-0.5 h-0.5 bg-foreground/20 rounded-full animate-pulse"
             style={{
               left: `${Math.random() * 100}%`,
               top: `${Math.random() * 60}%`,
               animationDelay: `${Math.random() * 5}s`,
               animationDuration: `${3 + Math.random() * 4}s`,
             }}
           />
         ))}
       </div>
       
       {/* Soft moon glow */}
       <div 
         className="absolute w-32 h-32 rounded-full bg-secondary/5 blur-3xl"
         style={{ top: '10%', right: '15%' }}
       />
       
       {/* Bottom gradient fade */}
       <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-background to-transparent" />
     </div>
   );
 };