import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Smile, X, Reply } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SwipeableMessage } from './SwipeableMessage';
import { DeleteMessageDialog } from './DeleteMessageDialog';
import { StickerKeyboard } from './StickerKeyboard';
import { TypingIndicator } from './TypingIndicator';
import type { Database } from '@/integrations/supabase/types';
import { formatMessageTime } from '@/lib/messageTime';
import type { ReadReceiptData } from '@/hooks/useReadReceipts';
import type { ReactionData } from '@/hooks/useMessageReactions';

type ChatMessage = Database['public']['Tables']['chat_messages']['Row'] & {
  deleted_at?: string | null;
  session_id?: string | null;
};

interface TypingUser {
  sessionId: string;
  userName: string;
  userColor: string;
}

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (message: string, isReaction?: boolean) => void;
  onDeleteMessage?: (messageId: string) => void;
  onEditMessage?: (messageId: string, newText: string) => void;
  userName: string;
  sessionId?: string;
  typingUsers?: TypingUser[];
  onTyping?: () => void;
  onStopTyping?: () => void;
  getReadBy?: (messageId: string, allMessageIds: string[]) => ReadReceiptData[];
  onMarkAsRead?: (messageId: string) => void;
  getReactions?: (messageId: string) => ReactionData[];
  onToggleReaction?: (messageId: string, emoji: string) => void;
  showStickers?: boolean;
}

const REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🔥', '👏', '🎉'];

// Reply format: [REPLY:message_id] actual message
const REPLY_PREFIX_REGEX = /^\[REPLY:([^\]]+)\]\s*/;

const parseReplyFromMessage = (message: string): { replyToId: string | null; cleanMessage: string } => {
  const match = message.match(REPLY_PREFIX_REGEX);
  if (match) {
    return {
      replyToId: match[1],
      cleanMessage: message.replace(REPLY_PREFIX_REGEX, ''),
    };
  }
  return { replyToId: null, cleanMessage: message };
};

