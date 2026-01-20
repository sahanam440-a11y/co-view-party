import { useEffect, useState } from 'react';

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  twinkleDelay: number;
  twinkleDuration: number;
}

export const MoonlightBackground = () => {
  const [stars, setStars] = useState<Star[]>([]);

  useEffect(() => {
    // Generate random stars
    const generatedStars: Star[] = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 70, // Keep stars in upper 70% of screen
      size: Math.random() * 2 + 1,
      opacity: Math.random() * 0.5 + 0.3,
      twinkleDelay: Math.random() * 5,
      twinkleDuration: Math.random() * 3 + 2,
    }));
    setStars(generatedStars);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Night sky gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[hsl(230,40%,8%)] via-[hsl(240,30%,12%)] to-[hsl(250,25%,18%)]" />
      
      {/* Stars */}
      <div className="absolute inset-0">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute rounded-full bg-foreground animate-twinkle"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animationDelay: `${star.twinkleDelay}s`,
              animationDuration: `${star.twinkleDuration}s`,
            }}
          />
        ))}
      </div>

      {/* Aurora Borealis */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Aurora layer 1 - Green/Cyan */}
        <div 
          className="absolute top-0 left-0 w-full h-[60%] animate-aurora-wave-1"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgba(34, 197, 94, 0.08) 20%, rgba(6, 182, 212, 0.12) 40%, rgba(34, 197, 94, 0.06) 60%, transparent 100%)',
            filter: 'blur(40px)',
            transform: 'skewY(-5deg)',
          }}
        />
        
        {/* Aurora layer 2 - Purple/Pink */}
        <div 
          className="absolute top-0 left-1/4 w-3/4 h-[50%] animate-aurora-wave-2"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgba(168, 85, 247, 0.06) 25%, rgba(236, 72, 153, 0.08) 50%, rgba(168, 85, 247, 0.04) 75%, transparent 100%)',
            filter: 'blur(50px)',
            transform: 'skewY(3deg)',
          }}
        />
        
        {/* Aurora layer 3 - Blue/Teal */}
        <div 
          className="absolute top-[5%] right-0 w-2/3 h-[45%] animate-aurora-wave-3"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgba(59, 130, 246, 0.07) 30%, rgba(20, 184, 166, 0.1) 50%, rgba(59, 130, 246, 0.05) 70%, transparent 100%)',
            filter: 'blur(45px)',
            transform: 'skewY(-3deg)',
          }}
        />
        
        {/* Aurora vertical streaks */}
        <div className="absolute top-0 left-[10%] w-24 h-[40%] animate-aurora-streak-1"
          style={{
            background: 'linear-gradient(180deg, transparent, rgba(34, 197, 94, 0.15), rgba(6, 182, 212, 0.1), transparent)',
            filter: 'blur(20px)',
          }}
        />
        <div className="absolute top-[5%] left-[30%] w-16 h-[35%] animate-aurora-streak-2"
          style={{
            background: 'linear-gradient(180deg, transparent, rgba(168, 85, 247, 0.12), rgba(236, 72, 153, 0.08), transparent)',
            filter: 'blur(15px)',
          }}
        />
        <div className="absolute top-0 left-[55%] w-20 h-[45%] animate-aurora-streak-3"
          style={{
            background: 'linear-gradient(180deg, transparent, rgba(59, 130, 246, 0.1), rgba(34, 197, 94, 0.12), transparent)',
            filter: 'blur(18px)',
          }}
        />
        <div className="absolute top-[8%] left-[75%] w-14 h-[30%] animate-aurora-streak-1"
          style={{
            background: 'linear-gradient(180deg, transparent, rgba(20, 184, 166, 0.12), rgba(168, 85, 247, 0.08), transparent)',
            filter: 'blur(12px)',
            animationDelay: '2s',
          }}
        />
      </div>

      {/* Shooting stars */}
      <div className="absolute top-20 left-1/4 w-1 h-1 bg-foreground rounded-full animate-shooting-star opacity-0" style={{ animationDelay: '2s' }} />
      <div className="absolute top-32 right-1/3 w-1 h-1 bg-foreground rounded-full animate-shooting-star opacity-0" style={{ animationDelay: '7s' }} />
      <div className="absolute top-16 right-1/4 w-1 h-1 bg-foreground rounded-full animate-shooting-star opacity-0" style={{ animationDelay: '12s' }} />

      {/* Moon */}
      <div className="absolute top-16 right-16 md:top-24 md:right-24 lg:top-32 lg:right-32">
        <div className="relative">
          {/* Moon glow */}
          <div className="absolute inset-0 w-20 h-20 md:w-28 md:h-28 lg:w-36 lg:h-36 bg-[hsl(45,80%,90%)] dark:bg-[hsl(45,50%,85%)] rounded-full blur-2xl opacity-40 animate-moon-glow" />
          <div className="absolute inset-0 w-20 h-20 md:w-28 md:h-28 lg:w-36 lg:h-36 bg-[hsl(45,60%,95%)] dark:bg-[hsl(45,40%,90%)] rounded-full blur-xl opacity-30 scale-150 animate-moon-glow" style={{ animationDelay: '1s' }} />
          
          {/* Moon surface */}
          <div className="relative w-20 h-20 md:w-28 md:h-28 lg:w-36 lg:h-36 rounded-full bg-gradient-to-br from-[hsl(45,30%,95%)] via-[hsl(45,20%,90%)] to-[hsl(45,25%,85%)] dark:from-[hsl(45,20%,90%)] dark:via-[hsl(45,15%,85%)] dark:to-[hsl(45,20%,80%)] shadow-2xl overflow-hidden">
            {/* Moon craters */}
            <div className="absolute top-3 left-4 md:top-4 md:left-6 lg:top-6 lg:left-8 w-4 h-4 md:w-5 md:h-5 lg:w-7 lg:h-7 rounded-full bg-[hsl(45,15%,82%)] dark:bg-[hsl(45,10%,78%)] opacity-60" />
            <div className="absolute top-8 right-3 md:top-12 md:right-4 lg:top-16 lg:right-6 w-3 h-3 md:w-4 md:h-4 lg:w-5 lg:h-5 rounded-full bg-[hsl(45,15%,80%)] dark:bg-[hsl(45,10%,76%)] opacity-50" />
            <div className="absolute bottom-4 left-6 md:bottom-6 md:left-8 lg:bottom-8 lg:left-12 w-5 h-5 md:w-6 md:h-6 lg:w-8 lg:h-8 rounded-full bg-[hsl(45,15%,83%)] dark:bg-[hsl(45,10%,79%)] opacity-40" />
            <div className="absolute top-10 left-8 md:top-14 md:left-12 lg:top-20 lg:left-16 w-2 h-2 md:w-3 md:h-3 lg:w-4 lg:h-4 rounded-full bg-[hsl(45,15%,81%)] dark:bg-[hsl(45,10%,77%)] opacity-45" />
          </div>
        </div>
      </div>

      {/* Ambient light from moon */}
      <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-gradient-radial from-[hsl(45,30%,90%,0.1)] to-transparent dark:from-[hsl(45,20%,80%,0.08)] dark:to-transparent" />

      {/* Clouds drifting (subtle) */}
      <div className="absolute top-1/4 left-0 w-96 h-24 bg-gradient-to-r from-transparent via-foreground/5 to-transparent rounded-full blur-3xl animate-cloud-drift" />
      <div className="absolute top-1/3 right-0 w-80 h-20 bg-gradient-to-l from-transparent via-foreground/3 to-transparent rounded-full blur-3xl animate-cloud-drift-reverse" style={{ animationDelay: '5s' }} />
    </div>
  );
};
