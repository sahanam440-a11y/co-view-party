/**
 * Lightweight background optimized for Room page during video playback.
 * Uses static elements only - no animations to ensure smooth video performance.
 */
export const RoomBackground = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Night sky gradient - static */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-card to-background" />
      
      {/* Static stars - minimal count, no animations */}
      <div className="absolute inset-0">
        <div className="absolute rounded-full bg-foreground w-1 h-1 opacity-40" style={{ left: '15%', top: '10%' }} />
        <div className="absolute rounded-full bg-foreground w-1.5 h-1.5 opacity-50" style={{ left: '35%', top: '18%' }} />
        <div className="absolute rounded-full bg-foreground w-1 h-1 opacity-35" style={{ left: '55%', top: '8%' }} />
        <div className="absolute rounded-full bg-foreground w-2 h-2 opacity-45" style={{ left: '75%', top: '22%' }} />
        <div className="absolute rounded-full bg-foreground w-1 h-1 opacity-40" style={{ left: '25%', top: '35%' }} />
        <div className="absolute rounded-full bg-foreground w-1.5 h-1.5 opacity-35" style={{ left: '85%', top: '12%' }} />
        <div className="absolute rounded-full bg-foreground w-1 h-1 opacity-50" style={{ left: '65%', top: '28%' }} />
        <div className="absolute rounded-full bg-foreground w-1 h-1 opacity-40" style={{ left: '8%', top: '25%' }} />
      </div>

      {/* Moon - static, simplified */}
      <div className="absolute top-8 right-8 md:top-16 md:right-16">
        <div className="relative">
          {/* Moon glow */}
          <div className="absolute inset-0 w-12 h-12 md:w-16 md:h-16 bg-primary rounded-full blur-lg opacity-20" />
          
          {/* Moon surface */}
          <div className="relative w-12 h-12 md:w-16 md:h-16 rounded-full bg-gradient-to-br from-foreground via-primary/70 to-secondary/60 shadow-xl overflow-hidden">
            <div className="absolute top-2 left-2 w-2 h-2 rounded-full bg-background/30 opacity-50" />
            <div className="absolute top-4 right-2 w-1.5 h-1.5 rounded-full bg-background/30 opacity-40" />
          </div>
        </div>
      </div>

      {/* Ambient light - static */}
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-gradient-radial from-primary/10 to-transparent" />
    </div>
  );
};
