import { Check, CheckCheck } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { ReadReceiptData } from '@/hooks/useReadReceipts';

interface ReadReceiptIndicatorProps {
  readBy: ReadReceiptData[];
  isOwnMessage: boolean;
}

export const ReadReceiptIndicator = ({ readBy, isOwnMessage }: ReadReceiptIndicatorProps) => {
  if (!isOwnMessage) return null;

  const hasBeenRead = readBy.length > 0;

  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex items-center ml-1">
            {hasBeenRead ? (
              <CheckCheck className="h-3.5 w-3.5 text-blue-400" />
            ) : (
              <Check className="h-3.5 w-3.5 text-primary-foreground/50" />
            )}
          </span>
        </TooltipTrigger>
        {hasBeenRead && (
          <TooltipContent side="left" className="text-xs">
            <p className="font-medium mb-1">Seen by:</p>
            {readBy.map(r => (
              <p key={r.sessionId} style={{ color: r.userColor }}>{r.userName}</p>
            ))}
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  );
};
