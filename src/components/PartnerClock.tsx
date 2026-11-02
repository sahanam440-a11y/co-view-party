import { useEffect, useState } from 'react';
import { Clock, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PartnerClockProps {
  partnerName: string | null;
  /** Minutes from UTC as reported by her device (Date.prototype.getTimezoneOffset()) */
  offsetMinutes: number | null;
  /** Whether she is currently in the room (offset is live) or we're showing the last known value */
  isLive: boolean;
}

/**
 * Shows a partner's local device time, derived from the UTC offset their own
 * device reports — never from a region lookup. The value updates every second.
 */
export const PartnerClock = ({ partnerName, offsetMinutes, isLive }: PartnerClockProps) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (offsetMinutes === null) {
    return (
      <div className="relative glass-premium ring-luxe border border-border/60 rounded-2xl overflow-hidden shadow-cinematic">
        <div className="pointer-events-none absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_100%_0%,hsl(var(--aura-primary)/0.12),transparent_60%)]" />
        <div className="relative p-4 flex items-center gap-3 text-muted-foreground">
          <Clock className="h-5 w-5 shrink-0" />
          <p className="text-sm">
            Her clock will appear here once she joins the room — it shows the time on her phone.
          </p>
        </div>
      </div>
    );
  }

  // Her wall-clock time = current UTC time minus her device's offset (getTimezoneOffset semantics).
  const herNow = new Date(now - offsetMinutes * 60_000);

  const time = herNow.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  });

  const hour = herNow.getUTCHours();
  const isNight = hour < 6 || hour >= 19;

  const herDay = herNow.toISOString().slice(0, 10);
  const myDay = new Date(now).toISOString().slice(0, 10);
  const dateNote =
    herDay !== myDay
      ? herDay > myDay
        ? ' · tomorrow for her'
        : ' · yesterday for her'
      : '';

  const offsetLabel = (() => {
    const mins = -offsetMinutes;
    const sign = mins >= 0 ? '+' : '−';
    const abs = Math.abs(mins);
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    return `UTC${sign}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`;
  })();

  return (
    <div className="relative glass-premium ring-luxe border border-border/60 rounded-2xl overflow-hidden shadow-cinematic">
      <div className="pointer-events-none absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_100%_0%,hsl(var(--aura-primary)/0.12),transparent_60%)]" />
      <div className="relative p-4 flex items-center gap-4">
        <div
          className={cn(
            'h-11 w-11 rounded-full flex items-center justify-center shrink-0 border border-border/60',
            isNight ? 'bg-primary/15 text-primary' : 'bg-secondary/20 text-secondary',
          )}
        >
          {isNight ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
        </div>

        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
            {partnerName ? `${partnerName}'s time` : 'Her time'}
            {isLive ? '' : ' · last known'}
          </p>
          <p className="text-2xl font-semibold text-luxe leading-tight tabular-nums">{time}</p>
          <p className="text-[11px] text-muted-foreground">
            {isNight ? 'Night on her phone' : 'Daytime on her phone'}
            {dateNote} · {offsetLabel}
          </p>
        </div>

        <span className="ml-auto flex items-center gap-1.5 text-[11px] text-muted-foreground shrink-0">
          <span
            className={cn(
              'inline-block h-2 w-2 rounded-full',
              isLive ? 'bg-primary shadow-[0_0_8px_hsl(var(--primary)/0.7)] animate-pulse' : 'bg-muted-foreground/40',
            )}
          />
          {isLive ? 'device clock' : 'offline'}
        </span>
      </div>
    </div>
  );
};
