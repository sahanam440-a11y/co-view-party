import { FormEvent, useState } from 'react';
import { ArrowUpRight, Heart, LockKeyhole, MoonStar, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

const JENNI_ROOM_URL = 'https://manyusplay.lovable.app/';
const JENNI_ROOM_PASSWORD = 'jenniahens';

export const JenniAhensCard = () => {
  const [password, setPassword] = useState('');

  const handleEnter = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password.trim().toLowerCase() !== JENNI_ROOM_PASSWORD) {
      toast.error('That password is not quite right.');
      return;
    }
    window.location.assign(JENNI_ROOM_URL);
  };

  return (
    <section className="group relative w-full max-w-4xl overflow-hidden rounded-xl border border-primary/25 bg-card/75 shadow-cinematic backdrop-blur-xl transition-colors duration-500 hover:border-secondary/45">
      <div className="pointer-events-none absolute inset-0 bg-gradient-cinematic opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="relative grid gap-6 p-5 sm:grid-cols-[minmax(0,1fr)_minmax(15rem,0.8fr)] sm:items-center sm:gap-8 sm:p-7">
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <div className="relative grid h-20 w-16 shrink-0 place-items-center overflow-hidden rounded-t-[2rem] rounded-b-lg border border-secondary/35 bg-secondary/10 shadow-glass sm:h-24 sm:w-[4.5rem]">
            <div className="absolute inset-x-2 top-2 h-14 rounded-t-[2rem] rounded-b-md border border-primary/30 bg-primary/5 sm:h-[4.25rem]" />
            <MoonStar className="relative h-7 w-7 text-primary transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" />
            <Heart className="absolute bottom-3 right-2 h-3.5 w-3.5 fill-secondary/40 text-secondary" />
            <Sparkles className="absolute left-2 top-3 h-3 w-3 text-secondary/80" />
          </div>
          <div className="min-w-0 space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-secondary">
              <Heart className="h-3 w-3 fill-current" /> A special space
            </span>
            <h3 className="text-xl font-semibold text-foreground sm:text-2xl">Jenni Ahens Room</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">A little place made just for the two of you.</p>
          </div>
        </div>

        <form onSubmit={handleEnter} className="relative space-y-3 border-t border-border/70 pt-5 sm:border-l sm:border-t-0 sm:pl-7 sm:pt-0">
          <label htmlFor="jenni-room-password" className="flex items-center gap-2 text-sm font-medium text-foreground">
            <LockKeyhole className="h-4 w-4 text-primary" /> Private entry
          </label>
          <div className="flex gap-2">
            <Input
              id="jenni-room-password"
              type="password"
              autoComplete="off"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              aria-label="Jenni room password"
              className="min-w-0 rounded-lg"
            />
            <Button type="submit" aria-label="Enter Jenni Ahens Room" className="shrink-0 gap-2 rounded-lg px-4">
              Enter <ArrowUpRight className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
};