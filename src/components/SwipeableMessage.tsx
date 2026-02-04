import { useState, useRef, useCallback } from 'react';
import { Reply, Trash2, MoreVertical } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Database } from '@/integrations/supabase/types';

type ChatMessage = Database['public']['Tables']['chat_messages']['Row'];

interface SwipeableMessageProps {
  message: ChatMessage;
  isOwnMessage: boolean;
  onReply: (message: ChatMessage) => void;
  onDelete?: (messageId: string) => void;
  replyTo?: ChatMessage | null;
  formatTime: (date: string) => string;
  isDeleted?: boolean;
}

const SWIPE_THRESHOLD = 60;

export const SwipeableMessage = ({
  message,
  isOwnMessage,
  onReply,
  onDelete,
  replyTo,
  formatTime,
  isDeleted = false,
}: SwipeableMessageProps) => {
  const [swipeX, setSwipeX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const startXRef = useRef(0);
  const currentXRef = useRef(0);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (isDeleted) return;
    startXRef.current = e.touches[0].clientX;
    currentXRef.current = 0;
    setIsSwiping(true);
  }, [isDeleted]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isSwiping || isDeleted) return;
    
    const deltaX = e.touches[0].clientX - startXRef.current;
    // Only allow swiping right (positive deltaX) with a max limit
    const clampedX = Math.max(0, Math.min(deltaX, SWIPE_THRESHOLD + 20));
    currentXRef.current = clampedX;
    setSwipeX(clampedX);
  }, [isSwiping, isDeleted]);

  const handleTouchEnd = useCallback(() => {
    if (isDeleted) return;
    setIsSwiping(false);
    
    // If swiped past threshold, trigger reply
    if (currentXRef.current >= SWIPE_THRESHOLD) {
      onReply(message);
    }
    
    // Animate back to original position
    setSwipeX(0);
  }, [message, onReply, isDeleted]);

  // Mouse events for desktop
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (isDeleted) return;
    startXRef.current = e.clientX;
    currentXRef.current = 0;
    setIsSwiping(true);
  }, [isDeleted]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isSwiping || isDeleted) return;
    
    const deltaX = e.clientX - startXRef.current;
    const clampedX = Math.max(0, Math.min(deltaX, SWIPE_THRESHOLD + 20));
    currentXRef.current = clampedX;
    setSwipeX(clampedX);
  }, [isSwiping, isDeleted]);

  const handleMouseUp = useCallback(() => {
    if (!isSwiping || isDeleted) return;
    setIsSwiping(false);
    
    if (currentXRef.current >= SWIPE_THRESHOLD) {
      onReply(message);
    }
    
    setSwipeX(0);
  }, [isSwiping, message, onReply, isDeleted]);

  const handleMouseLeave = useCallback(() => {
    if (isSwiping) {
      setIsSwiping(false);
      setSwipeX(0);
    }
  }, [isSwiping]);

  const handleDelete = useCallback(() => {
    if (onDelete) {
      onDelete(message.id);
    }
  }, [message.id, onDelete]);

  // Calculate reply icon opacity based on swipe progress
  const replyIconOpacity = Math.min(swipeX / SWIPE_THRESHOLD, 1);
  const replyIconScale = 0.5 + (replyIconOpacity * 0.5);

  // Render deleted message placeholder
  if (isDeleted) {
    return (
      <div className={`${isOwnMessage ? 'ml-auto max-w-[80%]' : 'max-w-[80%]'}`}>
        <div className="flex items-center gap-2 mb-1">
          <span
            className="text-sm font-medium"
            style={{ color: message.user_color }}
          >
            {message.user_name}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatTime(message.created_at)}
          </span>
        </div>
        <div
          className={cn(
            "p-2 rounded-lg border border-dashed",
            isOwnMessage
              ? 'bg-primary/5 border-primary/20 ml-auto'
              : 'bg-muted/30 border-muted-foreground/20'
          )}
        >
          <span className="text-sm italic text-muted-foreground flex items-center gap-1.5">
            <Trash2 className="h-3.5 w-3.5" />
            {isOwnMessage ? 'You unsent this message' : 'This message was unsent'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden group">
      {/* Reply indicator that appears when swiping */}
      <div 
        className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center justify-center w-10 h-10 rounded-full bg-primary/20 transition-opacity"
        style={{ 
          opacity: replyIconOpacity,
          transform: `translateY(-50%) scale(${replyIconScale})`,
        }}
      >
        <Reply className="h-5 w-5 text-primary" />
      </div>
      
      {/* Swipeable message content */}
      <div
        className={`${isOwnMessage ? 'ml-auto max-w-[80%]' : 'max-w-[80%]'} cursor-grab active:cursor-grabbing select-none`}
        style={{ 
          transform: `translateX(${swipeX}px)`,
          transition: isSwiping ? 'none' : 'transform 0.2s ease-out',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      >
        <div className="flex items-center gap-2 mb-1">
          <span
            className="text-sm font-medium"
            style={{ color: message.user_color }}
          >
            {message.user_name}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatTime(message.created_at)}
          </span>
          
          {/* More options menu - only for own messages */}
          {isOwnMessage && onDelete && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button 
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:bg-muted rounded"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreVertical className="h-4 w-4 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-[120px]">
                <DropdownMenuItem 
                  onClick={handleDelete}
                  className="text-destructive focus:text-destructive cursor-pointer"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Unsend
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        
        {/* Reply preview if this message is a reply */}
        {replyTo && (
          <div 
            className={`mb-1 pl-2 border-l-2 text-xs ${
              isOwnMessage 
                ? 'border-primary-foreground/50 text-primary-foreground/70' 
                : 'border-primary/50 text-muted-foreground'
            }`}
          >
            <span className="font-medium" style={{ color: replyTo.user_color }}>
              {replyTo.user_name}
            </span>
            <p className="truncate opacity-80">{replyTo.message}</p>
          </div>
        )}
        
        <div
          className={`p-2 rounded-lg ${
            isOwnMessage
              ? 'bg-primary text-primary-foreground ml-auto'
              : 'bg-muted'
          }`}
        >
          {message.message}
        </div>
      </div>
    </div>
  );
};
