import { useEffect, useState } from 'react';
import { Users, Crown } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { Database } from '@/integrations/supabase/types';
import { cn } from '@/lib/utils';

type Participant = Database['public']['Tables']['room_participants']['Row'] & {
  last_seen_at?: string;
};

type PresenceStatus = 'online' | 'away' | 'offline';

const getPresenceStatus = (lastSeenAt?: string): PresenceStatus => {
  if (!lastSeenAt) return 'online'; // Fallback for old rows without the column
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

interface ParticipantsListProps {
  participants: Participant[];
  currentSessionId: string;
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

export const ParticipantsList = ({ participants, currentSessionId }: ParticipantsListProps) => {
  // Re-render every 5 seconds so "last seen" labels stay fresh
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 5_000);
    return () => window.clearInterval(id);
  }, []);

  const onlineCount = participants.filter(
    (p) => getPresenceStatus((p as Participant).last_seen_at) === 'online',
  ).length;

  // Sort: online first, then away, then offline
  const sorted = [...participants].sort((a, b) => {
    const order: Record<PresenceStatus, number> = { online: 0, away: 1, offline: 2 };
    return (
      order[getPresenceStatus((a as Participant).last_seen_at)] -
      order[getPresenceStatus((b as Participant).last_seen_at)]
    );
  });

  return (
    <div className="bg-card/40 backdrop-blur-md border border-border/50 rounded-lg">
      <div className="p-3 border-b border-border/50 flex items-center gap-2">
        <Users className="h-5 w-5" />
        <h3 className="font-semibold">Participants</h3>
        <span className="text-sm text-muted-foreground">({participants.length})</span>

        {/* Online badge */}
        <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
          {onlineCount} online
        </span>
      </div>

      <ScrollArea className="max-h-48">
        <div className="p-2 space-y-0.5">
          {sorted.map((p) => {
            const status = getPresenceStatus((p as Participant).last_seen_at);
            const lastSeen = getLastSeenText((p as Participant).last_seen_at);
            const isCurrentUser = p.session_id === currentSessionId;

            return (
              <TooltipProvider key={p.id} delayDuration={300}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div
                      className={cn(
                        'flex items-center gap-2 p-2 rounded-md transition-colors',
                        status === 'offline' ? 'opacity-50' : 'hover:bg-muted/50',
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
                          <StatusDot status={status} />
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
                            status === 'online'
                              ? 'text-green-500'
                              : status === 'away'
                                ? 'text-yellow-500'
                                : 'text-muted-foreground',
                          )}
                        >
                          {status === 'online'
                            ? 'Online'
                            : status === 'away'
                              ? 'Away'
                              : `Last seen ${lastSeen}`}
                        </span>
                      </div>

                      {/* Host crown */}
                      {p.is_host && (
                        <span title="Host">
                          <Crown className="h-4 w-4 text-yellow-500" />
                        </span>
                      )}
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="left" className="text-xs">
                    <p className="font-medium">{p.user_name}</p>
                    <p className="text-muted-foreground">
                      {status === 'online'
                        ? 'Active now'
                        : `Last seen ${lastSeen}`}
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
