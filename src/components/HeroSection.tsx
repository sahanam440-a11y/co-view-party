import { Play, Users, Sparkles } from 'lucide-react';
import heroImage from '@/assets/hero-image.jpg';
import { AnimatedButterfly } from './AnimatedButterfly';

export const HeroSection = () => {
  return (
    <div className="relative w-full overflow-hidden">
      {/* Hero container - cinematic aspect */}
      <div className="relative h-[55vh] md:h-[60vh] lg:h-[65vh] w-full">
        {/* Background image with ultra-sharp rendering */}
        <img
          src={heroImage}
          alt="Couple watching stars together"
          className="absolute inset-0 w-full h-full object-cover object-center"
          style={{ 
            imageRendering: 'auto',
            WebkitBackfaceVisibility: 'hidden',
            backfaceVisibility: 'hidden',
          }}
          fetchPriority="high"
          decoding="async"
        />
        
        {/* Multi-layer cinematic overlay for depth */}
        <div className="absolute inset-0 bg-background/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-transparent to-transparent" />
        
        {/* Cinematic vignette */}
        <div 
          className="absolute inset-0" 
          style={{ 
            background: 'radial-gradient(ellipse at center, transparent 50%, hsl(var(--background) / 0.6) 100%)' 
          }} 
        />
        
        {/* Premium ambient glow - softer, more refined */}
        <div className="absolute top-1/3 left-1/4 w-48 h-48 bg-primary/10 rounded-full blur-[100px] animate-pulse" style={{ animationDuration: '6s' }} />
        <div className="absolute bottom-1/3 right-1/4 w-56 h-56 bg-primary/8 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '8s', animationDelay: '2s' }} />
        
        {/* Main content - centered with better typography */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
          {/* Butterfly + Brand Name Container */}
          <div className="flex flex-col items-center animate-fade-in-up">
            {/* Animated Butterfly */}
            <AnimatedButterfly size="lg" className="animate-butterfly-fly mb-4" />
            
            {/* Brand Name - premium typography */}
            <h1 
              className="text-4xl md:text-5xl lg:text-7xl font-black text-foreground tracking-[0.15em]"
              style={{ 
                textShadow: '0 2px 10px rgba(0,0,0,0.5), 0 8px 40px rgba(0,0,0,0.3)',
                WebkitFontSmoothing: 'antialiased',
                MozOsxFontSmoothing: 'grayscale',
              }}
            >
              MANYU'S PLAY
            </h1>
          </div>
          
          {/* Tagline - refined */}
          <p 
            className="mt-5 text-base md:text-lg lg:text-xl text-muted-foreground text-center max-w-xl animate-fade-in-up font-light tracking-wide"
            style={{ 
              animationDelay: '150ms',
              textShadow: '0 2px 12px rgba(0,0,0,0.4)',
            }}
          >
            Watch & listen together in real-time with friends
          </p>
          
          {/* Feature pills - refined glassmorphism */}
          <div 
            className="flex flex-wrap items-center justify-center gap-3 md:gap-4 mt-8 animate-fade-in-up"
            style={{ animationDelay: '300ms' }}
          >
            <div className="flex items-center gap-2 px-4 py-2 bg-card/50 backdrop-blur-md rounded-full border border-border/20 shadow-lg shadow-background/20">
              <Play className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-medium text-foreground tracking-wide">Synced Playback</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-card/50 backdrop-blur-md rounded-full border border-border/20 shadow-lg shadow-background/20">
              <Users className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-medium text-foreground tracking-wide">Live Together</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-card/50 backdrop-blur-md rounded-full border border-border/20 shadow-lg shadow-background/20">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-medium text-foreground tracking-wide">Real-time Chat</span>
            </div>
          </div>
        </div>
        
        {/* Smooth bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>
    </div>
  );
};
