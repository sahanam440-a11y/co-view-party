import { Play, Users, Sparkles } from 'lucide-react';
import heroImage from '@/assets/hero-image.jpg';
import { AnimatedButterfly } from './AnimatedButterfly';

export const HeroSection = () => {
  return (
    <div className="relative w-full overflow-hidden">
      {/* Hero container - reduced height */}
      <div className="relative h-[50vh] md:h-[55vh] lg:h-[60vh] w-full">
        {/* Background image */}
        <img
          src={heroImage}
          alt="Couple watching stars together"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        
        {/* Dark overlay for text visibility */}
        <div className="absolute inset-0 bg-background/50" />
        
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-transparent" />
        
        {/* Ambient glow */}
        <div className="absolute top-1/3 left-1/4 w-32 h-32 bg-primary/20 rounded-full blur-[60px] animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute bottom-1/3 right-1/4 w-40 h-40 bg-primary/15 rounded-full blur-[80px] animate-pulse" style={{ animationDuration: '5s', animationDelay: '1s' }} />
        
        {/* Main content - centered */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
          {/* Butterfly + Brand Name Container */}
          <div className="flex flex-col items-center animate-fade-in-up">
            {/* Animated Butterfly */}
            <AnimatedButterfly size="lg" className="animate-butterfly-fly mb-3" />
            
            {/* Brand Name */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-foreground tracking-tight [text-shadow:_0_4px_20px_rgba(0,0,0,0.8)]">
              Manyu's Play
            </h1>
          </div>
          
          {/* Tagline */}
          <p 
            className="mt-4 text-base md:text-lg text-muted-foreground text-center max-w-xl animate-fade-in-up [text-shadow:_0_2px_8px_rgba(0,0,0,0.5)]"
            style={{ animationDelay: '150ms' }}
          >
            Watch & listen together in real-time with friends
          </p>
          
          {/* Feature pills */}
          <div 
            className="flex flex-wrap items-center justify-center gap-3 md:gap-4 mt-6 animate-fade-in-up"
            style={{ animationDelay: '300ms' }}
          >
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-card/60 backdrop-blur-sm rounded-full border border-border/30">
              <Play className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-medium text-foreground">Synced Playback</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-card/60 backdrop-blur-sm rounded-full border border-border/30">
              <Users className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-medium text-foreground">Live Together</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-card/60 backdrop-blur-sm rounded-full border border-border/30">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-medium text-foreground">Real-time Chat</span>
            </div>
          </div>
        </div>
        
        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
      </div>
    </div>
  );
};
