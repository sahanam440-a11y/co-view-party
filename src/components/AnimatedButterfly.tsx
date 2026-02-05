 import { cn } from '@/lib/utils';
 
 interface AnimatedButterflyProps {
   className?: string;
   size?: 'sm' | 'md' | 'lg';
 }
 
 export const AnimatedButterfly = ({ className, size = 'lg' }: AnimatedButterflyProps) => {
   const sizeClasses = {
     sm: 'w-16 h-16',
     md: 'w-24 h-24',
     lg: 'w-32 h-32 md:w-40 md:h-40 lg:w-48 lg:h-48',
   };
 
   return (
     <div className={cn("relative", sizeClasses[size], className)}>
       {/* Glow effect behind butterfly */}
       <div className="absolute inset-0 bg-primary/40 rounded-full blur-3xl scale-150 animate-pulse" />
       
       {/* SVG Butterfly */}
       <svg
         viewBox="0 0 100 100"
         className="relative w-full h-full drop-shadow-[0_0_20px_rgba(168,85,247,0.8)]"
         style={{ filter: 'drop-shadow(0 0 10px rgba(236, 72, 153, 0.6))' }}
       >
         <defs>
           {/* Gradient for wings */}
           <linearGradient id="wingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
             <stop offset="0%" stopColor="hsl(270, 80%, 60%)" />
             <stop offset="50%" stopColor="hsl(320, 80%, 60%)" />
             <stop offset="100%" stopColor="hsl(280, 90%, 70%)" />
           </linearGradient>
           
           {/* Shimmer gradient */}
           <linearGradient id="shimmer" x1="0%" y1="0%" x2="100%" y2="0%">
             <stop offset="0%" stopColor="rgba(255,255,255,0)" />
             <stop offset="50%" stopColor="rgba(255,255,255,0.4)" />
             <stop offset="100%" stopColor="rgba(255,255,255,0)" />
           </linearGradient>
           
           {/* Glow filter */}
           <filter id="glow">
             <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
             <feMerge>
               <feMergeNode in="coloredBlur"/>
               <feMergeNode in="SourceGraphic"/>
             </feMerge>
           </filter>
         </defs>
         
         {/* Left Wing - Upper */}
        <g className="origin-[50px_50px] animate-wing-flap">
           <path
             d="M50 50 C35 35, 15 25, 10 40 C5 55, 20 70, 35 65 C40 63, 45 58, 50 50"
             fill="url(#wingGradient)"
             filter="url(#glow)"
             opacity="0.9"
           />
           <path
             d="M50 50 C40 40, 25 30, 15 38 C12 48, 25 60, 38 58 C42 56, 46 54, 50 50"
             fill="url(#shimmer)"
             opacity="0.5"
           />
         </g>
         
         {/* Left Wing - Lower */}
        <g className="origin-[50px_50px] animate-wing-flap" style={{ animationDelay: '0.05s' }}>
           <path
             d="M50 50 C40 55, 25 65, 20 75 C18 82, 30 85, 42 75 C46 70, 48 60, 50 50"
             fill="url(#wingGradient)"
             filter="url(#glow)"
             opacity="0.85"
           />
         </g>
         
         {/* Right Wing - Upper */}
        <g className="origin-[50px_50px] animate-wing-flap-right">
           <path
             d="M50 50 C65 35, 85 25, 90 40 C95 55, 80 70, 65 65 C60 63, 55 58, 50 50"
             fill="url(#wingGradient)"
             filter="url(#glow)"
             opacity="0.9"
           />
           <path
             d="M50 50 C60 40, 75 30, 85 38 C88 48, 75 60, 62 58 C58 56, 54 54, 50 50"
             fill="url(#shimmer)"
             opacity="0.5"
           />
         </g>
         
         {/* Right Wing - Lower */}
        <g className="origin-[50px_50px] animate-wing-flap-right" style={{ animationDelay: '0.05s' }}>
           <path
             d="M50 50 C60 55, 75 65, 80 75 C82 82, 70 85, 58 75 C54 70, 52 60, 50 50"
             fill="url(#wingGradient)"
             filter="url(#glow)"
             opacity="0.85"
           />
         </g>
         
         {/* Body */}
         <ellipse
           cx="50"
           cy="50"
           rx="3"
           ry="12"
           fill="hsl(280, 60%, 30%)"
           className="drop-shadow-lg"
         />
         
         {/* Head */}
         <circle
           cx="50"
           cy="36"
           r="4"
           fill="hsl(280, 60%, 35%)"
         />
         
         {/* Antennae */}
         <path
           d="M48 34 Q44 28, 42 24"
           stroke="hsl(280, 60%, 40%)"
           strokeWidth="1"
           fill="none"
         />
         <circle cx="42" cy="24" r="1.5" fill="hsl(320, 80%, 60%)" className="animate-pulse" />
         
         <path
           d="M52 34 Q56 28, 58 24"
           stroke="hsl(280, 60%, 40%)"
           strokeWidth="1"
           fill="none"
         />
         <circle cx="58" cy="24" r="1.5" fill="hsl(320, 80%, 60%)" className="animate-pulse" />
         
         {/* Wing patterns/spots */}
         <circle cx="30" cy="45" r="4" fill="rgba(255,255,255,0.3)" />
         <circle cx="25" cy="55" r="3" fill="rgba(255,255,255,0.2)" />
         <circle cx="70" cy="45" r="4" fill="rgba(255,255,255,0.3)" />
         <circle cx="75" cy="55" r="3" fill="rgba(255,255,255,0.2)" />
       </svg>
       
       {/* Sparkle particles */}
       <div className="absolute -top-2 -left-2 w-2 h-2 bg-primary rounded-full animate-ping opacity-75" />
       <div className="absolute -top-1 -right-3 w-1.5 h-1.5 bg-secondary rounded-full animate-ping opacity-60" style={{ animationDelay: '0.3s' }} />
       <div className="absolute -bottom-2 left-1/4 w-1 h-1 bg-primary rounded-full animate-ping opacity-50" style={{ animationDelay: '0.6s' }} />
       <div className="absolute top-1/4 -right-2 w-1.5 h-1.5 bg-secondary rounded-full animate-ping opacity-70" style={{ animationDelay: '0.9s' }} />
     </div>
   );
 };