import { Sparkles } from 'lucide-react';
import heroImage from '@/assets/hero-image.jpg';

export const HeroSection = () => {
  return (
    <div className="relative w-full overflow-hidden">
      {/* Hero image with overlay */}
      <div className="relative h-[50vh] md:h-[60vh] lg:h-[70vh] w-full">
        <img
          src={heroImage}
          alt="People watching together with magical butterflies"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        
        {/* Gradient overlays for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-transparent" />
        
        {/* Animated glow effects */}
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-primary/20 rounded-full blur-3xl animate-glow-pulse" />
        <div className="absolute bottom-1/3 right-1/4 w-40 h-40 bg-secondary/20 rounded-full blur-3xl animate-glow-pulse" style={{ animationDelay: '1s' }} />
        
        {/* Content overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-8 md:pb-12 px-4">
          {/* Sparkle badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-background/80 backdrop-blur-sm border border-primary/30 mb-6 animate-fade-in-up shadow-lg">
            <Sparkles className="h-4 w-4 text-primary animate-pulse" />
            <span className="text-sm font-medium text-foreground">Watch & listen together in real-time</span>
          </div>
          
          <h1 
            className="text-4xl md:text-6xl lg:text-7xl font-bold text-center mb-4 animate-fade-in-up text-foreground drop-shadow-lg"
            style={{ animationDelay: '100ms' }}
          >
            Watch & Listen<br />
            <span className="bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-shift">
              Together
            </span>
          </h1>
          
          <p 
            className="text-lg md:text-xl text-foreground/90 text-center max-w-2xl mx-auto animate-fade-in-up drop-shadow-md"
            style={{ animationDelay: '200ms' }}
          >
            Create a room, invite your friends, and enjoy synchronized videos & music with live chat and reactions.
          </p>
        </div>
      </div>
    </div>
  );
};
