import { useMemo } from 'react';

export const MoonlightBackground = () => {
  // Pre-compute stars once, no state updates needed
  const stars = useMemo(() => 
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 70,
      size: Math.random() * 2 + 1,
      opacity: Math.random() * 0.5 + 0.3,
    })), []
  );

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Night sky gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[hsl(230,40%,8%)] via-[hsl(240,30%,12%)] to-[hsl(250,25%,18%)]" />
      
      {/* Stars - simplified, no individual animations */}
      <div className="absolute inset-0 animate-twinkle">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute rounded-full bg-foreground"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
            }}
          />
        ))}
      </div>

      {/* Aurora - simplified, single layer with CSS gradient */}
      <div 
        className="absolute top-0 left-0 w-full h-[50%] animate-aurora-wave-1 opacity-60"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, rgba(34, 197, 94, 0.06) 30%, rgba(168, 85, 247, 0.05) 50%, rgba(59, 130, 246, 0.04) 70%, transparent 100%)',
          filter: 'blur(30px)',
        }}
      />

      {/* Moon */}
      <div className="absolute top-16 right-16 md:top-24 md:right-24 lg:top-32 lg:right-32">
        <div className="relative">
          {/* Moon glow - single element */}
          <div className="absolute inset-0 w-20 h-20 md:w-28 md:h-28 lg:w-36 lg:h-36 bg-[hsl(45,80%,90%)] rounded-full blur-xl opacity-30" />
          
          {/* Moon surface */}
          <div className="relative w-20 h-20 md:w-28 md:h-28 lg:w-36 lg:h-36 rounded-full bg-gradient-to-br from-[hsl(45,30%,95%)] via-[hsl(45,20%,90%)] to-[hsl(45,25%,85%)] shadow-2xl overflow-hidden">
            {/* Moon craters - static */}
            <div className="absolute top-3 left-4 md:top-4 md:left-6 lg:top-6 lg:left-8 w-4 h-4 md:w-5 md:h-5 lg:w-7 lg:h-7 rounded-full bg-[hsl(45,15%,82%)] opacity-60" />
            <div className="absolute top-8 right-3 md:top-12 md:right-4 lg:top-16 lg:right-6 w-3 h-3 md:w-4 md:h-4 lg:w-5 lg:h-5 rounded-full bg-[hsl(45,15%,80%)] opacity-50" />
            <div className="absolute bottom-4 left-6 md:bottom-6 md:left-8 lg:bottom-8 lg:left-12 w-5 h-5 md:w-6 md:h-6 lg:w-8 lg:h-8 rounded-full bg-[hsl(45,15%,83%)] opacity-40" />
          </div>
        </div>
      </div>

      {/* Ambient light from moon - static */}
      <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-gradient-radial from-[hsl(45,30%,90%,0.08)] to-transparent" />
    </div>
  );
};