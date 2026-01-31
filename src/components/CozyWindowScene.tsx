import { Card, CardContent } from '@/components/ui/card';
import { useAmbientSound } from '@/hooks/useAmbientSound';
import { Volume2, VolumeX } from 'lucide-react';

/**
 * A decorative cozy window scene card showing a silhouette of a girl
 * drinking coffee by candlelight with a moonlit view outside.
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
        <div className={`relative w-full h-48 md:h-56 lg:h-64 bg-gradient-to-b from-[hsl(230,40%,10%)] to-[hsl(240,30%,15%)] transition-all duration-500 ${
          isPlaying ? 'brightness-110' : ''
        }`}>
          
          {/* Night sky background */}
          <div className="absolute inset-0">
            {/* Stars - more visible when playing */}
            <div className={`absolute w-1 h-1 bg-foreground rounded-full top-4 left-[10%] transition-opacity duration-500 ${isPlaying ? 'opacity-80 animate-twinkle' : 'opacity-60'}`} />
            <div className={`absolute w-1.5 h-1.5 bg-foreground rounded-full top-6 left-[25%] transition-opacity duration-500 ${isPlaying ? 'opacity-70 animate-twinkle' : 'opacity-50'}`} style={{ animationDelay: '0.5s' }} />
            <div className={`absolute w-1 h-1 bg-foreground rounded-full top-8 left-[45%] transition-opacity duration-500 ${isPlaying ? 'opacity-60 animate-twinkle' : 'opacity-40'}`} style={{ animationDelay: '1s' }} />
            <div className={`absolute w-0.5 h-0.5 bg-foreground rounded-full top-3 left-[60%] transition-opacity duration-500 ${isPlaying ? 'opacity-70 animate-twinkle' : 'opacity-50'}`} style={{ animationDelay: '1.5s' }} />
            <div className={`absolute w-1 h-1 bg-foreground rounded-full top-10 left-[75%] transition-opacity duration-500 ${isPlaying ? 'opacity-65 animate-twinkle' : 'opacity-45'}`} style={{ animationDelay: '2s' }} />
            <div className={`absolute w-1.5 h-1.5 bg-foreground rounded-full top-5 left-[85%] transition-opacity duration-500 ${isPlaying ? 'opacity-55 animate-twinkle' : 'opacity-35'}`} style={{ animationDelay: '2.5s' }} />
            
            {/* Moon - glows more when playing */}
            <div className="absolute top-4 right-8 md:right-12">
              <div className={`relative w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-[hsl(45,30%,95%)] to-[hsl(45,25%,80%)] shadow-lg transition-all duration-500 ${
                isPlaying ? 'shadow-[0_0_30px_rgba(255,240,200,0.5)]' : ''
              }`}>
                <div className={`absolute inset-0 rounded-full bg-[hsl(45,80%,90%)] blur-md transition-opacity duration-500 ${isPlaying ? 'opacity-60' : 'opacity-40'}`} />
                {/* Moon craters */}
                <div className="absolute top-1 left-1.5 w-1.5 h-1.5 rounded-full bg-[hsl(45,15%,82%)] opacity-50" />
                <div className="absolute top-3 right-1 w-1 h-1 rounded-full bg-[hsl(45,15%,80%)] opacity-40" />
              </div>
            </div>
            
            {/* Distant hills silhouette */}
            <div className="absolute bottom-0 left-0 right-0 h-full">
              <svg viewBox="0 0 400 200" className="w-full h-full" preserveAspectRatio="xMidYMax slice">
                {/* Background mountains */}
                <path
                  d="M0,200 L0,140 Q50,100 100,120 Q150,90 200,110 Q250,85 300,105 Q350,95 400,115 L400,200 Z"
                  fill="hsl(240, 35%, 12%)"
                />
                
                {/* Foreground hills */}
                <path
                  d="M0,200 L0,160 Q40,145 80,155 Q120,140 160,150 Q200,135 240,148 Q280,138 320,152 Q360,145 400,155 L400,200 Z"
                  fill="hsl(240, 30%, 8%)"
                />
                
                {/* Window frame */}
                <rect x="40" y="80" width="100" height="120" rx="6" fill="hsl(25, 20%, 18%)" stroke="hsl(35, 25%, 28%)" strokeWidth="3" />
                
                {/* Window glass - warm interior light */}
                <rect x="46" y="86" width="88" height="108" rx="3" fill="hsl(35, 60%, 25%)" opacity="0.6" />
                
                {/* Window cross divider */}
                <line x1="90" y1="86" x2="90" y2="194" stroke="hsl(25, 20%, 22%)" strokeWidth="3" />
                <line x1="46" y1="140" x2="134" y2="140" stroke="hsl(25, 20%, 22%)" strokeWidth="3" />
                
                {/* Windowsill */}
                <rect x="35" y="192" width="110" height="8" rx="2" fill="hsl(25, 20%, 20%)" />
                
                {/* Table inside */}
                <ellipse cx="90" cy="175" rx="35" ry="8" fill="hsl(25, 30%, 22%)" />
                
                {/* Candle on table - enhanced glow when playing */}
                <rect x="65" y="155" width="6" height="18" rx="1" fill="hsl(45, 60%, 85%)" />
                <ellipse cx="68" cy="155" rx="4" ry="2" fill="hsl(35, 100%, 55%)">
                  <animate attributeName="ry" values="2;2.5;2" dur="0.5s" repeatCount="indefinite" />
                </ellipse>
                {/* Candle glow - bigger when playing */}
                <circle cx="68" cy="152" r={isPlaying ? "16" : "12"} fill="url(#candleGlow)" opacity={isPlaying ? "0.8" : "0.6"}>
                  <animate attributeName="opacity" values={isPlaying ? "0.7;0.9;0.7" : "0.5;0.7;0.5"} dur="1s" repeatCount="indefinite" />
                </circle>
                
                {/* Coffee cup on table */}
                <path d="M100,165 L104,175 L96,175 Z" fill="hsl(0, 0%, 80%)" />
                <ellipse cx="100" cy="165" rx="5" ry="2" fill="hsl(0, 0%, 85%)" />
                {/* Steam - more active when playing */}
                <path d="M98,160 Q96,155 98,150" stroke="hsl(0,0%,70%)" strokeWidth="1" fill="none" opacity={isPlaying ? "0.6" : "0.4"}>
                  <animate attributeName="d" values="M98,160 Q96,155 98,150;M98,160 Q100,155 98,150;M98,160 Q96,155 98,150" dur={isPlaying ? "1.5s" : "2s"} repeatCount="indefinite" />
                </path>
                <path d="M102,160 Q104,154 102,148" stroke="hsl(0,0%,70%)" strokeWidth="1" fill="none" opacity={isPlaying ? "0.5" : "0.3"}>
                  <animate attributeName="d" values="M102,160 Q104,154 102,148;M102,160 Q100,154 102,148;M102,160 Q104,154 102,148" dur={isPlaying ? "2s" : "2.5s"} repeatCount="indefinite" />
                </path>
                
                {/* Girl silhouette sitting by window */}
                <g transform="translate(160, 110)">
                  {/* Hair */}
                  <ellipse cx="30" cy="12" rx="14" ry="16" fill="hsl(240, 30%, 6%)" />
                  {/* Flowing hair left */}
                  <path d="M16,12 Q10,25 14,50 Q18,45 20,38 Q18,25 20,15 Z" fill="hsl(240, 30%, 6%)" />
                  {/* Flowing hair right */}
                  <path d="M44,12 Q50,28 46,55 Q42,48 40,40 Q42,28 40,15 Z" fill="hsl(240, 30%, 6%)" />
                  
                  {/* Face */}
                  <ellipse cx="30" cy="16" rx="9" ry="11" fill="hsl(25, 35%, 70%)" />
                  
                  {/* Body */}
                  <path d="M20,27 Q18,38 16,55 L25,62 L35,62 L44,55 Q42,38 40,27 Q35,30 30,30 Q25,30 20,27 Z" fill="hsl(240, 30%, 6%)" />
                  
                  {/* Dress */}
                  <path d="M16,55 Q12,70 8,90 L52,90 Q48,70 44,55 L35,62 L25,62 Z" fill="hsl(280, 35%, 22%)" />
                  
                  {/* Arm reaching toward cup */}
                  <path d="M40,32 Q52,40 55,50 Q52,52 50,50 Q48,42 40,36 Z" fill="hsl(240, 30%, 6%)" />
                  <circle cx="55" cy="51" r="4" fill="hsl(25, 35%, 68%)" />
                </g>
                
                {/* Curtains on window */}
                <path d="M40,80 Q45,100 43,130 Q42,110 40,90 Z" fill="hsl(280, 30%, 18%)" opacity="0.7" />
                <path d="M140,80 Q135,100 137,130 Q138,110 140,90 Z" fill="hsl(280, 30%, 18%)" opacity="0.7" />
                
                {/* Gradient definitions */}
                <defs>
                  <radialGradient id="candleGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="hsl(35, 100%, 60%)" />
                    <stop offset="100%" stopColor="hsl(35, 100%, 50%)" stopOpacity="0" />
                  </radialGradient>
                </defs>
              </svg>
            </div>
            
            {/* Ambient warm glow from window - enhanced when playing */}
            <div className={`absolute bottom-0 left-[5%] w-[35%] h-[60%] bg-gradient-to-t from-[hsl(35,60%,40%,0.15)] via-[hsl(35,50%,35%,0.08)] to-transparent rounded-t-full transition-opacity duration-500 ${
              isPlaying ? 'opacity-100' : 'opacity-70'
            }`} />
            
            {/* Extra glow effect when playing */}
            {isPlaying && (
              <div className="absolute inset-0 bg-gradient-radial from-[hsl(35,60%,50%,0.05)] to-transparent animate-pulse" />
            )}
          </div>
          
          {/* Interactive hint & status */}
          <div className="absolute bottom-2 right-3 flex items-center gap-2 text-xs text-muted-foreground/70">
            {isPlaying ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-primary animate-pulse" />
                <span className="italic text-primary/80">Playing ambient...</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span className="italic">Tap for ambiance</span>
              </>
            )}
          </div>
          
          {/* Cozy label */}
          <div className="absolute bottom-2 left-3 flex items-center gap-1.5 text-xs text-muted-foreground/70">
            <span>☕</span>
            <span className="italic">Cozy vibes</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
