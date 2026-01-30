import { useState, useRef, useEffect } from 'react';
import { Send, Smile } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Database } from '@/integrations/supabase/types';

type ChatMessage = Database['public']['Tables']['chat_messages']['Row'];

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (message: string, isReaction?: boolean) => void;
  userName: string;
}

const REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🔥', '👏', '🎉'];

export const ChatPanel = ({ messages, onSendMessage, userName }: ChatPanelProps) => {
  const [newMessage, setNewMessage] = useState('');
  const [showReactions, setShowReactions] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    onSendMessage(newMessage.trim());
    setNewMessage('');
  };

  const handleReaction = (emoji: string) => {
    onSendMessage(emoji, true);
    setShowReactions(false);
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-full bg-card/40 backdrop-blur-md border border-border/50 overflow-hidden">
      <div className="p-3 border-b border-border/50 flex-shrink-0">
        <h3 className="font-semibold">Chat</h3>
      </div>

      {/* Scrollable messages container */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden p-3 min-h-0"
      >
        <div className="space-y-3">
          {messages.map((msg) => (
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
                <div className={msg.user_name === userName ? 'ml-auto max-w-[80%]' : 'max-w-[80%]'}>
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="text-sm font-medium"
                      style={{ color: msg.user_color }}
                    >
                      {msg.user_name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatTime(msg.created_at)}
                    </span>
                  </div>
                  <div
                    className={`p-2 rounded-lg ${
                      msg.user_name === userName
                        ? 'bg-primary text-primary-foreground ml-auto'
                        : 'bg-muted'
                    }`}
                  >
                    {msg.message}
                  </div>
                </div>
              )}
            </div>
          ))}
          {/* Invisible element to scroll to */}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Reaction picker - fixed at bottom */}
      {showReactions && (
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
      )}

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
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          className="flex-1"
        />
        <Button type="submit" size="icon">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
};
