/**
 * A decorative cozy window scene showing a silhouette of a girl
 * drinking coffee by candlelight with a moonlit view outside.
 */
export const CozyWindowScene = () => {
  return (
    <div className="fixed bottom-20 left-4 md:left-8 z-[5] pointer-events-none">
      {/* Window frame */}
      <div className="relative w-32 h-44 md:w-40 md:h-56 lg:w-48 lg:h-64">
        {/* Window outer frame */}
        <div className="absolute inset-0 rounded-t-[40%] bg-gradient-to-b from-[hsl(30,20%,25%)] to-[hsl(25,15%,18%)] border-2 border-[hsl(35,30%,30%)] shadow-2xl overflow-hidden">
          
          {/* Outside view - night sky through window */}
          <div className="absolute inset-1 rounded-t-[38%] bg-gradient-to-b from-[hsl(230,40%,15%)] via-[hsl(240,35%,20%)] to-[hsl(250,30%,25%)] overflow-hidden">
            {/* Stars visible through window */}
            <div className="absolute w-1 h-1 bg-foreground/60 rounded-full top-3 left-4" />
            <div className="absolute w-1.5 h-1.5 bg-foreground/50 rounded-full top-5 right-6" />
            <div className="absolute w-1 h-1 bg-foreground/40 rounded-full top-8 left-8" />
            <div className="absolute w-0.5 h-0.5 bg-foreground/50 rounded-full top-4 left-12" />
            
            {/* Moon through window */}
            <div className="absolute top-2 right-2 md:top-3 md:right-3">
              <div className="w-4 h-4 md:w-5 md:h-5 rounded-full bg-gradient-to-br from-[hsl(45,30%,90%)] to-[hsl(45,25%,80%)] shadow-lg">
                <div className="absolute inset-0 rounded-full bg-[hsl(45,80%,90%)] blur-sm opacity-40" />
              </div>
            </div>
            
            {/* Distant hills/cityscape silhouette */}
            <div className="absolute bottom-0 left-0 right-0 h-8 md:h-10">
              <svg viewBox="0 0 100 30" className="w-full h-full" preserveAspectRatio="none">
                <path
                  d="M0,30 L0,20 Q10,15 20,18 Q30,12 40,16 L45,10 L50,16 Q60,14 70,17 Q80,13 90,18 Q95,16 100,19 L100,30 Z"
                  fill="hsl(240, 30%, 12%)"
                />
              </svg>
            </div>
          </div>
          
          {/* Window divider (cross frame) */}
          <div className="absolute left-1/2 top-1 bottom-0 w-0.5 bg-[hsl(30,20%,28%)] -translate-x-1/2" />
          <div className="absolute top-1/2 left-1 right-1 h-0.5 bg-[hsl(30,20%,28%)]" />
          
          {/* Windowsill */}
          <div className="absolute bottom-0 left-0 right-0 h-6 md:h-8 bg-gradient-to-b from-[hsl(25,20%,22%)] to-[hsl(20,15%,16%)] border-t border-[hsl(35,25%,28%)]">
            
            {/* Table/sill surface reflection */}
            <div className="absolute inset-x-1 top-1 h-1 bg-gradient-to-r from-transparent via-[hsl(35,40%,35%,0.3)] to-transparent rounded-full" />
            
            {/* Candle */}
            <div className="absolute bottom-1 left-3 md:left-4">
              {/* Candle body */}
              <div className="w-1.5 h-4 md:w-2 md:h-5 bg-gradient-to-b from-[hsl(45,60%,85%)] to-[hsl(40,50%,75%)] rounded-t-sm" />
              {/* Candle holder */}
              <div className="w-2.5 h-1 md:w-3 md:h-1.5 bg-[hsl(35,30%,30%)] rounded-sm -ml-0.5" />
              {/* Flame */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2">
                <div className="w-1 h-2 md:w-1.5 md:h-2.5 bg-gradient-to-t from-[hsl(30,100%,50%)] via-[hsl(45,100%,60%)] to-[hsl(45,100%,90%)] rounded-full animate-pulse" />
                {/* Flame glow */}
                <div className="absolute inset-0 w-3 h-3 md:w-4 md:h-4 -translate-x-1/4 -translate-y-1/4 bg-[hsl(35,100%,60%)] rounded-full blur-md opacity-50 animate-pulse" />
              </div>
            </div>
            
            {/* Coffee cup */}
            <div className="absolute bottom-1 right-4 md:right-6">
              {/* Cup body */}
              <div className="w-2.5 h-2 md:w-3 md:h-2.5 bg-gradient-to-b from-[hsl(0,0%,85%)] to-[hsl(0,0%,70%)] rounded-b-lg rounded-t-sm">
                {/* Coffee inside */}
                <div className="absolute top-0.5 left-0.5 right-0.5 h-0.5 bg-[hsl(25,60%,20%)] rounded-full" />
              </div>
              {/* Cup handle */}
              <div className="absolute top-0.5 -right-1 w-1 h-1.5 border-r border-[hsl(0,0%,75%)] rounded-r-full" />
              {/* Steam */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 opacity-40">
                <div className="w-0.5 h-2 bg-gradient-to-t from-[hsl(0,0%,80%)] to-transparent rounded-full animate-float-slow" />
              </div>
            </div>
          </div>
        </div>
        
        {/* Girl silhouette - sitting by window */}
        <div className="absolute -bottom-2 -right-4 md:-right-6 lg:-right-8">
          <svg 
            viewBox="0 0 60 80" 
            className="w-12 h-16 md:w-16 md:h-20 lg:w-20 lg:h-24"
            fill="hsl(240, 30%, 8%)"
          >
            {/* Hair */}
            <ellipse cx="30" cy="15" rx="12" ry="14" />
            {/* Long flowing hair */}
            <path d="M18,15 Q14,25 16,40 Q18,35 22,32 Q20,25 22,18 Z" />
            <path d="M42,15 Q46,25 44,45 Q42,40 38,35 Q40,28 38,18 Z" />
            
            {/* Face/neck */}
            <ellipse cx="30" cy="18" rx="8" ry="10" fill="hsl(25, 40%, 75%)" />
            
            {/* Body - sitting pose */}
            <path d="M22,28 Q20,35 18,50 L25,55 L35,55 L42,50 Q40,35 38,28 Q35,30 30,30 Q25,30 22,28 Z" />
            
            {/* Dress/clothing */}
            <path 
              d="M18,50 Q15,60 12,75 L48,75 Q45,60 42,50 L35,55 L25,55 Z" 
              fill="hsl(280, 40%, 25%)"
            />
            
            {/* Arms - one holding cup position */}
            <path d="M22,32 Q15,38 18,45 Q20,42 22,40 Z" />
            <path d="M38,32 Q42,36 44,42 Q42,44 40,43 Q39,38 38,35 Z" />
            
            {/* Hand with cup suggestion */}
            <circle cx="44" cy="44" r="2.5" fill="hsl(25, 40%, 70%)" />
          </svg>
          
          {/* Warm glow on silhouette from candle */}
          <div className="absolute bottom-4 left-0 w-8 h-12 bg-gradient-to-r from-[hsl(35,80%,50%,0.15)] to-transparent rounded-full blur-md" />
        </div>
        
        {/* Window warm glow effect */}
        <div className="absolute -inset-4 bg-gradient-radial from-[hsl(35,60%,50%,0.08)] to-transparent rounded-full pointer-events-none" />
        
        {/* Curtain hints */}
        <div className="absolute top-0 left-0 w-3 h-full bg-gradient-to-r from-[hsl(280,30%,20%,0.6)] to-transparent rounded-tl-[40%]" />
        <div className="absolute top-0 right-0 w-3 h-full bg-gradient-to-l from-[hsl(280,30%,20%,0.6)] to-transparent rounded-tr-[40%]" />
      </div>
    </div>
  );
};