export const ChatPanel = ({ messages, onSendMessage, onDeleteMessage, onEditMessage, userName, sessionId, typingUsers = [], onTyping, onStopTyping, getReadBy, onMarkAsRead, getReactions, onToggleReaction, showStickers }: ChatPanelProps) => {
  const [newMessage, setNewMessage] = useState('');
  const [showReactions, setShowReactions] = useState(false);
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom and mark last message as read
  useEffect(() => {
    if (scrollContainerRef.current && messages.length > 0) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
      // Mark the latest message as read
      const lastMsg = messages[messages.length - 1];
      if (lastMsg && onMarkAsRead) {
        onMarkAsRead(lastMsg.id);
      }
    }
  }, [messages, onMarkAsRead]);

  // Focus input when replying
  useEffect(() => {
    if (replyingTo && inputRef.current) {
      inputRef.current.focus();
    }
  }, [replyingTo]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    
    // If replying, prefix the message with reply metadata
    let messageToSend = newMessage.trim();
    if (replyingTo) {
      messageToSend = `[REPLY:${replyingTo.id}] ${messageToSend}`;
    }
    
    onSendMessage(messageToSend);
    setNewMessage('');
    setReplyingTo(null);
    onStopTyping?.();
  };

  const handleReaction = (emoji: string) => {
    onSendMessage(emoji, true);
    setShowReactions(false);
  };

  // Emoji keyboard: insert into the input so the message can still be typed around it
  const handleEmojiInsert = useCallback((emoji: string) => {
    setNewMessage((prev) => prev + emoji);
    inputRef.current?.focus();
    onTyping?.();
  }, [onTyping]);

  // Sticker keyboard: send the big centered sticker immediately
  const handleStickerSend = useCallback((sticker: string) => {
    onSendMessage(sticker, true);
    setShowReactions(false);
  }, [onSendMessage]);

  const handleReply = useCallback((message: ChatMessage) => {
    setReplyingTo(message);
    setShowReactions(false);
  }, []);

  const cancelReply = useCallback(() => {
    setReplyingTo(null);
  }, []);

  const handleDeleteRequest = useCallback((messageId: string) => {
    setMessageToDelete(messageId);
    setDeleteDialogOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (messageToDelete && onDeleteMessage) {
      onDeleteMessage(messageToDelete);
    }
    setDeleteDialogOpen(false);
    setMessageToDelete(null);
  }, [messageToDelete, onDeleteMessage]);

  const formatTime = (date: string) => {
    return formatMessageTime(date);
  };

  // Create a map of message IDs to messages for quick lookup
  const messageMap = new Map(messages.map(m => [m.id, m]));
  const allMessageIds = messages.map(m => m.id);

  // Get the reply-to message for a given message
  const getReplyTo = (message: ChatMessage): ChatMessage | null => {
    const { replyToId } = parseReplyFromMessage(message.message);
    if (replyToId) {
      return messageMap.get(replyToId) || null;
    }
    return null;
  };

  // Get clean message text (without reply prefix)
  const getCleanMessage = (message: ChatMessage): string => {
    const { cleanMessage } = parseReplyFromMessage(message.message);
    return cleanMessage;
  };

  return (
    <>
    <DeleteMessageDialog
      open={deleteDialogOpen}
      onOpenChange={setDeleteDialogOpen}
      onConfirm={handleConfirmDelete}
    />
    <div className="relative flex flex-col h-full glass-premium ring-luxe border border-border/60 overflow-hidden rounded-2xl">
      {/* Cinematic ambient gradient */}
      <div className="pointer-events-none absolute inset-0 opacity-60 bg-gradient-cinematic" />
      <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative p-3 border-b border-border/60 flex-shrink-0 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-[hsl(var(--aura-primary))] shadow-[0_0_12px_hsl(var(--aura-primary))]" />
        <h3 className="font-semibold tracking-wide text-luxe">Chat</h3>
      </div>

      {/* Scrollable messages container */}
      <div 
        ref={scrollContainerRef}
        className="relative flex-1 overflow-y-auto overflow-x-hidden p-3 min-h-0"
      >
        <div className="space-y-3">
          {messages.map((msg) => {
            const isOwnMessage = sessionId ? msg.session_id === sessionId : msg.user_name === userName;
            const replyTo = getReplyTo(msg);
            const cleanMessage = getCleanMessage(msg);
            
            // Create a modified message object with clean text for display
            const displayMsg = { ...msg, message: cleanMessage };
            
            return (
              <div
                key={msg.id}
                className={`${msg.is_reaction ? 'text-center' : ''}`}
              >
                {msg.is_reaction ? (
                  <div className="inline-block">
                    <span className="text-2xl">{msg.message}</span>
                    <span className="text-xs text-muted-foreground ml-1" style={{ color: msg.user_color }}>
                      {msg.user_name}
                    </span>
                  </div>
                ) : (
                  <SwipeableMessage
                    message={displayMsg}
                    isOwnMessage={isOwnMessage}
                    onReply={handleReply}
                    onDelete={isOwnMessage ? handleDeleteRequest : undefined}
                    onEdit={isOwnMessage ? onEditMessage : undefined}
                    replyTo={replyTo}
                    formatTime={formatTime}
                    readBy={getReadBy ? getReadBy(msg.id, allMessageIds) : []}
                    reactions={getReactions ? getReactions(msg.id) : []}
                    onToggleReaction={onToggleReaction}
                  />
                )}
              </div>
            );
          })}
          {/* Invisible element to scroll to */}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Typing indicator */}
      <TypingIndicator typingUsers={typingUsers} />

      {/* Reply preview bar */}
      {replyingTo && (
        <div className="px-3 py-2 border-t border-border/50 bg-muted/50 flex items-center gap-2 flex-shrink-0">
          <Reply className="h-4 w-4 text-primary flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <span className="text-xs font-medium" style={{ color: replyingTo.user_color }}>
              {replyingTo.user_name}
            </span>
            <p className="text-xs text-muted-foreground truncate">
              {getCleanMessage(replyingTo)}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-6 w-6 flex-shrink-0"
            onClick={cancelReply}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Reaction / sticker keyboard - fixed at bottom */}
      {showReactions && (showStickers ? (
        <StickerKeyboard
          onPickEmoji={handleEmojiInsert}
          onSendSticker={handleStickerSend}
        />
      ) : (
        <div className="p-2 border-t border-border/50 flex gap-1 flex-wrap justify-center bg-muted/30 backdrop-blur-sm flex-shrink-0">
          {REACTIONS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => handleReaction(emoji)}
              className="text-2xl hover:scale-125 transition-transform p-1"
            >
              {emoji}
            </button>
          ))}
        </div>
      ))}

      {/* Input form - always visible at bottom */}
      <form onSubmit={handleSend} className="p-3 border-t border-border/50 flex gap-2 flex-shrink-0">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setShowReactions(!showReactions)}
        >
          <Smile className="h-5 w-5" />
        </Button>
        <Input
          ref={inputRef}
          value={newMessage}
          onChange={(e) => { setNewMessage(e.target.value); onTyping?.(); }}
          placeholder={replyingTo ? `Reply to ${replyingTo.user_name}...` : "Type a message..."}
          className="flex-1"
        />
        <Button type="submit" size="icon">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
    </>
  );
};
