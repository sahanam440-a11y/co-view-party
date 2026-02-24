import { useState, useEffect } from 'react';
import { Copy, Check, ArrowRight, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface RoomCreatedConfirmationProps {
  roomCode: string;
  roomName: string;
  onEnterRoom: () => void;
}

const AUTO_REDIRECT_SECONDS = 5;

export const RoomCreatedConfirmation = ({
  roomCode,
  roomName,
  onEnterRoom,
}: RoomCreatedConfirmationProps) => {
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(AUTO_REDIRECT_SECONDS);

  // Auto-redirect countdown
  useEffect(() => {
    if (countdown <= 0) {
      onEnterRoom();
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, onEnterRoom]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      toast.success('Room code copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/room/${roomCode}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Join ${roomName}`,
          text: `Join my room! Code: ${roomCode}`,
          url,
        });
      } catch {
        await navigator.clipboard.writeText(url);
        toast.success('Link copied!');
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied!');
    }
  };

  return (
    <div className="animate-fade-in space-y-6 text-center">
      {/* Success icon */}
      <div className="flex justify-center">
        <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
          <Check className="h-8 w-8 text-primary" />
        </div>
      </div>

      <div className="space-y-1">
        <h3 className="text-lg font-semibold text-foreground">Room Created!</h3>
        <p className="text-sm text-muted-foreground">{roomName}</p>
      </div>

      {/* Room code display */}
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
          Your Room Code
        </p>
        <button
          onClick={handleCopy}
          className={cn(
            'group relative mx-auto flex items-center gap-3 rounded-xl border-2 border-dashed px-6 py-4',
            'bg-muted/30 hover:bg-muted/50 transition-all duration-300',
            'border-primary/30 hover:border-primary/60',
            'cursor-pointer'
          )}
        >
          <span className="font-mono text-3xl font-bold tracking-[0.3em] text-foreground">
            {roomCode}
          </span>
          <span className="text-muted-foreground group-hover:text-primary transition-colors">
            {copied ? (
              <Check className="h-5 w-5 text-primary" />
            ) : (
              <Copy className="h-5 w-5" />
            )}
          </span>
        </button>
        <p className="text-xs text-muted-foreground">
          {copied ? 'Copied!' : 'Click to copy'}
        </p>
      </div>

      {/* Share button */}
      <Button variant="outline" size="sm" onClick={handleShare} className="gap-2">
        <Share2 className="h-4 w-4" />
        Share Link
      </Button>

      {/* Auto-redirect + Enter button */}
      <div className="space-y-2 pt-2">
        <Button onClick={onEnterRoom} className="w-full group min-h-[44px]">
          Enter Room Now
          <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>
        <p className="text-xs text-muted-foreground">
          Auto-entering in {countdown}s…
        </p>
        {/* Progress bar */}
        <div className="h-1 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-1000 ease-linear"
            style={{
              width: `${((AUTO_REDIRECT_SECONDS - countdown) / AUTO_REDIRECT_SECONDS) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
};
