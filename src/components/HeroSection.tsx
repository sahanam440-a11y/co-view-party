import { Play, Users, Sparkles } from 'lucide-react';
import heroImage from '@/assets/hero-image.jpg';
import { AnimatedButterfly } from './AnimatedButterfly';

export const HeroSection = () => {
  return (
    <div className="relative w-full overflow-hidden">
      {/* Hero container */}
      <header className="relative h-[70vh] md:h-[65vh] lg:h-[70vh] w-full" role="banner">
        {/* Background image */}
        <img
          src={heroImage}
          alt="Manyu's Play - Watch videos and listen to music together with friends"
          className="absolute inset-0 w-full h-full object-cover object-center"
          style={{ 
            imageRendering: 'auto',
            WebkitBackfaceVisibility: 'hidden',
            backfaceVisibility: 'hidden',
          }}
          fetchPriority="high"
          decoding="async"
        />
        
        
        {/* Gradient fades for seamless blending */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-transparent to-transparent" />
        
        {/* Subtle ambient glow */}
        <div className="absolute top-1/3 left-1/4 w-48 h-48 bg-primary/10 rounded-full blur-[100px] animate-pulse" style={{ animationDuration: '6s' }} />
        
        {/* Main content */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-[12%] md:pb-[10%] px-4">
          {/* Butterfly + Brand Name */}
          <div className="flex flex-col items-center animate-fade-in-up">
            <div className="relative mb-3">
              <div className="absolute inset-0 rounded-full bg-primary/30 blur-2xl scale-[2] animate-pulse" style={{ animationDuration: '3s' }} />
              <AnimatedButterfly size="lg" className="animate-butterfly-fly relative z-10" />
            </div>
            
            <h1 
              className="text-4xl md:text-5xl lg:text-7xl font-black text-foreground tracking-[0.15em] drop-shadow-2xl"
              style={{ 
                textShadow: '0 2px 8px rgba(0,0,0,0.9), 0 4px 20px rgba(0,0,0,0.7), 0 8px 40px rgba(0,0,0,0.5)',
                WebkitFontSmoothing: 'antialiased',
              }}
            >
              MANY US PLAY
            </h1>
          </div>
          
          {/* Tagline */}
          <p 
            className="mt-5 text-base md:text-lg lg:text-xl text-foreground text-center max-w-xl animate-fade-in-up font-semibold tracking-wide"
            style={{ 
              animationDelay: '150ms',
              textShadow: '0 1px 4px rgba(0,0,0,0.9), 0 4px 16px rgba(0,0,0,0.8), 0 8px 30px rgba(0,0,0,0.6)',
            }}
          >
            Watch & listen together in real-time with friends
          </p>
          
          {/* Feature pills - high contrast */}
          <div 
            className="flex flex-wrap items-center justify-center gap-3 md:gap-4 mt-8 animate-fade-in-up"
            style={{ animationDelay: '300ms' }}
          >
            <div className="flex items-center gap-2 px-4 py-2 bg-background/80 backdrop-blur-lg rounded-full border border-border/50 shadow-xl">
              <Play className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-semibold text-foreground tracking-wide">Synced Playback</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-background/80 backdrop-blur-lg rounded-full border border-border/50 shadow-xl">
              <Users className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-semibold text-foreground tracking-wide">Live Together</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-background/80 backdrop-blur-lg rounded-full border border-border/50 shadow-xl">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-semibold text-foreground tracking-wide">Real-time Chat</span>
            </div>
          </div>
        </div>
        
        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </header>
    </div>
  );
};
