import { Card, CardContent } from '@/components/ui/card';
import { useAmbientSound } from '@/hooks/useAmbientSound';
import { Volume2, VolumeX, Moon, Stars } from 'lucide-react';

/**
 * A decorative cozy scene card with ambient gradient background.
 * Click to toggle relaxing ambient sounds!
 */
export const CozyWindowScene = () => {
  const { isPlaying, toggleAmbient } = useAmbientSound();

  return (
    <Card 
      className={`bg-card/40 backdrop-blur-md border-border/50 overflow-hidden cursor-pointer transition-all duration-500 hover:scale-[1.02] ${
        isPlaying ? 'ring-2 ring-primary/40 shadow-lg shadow-primary/20' : ''
      }`}
      onClick={toggleAmbient}
    >
      <CardContent className="p-0">
        <div className="relative w-full h-48 md:h-56 lg:h-64 overflow-hidden">
          {/* Gradient background simulating a cozy night sky */}
          <div 
            className={`absolute inset-0 bg-gradient-to-b from-[hsl(var(--primary)/0.3)] via-[hsl(var(--background))] to-[hsl(var(--muted))] transition-all duration-500 ${
              isPlaying ? 'brightness-110' : 'brightness-100'
            }`}
          />
          
          {/* Decorative elements */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className={`relative transition-transform duration-500 ${isPlaying ? 'scale-110' : 'scale-100'}`}>
              <Moon className={`w-16 h-16 text-primary/60 ${isPlaying ? 'animate-pulse' : ''}`} />
              <Stars className="absolute -top-4 -right-6 w-8 h-8 text-primary/40" />
              <Stars className="absolute top-2 -left-8 w-6 h-6 text-primary/30" />
            </div>
          </div>
          
          {/* Subtle glow effect when playing */}
          {isPlaying && (
            <div className="absolute inset-0 bg-gradient-to-t from-primary/10 via-transparent to-transparent animate-pulse" />
          )}
          
          {/* Interactive hint & status */}
          <div className="absolute bottom-2 right-3 flex items-center gap-2 text-xs text-foreground/80">
            {isPlaying ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-primary animate-pulse" />
                <span className="italic text-primary/90">Playing ambient...</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span className="italic">Tap for ambiance</span>
              </>
            )}
          </div>
          
          {/* Cozy label */}
          <div className="absolute bottom-2 left-3 flex items-center gap-1.5 text-xs text-foreground/80">
            <span>☕</span>
            <span className="italic">Cozy vibes</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
