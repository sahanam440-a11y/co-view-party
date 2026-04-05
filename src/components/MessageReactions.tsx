import { useState } from 'react';
import { SmilePlus } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import type { ReactionData } from '@/hooks/useMessageReactions';

const REACTION_EMOJIS = ['❤️', '😂', '😮', '👍', '👎', '🔥', '😢', '🎉'];

interface MessageReactionsProps {
  messageId: string;
  reactions: ReactionData[];
  onToggleReaction: (messageId: string, emoji: string) => void;
  isOwnMessage: boolean;
}

export const MessageReactionsDisplay = ({
  messageId,
  reactions,
  onToggleReaction,
  isOwnMessage,
}: MessageReactionsProps) => {
  const [open, setOpen] = useState(false);

  const handlePickReaction = (emoji: string) => {
    onToggleReaction(messageId, emoji);
    setOpen(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-1 mt-1">
      {/* Existing reactions */}
      {reactions.map((r) => (
        <button
          key={r.emoji}
          onClick={() => onToggleReaction(messageId, r.emoji)}
          className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-xs transition-colors ${
            r.hasReacted
              ? 'bg-primary/20 border border-primary/40'
              : 'bg-muted/60 border border-border/50 hover:bg-muted'
          }`}
          title={r.users.join(', ')}
        >
          <span>{r.emoji}</span>
          <span className="text-[10px] text-muted-foreground">{r.count}</span>
        </button>
      ))}

      {/* Add reaction button */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center justify-center w-6 h-6 rounded-full hover:bg-muted/60"
            onClick={(e) => e.stopPropagation()}
          >
            <SmilePlus className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          side={isOwnMessage ? 'left' : 'right'}
          className="w-auto p-1.5 flex gap-1"
          align="center"
        >
          {REACTION_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => handlePickReaction(emoji)}
              className="text-lg hover:scale-125 transition-transform p-0.5"
            >
              {emoji}
            </button>
          ))}
        </PopoverContent>
      </Popover>
    </div>
  );
};
