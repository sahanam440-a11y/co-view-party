import { Users, Crown } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Database } from '@/integrations/supabase/types';

type Participant = Database['public']['Tables']['room_participants']['Row'];

interface ParticipantsListProps {
  participants: Participant[];
  currentSessionId: string;
}

export const ParticipantsList = ({ participants, currentSessionId }: ParticipantsListProps) => {
  return (
    <div className="bg-card border border-border">
      <div className="p-3 border-b border-border flex items-center gap-2">
        <Users className="h-5 w-5" />
        <h3 className="font-semibold">Participants</h3>
        <span className="text-sm text-muted-foreground">({participants.length})</span>
      </div>

      <ScrollArea className="max-h-48">
        <div className="p-2 space-y-1">
          {participants.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-2 p-2 hover:bg-muted/50 transition-colors"
            >
              <div
                className="w-8 h-8 flex items-center justify-center text-sm font-medium"
                style={{ backgroundColor: p.user_color + '20', color: p.user_color }}
              >
                {p.user_name.charAt(0).toUpperCase()}
              </div>
              <span className="flex-1 font-medium text-sm">
                {p.user_name}
                {p.session_id === currentSessionId && (
                  <span className="text-muted-foreground"> (you)</span>
                )}
              </span>
              {p.is_host && (
                <span title="Host">
                  <Crown className="h-4 w-4 text-yellow-500" />
                </span>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};
