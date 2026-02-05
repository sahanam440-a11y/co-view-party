import { Sparkles, Play, Users } from 'lucide-react';
import heroImage from '@/assets/hero-image.jpg';
import butterflyHero from '@/assets/butterfly-hero.png';

export const HeroSection = () => {
  return (
    <div className="relative w-full overflow-hidden">
      {/* Hero image with overlay */}
      <div className="relative h-[60vh] md:h-[70vh] lg:h-[85vh] w-full">
        <img
          src={heroImage}
          alt="Couple watching stars together"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        
        {/* Strong dark overlay for text visibility */}
        <div className="absolute inset-0 bg-background/30" />
        
        {/* Multi-layer gradient overlays for depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-transparent to-transparent" />
        
        {/* Animated ambient glow orbs */}
        <div className="absolute top-1/4 left-1/6 w-48 h-48 bg-primary/20 rounded-full blur-[80px] animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute top-1/3 right-1/5 w-64 h-64 bg-secondary/15 rounded-full blur-[100px] animate-pulse" style={{ animationDuration: '5s', animationDelay: '1s' }} />
        <div className="absolute bottom-1/4 left-1/3 w-40 h-40 bg-primary/25 rounded-full blur-[60px] animate-pulse" style={{ animationDuration: '3s', animationDelay: '2s' }} />
        
        {/* Floating decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Subtle floating stars */}
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-foreground/40 rounded-full animate-float"
              style={{
                left: `${15 + i * 15}%`,
                top: `${20 + (i % 3) * 20}%`,
                animationDelay: `${i * 0.5}s`,
                animationDuration: `${3 + i * 0.5}s`,
              }}
            />
          ))}
        </div>
        
        {/* Content overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
          {/* Beautiful Butterfly */}
          <div className="relative mb-6 animate-fade-in-up">
            <div className="absolute inset-0 bg-primary/30 rounded-full blur-3xl scale-150 animate-pulse" />
            <img 
              src={butterflyHero} 
              alt="Magical butterfly" 
              className="relative w-24 h-24 md:w-32 md:h-32 lg:w-40 lg:h-40 object-contain drop-shadow-[0_0_30px_rgba(168,85,247,0.8)] animate-butterfly-float"
            />
          </div>
          
          {/* Premium badge */}
          <div 
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-card/60 backdrop-blur-md border border-border/40 mb-6 animate-fade-in-up shadow-xl"
            style={{ animationDelay: '100ms' }}
          >
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Live</span>
            </div>
            <div className="w-px h-4 bg-border/60" />
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-foreground">Watch & listen together in real-time</span>
          </div>
          
          {/* Main heading with gradient text effect */}
          <h1 
            className="text-5xl md:text-7xl lg:text-8xl font-bold text-center mb-6 animate-fade-in-up leading-tight"
            style={{ animationDelay: '200ms' }}
          >
            <span className="block text-foreground [text-shadow:_0_4px_20px_rgba(0,0,0,0.9)]">Watch & Listen</span>
            <span className="block text-primary [text-shadow:_0_4px_20px_rgba(0,0,0,0.9)]">
              Together
            </span>
          </h1>
          
          {/* Subheading with better typography */}
          <p 
            className="text-lg md:text-xl lg:text-2xl text-foreground text-center max-w-3xl mx-auto animate-fade-in-up leading-relaxed font-light [text-shadow:_0_2px_10px_rgba(0,0,0,0.6)]"
            style={{ animationDelay: '300ms' }}
          >
            Create a room, invite your friends, and enjoy synchronized videos & music 
            <br className="hidden md:block" />
            with live chat and reactions.
          </p>
          
          {/* Stats/social proof */}
          <div 
            className="flex items-center gap-6 md:gap-10 mt-10 animate-fade-in-up"
            style={{ animationDelay: '400ms' }}
          >
            <div className="flex items-center gap-2 text-foreground/70">
              <Play className="h-5 w-5 text-primary" />
              <span className="text-sm md:text-base font-medium">Synced Playback</span>
            </div>
            <div className="w-px h-6 bg-border/50" />
            <div className="flex items-center gap-2 text-foreground/70">
              <Users className="h-5 w-5 text-primary" />
              <span className="text-sm md:text-base font-medium">Live Together</span>
            </div>
            <div className="w-px h-6 bg-border/50 hidden md:block" />
            <div className="hidden md:flex items-center gap-2 text-foreground/70">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="text-sm md:text-base font-medium">Real-time Reactions</span>
            </div>
          </div>
        </div>
        
        {/* Bottom fade for seamless transition */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </div>
    </div>
  );
};
