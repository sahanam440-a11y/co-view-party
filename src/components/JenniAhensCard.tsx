import { ArrowUpRight, Heart, MoonStar, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

const JENNI_ROOM_URL = 'https://manyusplay.lovable.app/';

export const JenniAhensCard = () => (
  <Button
    asChild
    variant="outline"
    className="group relative h-auto w-full max-w-3xl whitespace-normal overflow-hidden rounded-lg border-primary/25 bg-card/70 p-0 text-left shadow-cinematic backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:border-secondary/50 hover:bg-card/90 hover:shadow-glow-primary"
  >
    <a href={JENNI_ROOM_URL} aria-label="Enter Jenni Ahens Room">
      <div className="relative grid w-full items-center gap-5 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-8 sm:p-7">
        <div className="pointer-events-none absolute inset-0 bg-gradient-cinematic opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
        <div className="relative flex items-center gap-4 sm:gap-5">
          <div className="relative grid h-20 w-16 shrink-0 place-items-center overflow-hidden rounded-t-[2rem] rounded-b-lg border border-secondary/35 bg-secondary/10 shadow-glass sm:h-24 sm:w-[4.5rem]">
            <div className="absolute inset-x-2 top-2 h-14 rounded-t-[2rem] rounded-b-md border border-primary/30 bg-primary/5 sm:h-[4.25rem]" />
            <MoonStar className="relative h-7 w-7 text-primary transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" />
            <Heart className="absolute bottom-3 right-2 h-3.5 w-3.5 fill-secondary/40 text-secondary" />
            <Sparkles className="absolute left-2 top-3 h-3 w-3 text-secondary/80" />
          </div>
          <div className="relative min-w-0 space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-secondary">
              <Heart className="h-3 w-3 fill-current" /> A special space
            </span>
            <h3 className="text-xl font-semibold text-foreground sm:text-2xl">Jenni Ahens Room</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">A little place made just for the two of you.</p>
          </div>
        </div>
        <div className="relative flex items-center justify-between gap-3 border-t border-border/70 pt-4 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0 sm:pl-7 sm:pt-0">
          <span className="text-xs text-muted-foreground">Step into your space</span>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-primary transition-all duration-300 group-hover:translate-x-1 group-hover:border-secondary/50 group-hover:bg-secondary/15 group-hover:text-secondary">
            <ArrowUpRight className="h-5 w-5" />
          </span>
        </div>
      </div>
    </a>
  </Button>
);