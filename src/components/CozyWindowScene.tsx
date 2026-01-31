import { Card, CardContent } from '@/components/ui/card';
import { useAmbientSound } from '@/hooks/useAmbientSound';
import { Volume2, VolumeX } from 'lucide-react';
import cozyBeachImage from '@/assets/cozy-beach-coffee.jpg';

/**
 * A decorative cozy beach scene card showing a silhouette
 * enjoying coffee at sunset by the ocean.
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
          {/* Beach sunset image */}
          <img 
            src={cozyBeachImage} 
            alt="Cozy beach sunset with coffee" 
            className={`w-full h-full object-cover transition-all duration-500 ${
              isPlaying ? 'brightness-110 scale-105' : 'brightness-100 scale-100'
            }`}
          />
          
          {/* Overlay for better text visibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
          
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
