 import { useMemo } from 'react';
 
 interface SnowflakeProps {
   id: number;
   size: number;
   left: number;
   delay: number;
   duration: number;
   opacity: number;
 }
 
 const Snowflake = ({ size, left, delay, duration, opacity }: SnowflakeProps) => {
   return (
     <div
       className="fixed pointer-events-none z-[5]"
       style={{
         width: `${size}px`,
         height: `${size}px`,
         left: `${left}%`,
         top: '-10px',
         opacity,
         animation: `snowfall ${duration}s linear ${delay}s infinite`,
       }}
     >
       <div 
         className="w-full h-full rounded-full bg-white/80"
         style={{
           boxShadow: '0 0 4px rgba(255, 255, 255, 0.5)',
         }}
       />
     </div>
   );
 };
 
 export const Snowfall = () => {
   // Generate snowflakes once
   const snowflakes = useMemo<SnowflakeProps[]>(() => {
    return Array.from({ length: 12 }, (_, i) => ({
       id: i,
      size: Math.random() * 3 + 1.5, // 1.5-4.5px
       left: Math.random() * 100,
       delay: Math.random() * 10,
      duration: Math.random() * 6 + 10, // 10-16s (slower)
      opacity: Math.random() * 0.3 + 0.2, // 0.2-0.5 (more subtle)
     }));
   }, []);
 
   return (
     <>
       <style>{`
         @keyframes snowfall {
           0% {
             transform: translateY(0) translateX(0) rotate(0deg);
           }
           25% {
             transform: translateY(25vh) translateX(10px) rotate(90deg);
           }
           50% {
             transform: translateY(50vh) translateX(-10px) rotate(180deg);
           }
           75% {
             transform: translateY(75vh) translateX(10px) rotate(270deg);
           }
           100% {
             transform: translateY(105vh) translateX(0) rotate(360deg);
           }
         }
       `}</style>
       {snowflakes.map((flake) => (
         <Snowflake key={flake.id} {...flake} />
       ))}
     </>
   );
 };