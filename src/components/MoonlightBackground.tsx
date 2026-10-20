import { useMemo } from 'react';

export const MoonlightBackground = ({ showMoon = true }: { showMoon?: boolean }) => {
  // More stars for richer sky
  const stars = useMemo(() => 
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 70,
      size: Math.random() * 2.5 + 0.5,
      opacity: Math.random() * 0.6 + 0.2,
    })), []
  );

  // Bright accent stars
  const brightStars = useMemo(() =>
    Array.from({ length: 4 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 50,
      size: Math.random() * 1.5 + 2.5,
    })), []
  );

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Deep moonlit sky */}
      <div 
        className="absolute inset-0" 
        style={{
          background: 'linear-gradient(180deg, hsl(var(--background)) 0%, hsl(216 38% 9%) 38%, hsl(218 34% 12%) 72%, hsl(220 30% 15%) 100%)',
        }}
      />
      
      {/* Subtle nebula clouds for depth */}
      <div 
        className="absolute opacity-30"
        style={{
          top: '5%',
          left: '10%',
          width: '40%',
          height: '30%',
          background: 'radial-gradient(ellipse, hsl(var(--aura-secondary) / 0.12) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      <div 
        className="absolute opacity-20"
        style={{
          top: '15%',
          right: '5%',
          width: '35%',
          height: '25%',
          background: 'radial-gradient(ellipse, hsl(var(--aura-primary) / 0.09) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }}
      />
      
      {/* Stars - fine points */}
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

      {/* Bright stars with glow */}
      {brightStars.map((star) => (
        <div
          key={`bright-${star.id}`}
          className="absolute"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
          }}
        >
          <div 
            className="rounded-full bg-foreground"
            style={{
              width: `${star.size}px`,
              height: `${star.size}px`,
              boxShadow: `0 0 ${star.size * 3}px ${star.size}px hsl(var(--foreground) / 0.3)`,
            }}
          />
        </div>
      ))}

      {/* Soft moonlit haze */}
      <div 
        className="absolute top-0 left-0 w-full h-[50%] opacity-50"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, hsl(var(--aura-primary) / 0.035) 38%, hsl(var(--aura-secondary) / 0.035) 68%, transparent 100%)',
          filter: 'blur(40px)',
        }}
      />

      {/* Moon - high detail */}
      {showMoon && <div className="absolute top-16 right-16 md:top-24 md:right-24 lg:top-32 lg:right-32">
        <div className="relative">
          {/* Moon outer glow */}
          <div 
            className="absolute -inset-4 w-28 h-28 md:w-36 md:h-36 lg:w-44 lg:h-44 rounded-full opacity-20"
            style={{
              background: 'radial-gradient(circle, hsl(var(--foreground) / 0.9) 0%, hsl(var(--aura-primary) / 0.55) 40%, transparent 70%)',
              filter: 'blur(20px)',
            }}
          />
          
          {/* Moon surface - rich gradient */}
          <div 
            className="relative w-20 h-20 md:w-28 md:h-28 lg:w-36 lg:h-36 rounded-full overflow-hidden"
            style={{
              background: 'radial-gradient(circle at 35% 35%, hsl(210 35% 98%) 0%, hsl(var(--aura-primary)) 45%, hsl(216 24% 77%) 100%)',
              boxShadow: '0 0 40px 8px hsl(var(--aura-primary) / 0.16), inset -4px -4px 12px hsl(var(--background) / 0.2)',
            }}
          >
            {/* Moon craters - more detail */}
            <div className="absolute top-[15%] left-[20%] w-[18%] h-[18%] rounded-full" style={{ background: 'radial-gradient(circle, hsl(216 24% 77%) 0%, hsl(210 30% 86%) 100%)', opacity: 0.42 }} />
            <div className="absolute top-[45%] right-[15%] w-[14%] h-[14%] rounded-full" style={{ background: 'radial-gradient(circle, hsl(216 22% 75%) 0%, hsl(210 30% 86%) 100%)', opacity: 0.36 }} />
            <div className="absolute bottom-[20%] left-[35%] w-[22%] h-[22%] rounded-full" style={{ background: 'radial-gradient(circle, hsl(216 24% 77%) 0%, hsl(210 30% 86%) 100%)', opacity: 0.3 }} />
            <div className="absolute top-[30%] left-[45%] w-[8%] h-[8%] rounded-full" style={{ background: 'hsl(216 22% 75%)', opacity: 0.28 }} />
            <div className="absolute bottom-[35%] right-[30%] w-[10%] h-[10%] rounded-full" style={{ background: 'hsl(216 22% 75%)', opacity: 0.25 }} />
          </div>
        </div>
      </div>}

      {/* Ambient moonlight cast */}
      <div 
        className="absolute top-0 right-0 w-1/2 h-1/2"
        style={{
          background: 'radial-gradient(ellipse at 80% 20%, hsl(var(--primary) / 0.08) 0%, transparent 60%)',
        }}
      />
    </div>
  );
};
