import { useEffect, useState } from 'react';
import { Users, Crown, Wifi, WifiOff } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { Database } from '@/integrations/supabase/types';
import { cn } from '@/lib/utils';

type Participant = Database['public']['Tables']['room_participants']['Row'];

type PresenceStatus = 'online' | 'away' | 'offline';

const getPresenceStatus = (lastSeenAt?: string, isPresent?: boolean): PresenceStatus => {
  // If Supabase Presence says they're online, trust that immediately
  if (isPresent) return 'online';
  // Fall back to DB heartbeat timestamp
  if (!lastSeenAt) return 'offline';
  const diff = Date.now() - new Date(lastSeenAt).getTime();
  if (diff < 15_000) return 'online';
  if (diff < 30_000) return 'away';
  return 'offline';
};

const getLastSeenText = (lastSeenAt?: string): string => {
  if (!lastSeenAt) return '';
  const diffMs = Date.now() - new Date(lastSeenAt).getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 10) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  return `${Math.floor(diffMin / 60)}h ago`;
};

const statusLabel: Record<PresenceStatus, string> = {
  online: 'Active now',
  away: 'Idle',
  offline: 'Offline',
};

interface ParticipantsListProps {
  participants: Participant[];
  currentSessionId: string;
  /** Session IDs currently tracked via Supabase Presence (instant) */
  onlineSessionIds?: Set<string>;
}

const StatusDot = ({ status }: { status: PresenceStatus }) => (
  <span
    className={cn(
      'inline-block h-2.5 w-2.5 rounded-full border border-background shrink-0',
      status === 'online' && 'bg-green-500 shadow-[0_0_6px_1px_rgba(34,197,94,0.45)]',
      status === 'away' && 'bg-yellow-500 animate-pulse',
      status === 'offline' && 'bg-muted-foreground/40',
    )}
  />
);

export const ParticipantsList = ({ participants, currentSessionId, onlineSessionIds }: ParticipantsListProps) => {
  // Re-render every 5 seconds so "last seen" labels stay fresh
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 5_000);
    return () => window.clearInterval(id);
  }, []);

  // Compute status for each participant
  const withStatus = participants.map((p) => {
    const isPresent = onlineSessionIds?.has(p.session_id) ?? false;
    const status = getPresenceStatus(p.last_seen_at, isPresent);
    return { ...p, status };
  });

  const onlineCount = withStatus.filter((p) => p.status === 'online').length;

  // Sort: online first, then away, then offline; host at top within each group
  const sorted = [...withStatus].sort((a, b) => {
    const order: Record<PresenceStatus, number> = { online: 0, away: 1, offline: 2 };
    const statusDiff = order[a.status] - order[b.status];
    if (statusDiff !== 0) return statusDiff;
    // Host first within same status
    if (a.is_host && !b.is_host) return -1;
    if (!a.is_host && b.is_host) return 1;
    return 0;
  });

  return (
    <div className="relative glass-premium ring-luxe border border-white/10 rounded-2xl overflow-hidden shadow-[0_12px_40px_-20px_hsl(var(--aura-primary)/0.35)]">
      <div className="pointer-events-none absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_0%_0%,hsl(var(--aura-primary)/0.12),transparent_60%)]" />
      <div className="relative p-3 border-b border-white/10 flex items-center gap-2">
        <Users className="h-5 w-5 text-[hsl(var(--aura-primary))]" />
        <h3 className="font-semibold text-luxe">Participants</h3>
        <span className="text-sm text-muted-foreground">({participants.length})</span>

        {/* Online badge */}
        <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="inline-block h-2 w-2 rounded-full bg-green-500 shadow-[0_0_8px_hsl(142_70%_50%/0.7)] animate-pulse" />
          {onlineCount} active
        </span>
      </div>

      <ScrollArea className="max-h-48">
        <div className="p-2 space-y-0.5">
          {sorted.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No participants yet</p>
          )}
          {sorted.map((p) => {
            const lastSeen = getLastSeenText(p.last_seen_at);
            const isCurrentUser = p.session_id === currentSessionId;

            return (
              <TooltipProvider key={p.id} delayDuration={300}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div
                      className={cn(
                        'flex items-center gap-2 p-2 rounded-md transition-colors',
                        p.status === 'offline' ? 'opacity-50' : 'hover:bg-muted/50',
                      )}
                    >
                      {/* Avatar */}
                      <div className="relative">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium"
                          style={{
                            backgroundColor: p.user_color + '20',
                            color: p.user_color,
                          }}
                        >
                          {p.user_name.charAt(0).toUpperCase()}
                        </div>
                        {/* Status dot overlaid on avatar */}
                        <span className="absolute -bottom-0.5 -right-0.5">
                          <StatusDot status={p.status} />
                        </span>
                      </div>

                      {/* Name + status text */}
                      <div className="flex-1 min-w-0">
                        <span className="font-medium text-sm truncate block">
                          {p.user_name}
                          {isCurrentUser && (
                            <span className="text-muted-foreground"> (you)</span>
                          )}
                        </span>
                        <span
                          className={cn(
                            'text-[11px] leading-tight block',
                            p.status === 'online'
                              ? 'text-green-500'
                              : p.status === 'away'
                                ? 'text-yellow-500'
                                : 'text-muted-foreground',
                          )}
                        >
                          {p.status === 'online'
                            ? 'Active'
                            : p.status === 'away'
                              ? 'Idle'
                              : `Last seen ${lastSeen}`}
                        </span>
                      </div>

                      {/* Host crown */}
                      {p.is_host && (
                        <span title="Host">
                          <Crown className="h-4 w-4 text-yellow-500" />
                        </span>
                      )}

                      {/* Connection indicator */}
                      {p.status === 'online' ? (
                        <Wifi className="h-3.5 w-3.5 text-green-500/60" />
                      ) : p.status === 'offline' ? (
                        <WifiOff className="h-3.5 w-3.5 text-muted-foreground/40" />
                      ) : null}
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="left" className="text-xs">
                    <p className="font-medium">
                      {p.user_name}
                      {p.is_host && ' 👑 Host'}
                    </p>
                    <p className="text-muted-foreground">
                      {p.status === 'online'
                        ? 'Active now'
                        : p.status === 'away'
                          ? 'Idle — last seen ' + lastSeen
                          : `Offline — last seen ${lastSeen}`}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};
