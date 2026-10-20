import { useState, useEffect, useCallback } from 'react';
import { Camera, Heart, Sparkles, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface CoupleSelfieGameProps {
  roomId: string;
  sessionId: string;
  userName: string;
}

type SelfiePhase = 'idle' | 'waiting' | 'countdown' | 'capture';

export const CoupleSelfieGame = ({ roomId, sessionId: _sessionId, userName }: CoupleSelfieGameProps) => {
  const [phase, setPhase] = useState<SelfiePhase>('idle');
  const [countdown, setCountdown] = useState(5);
  const [initiator, setInitiator] = useState<string | null>(null);
  const [showCaptureDialog, setShowCaptureDialog] = useState(false);
  const [hearts, setHearts] = useState<{ id: number; left: number; delay: number }[]>([]);

  // Generate floating hearts during capture
  const generateHearts = useCallback(() => {
    const newHearts = Array.from({ length: 12 }, (_, i) => ({
      id: Date.now() + i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
    }));
    setHearts(newHearts);
  }, []);

  // Send selfie request via chat messages (using special prefix)
  const sendSelfieMessage = useCallback(async (type: 'request' | 'accept' | 'decline') => {
    await supabase.from('chat_messages').insert({
      room_id: roomId,
      user_name: userName,
      message: `__SELFIE_${type.toUpperCase()}__`,
      is_reaction: true,
      user_color: '#EC4899',
    });
  }, [roomId, userName]);

  // Initiate selfie request
  const initiateRequest = async () => {
    setPhase('waiting');
    setInitiator(userName);
    await sendSelfieMessage('request');
  };

  // Accept the selfie request
  const acceptRequest = async () => {
    await sendSelfieMessage('accept');
  };

  // Decline the selfie request
  const declineRequest = async () => {
    setPhase('idle');
    setInitiator(null);
    await sendSelfieMessage('decline');
  };

  // Start countdown for both partners
  const startCountdown = useCallback(() => {
    setPhase('countdown');
    setCountdown(5);
  }, []);

  // Handle countdown
  useEffect(() => {
    if (phase !== 'countdown') return;

    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      // Capture moment!
      setPhase('capture');
      generateHearts();
      setShowCaptureDialog(true);
      
      // Reset after capture
      setTimeout(() => {
        setPhase('idle');
        setInitiator(null);
        setShowCaptureDialog(false);
        setHearts([]);
      }, 5000);
    }
  }, [phase, countdown, generateHearts]);

  // Listen for selfie messages
  useEffect(() => {
    const channel = supabase
      .channel(`selfie-sync-${roomId}`)
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `room_id=eq.${roomId}` },
        (payload) => {
          const msg = payload.new as { message: string; user_name: string };
          
          if (!msg.message.startsWith('__SELFIE_')) return;
          
          const type = msg.message.replace('__SELFIE_', '').replace('__', '').toLowerCase();
          
          if (type === 'request' && msg.user_name !== userName) {
            // Someone else initiated a selfie request
            setPhase('waiting');
            setInitiator(msg.user_name);
          } else if (type === 'accept') {
            // Request was accepted, start countdown for everyone
            startCountdown();
          } else if (type === 'decline') {
            // Request was declined
            setPhase('idle');
            setInitiator(null);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, userName, startCountdown]);

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center gap-2 text-primary">
          <Camera className="w-6 h-6" />
          <h3 className="text-lg font-semibold">Couple Selfie</h3>
          <Camera className="w-6 h-6" />
        </div>
        <p className="text-sm text-muted-foreground">
          Take a synchronized selfie moment together! 📸
        </p>
      </div>

      {/* Main Content */}
      <div className="relative">
        {phase === 'idle' && (
          <div className="text-center space-y-4 py-8">
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Camera className="w-12 h-12 text-primary-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              Ready for a couples selfie? Both of you will get a synchronized countdown!
            </p>
            <Button
              onClick={initiateRequest}
              className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground"
            >
              <Camera className="w-4 h-4 mr-2" />
              Start Couple Selfie
            </Button>
          </div>
        )}

        {phase === 'waiting' && initiator === userName && (
          <div className="text-center space-y-4 py-8">
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 border-2 border-primary flex items-center justify-center animate-pulse">
              <Users className="w-12 h-12 text-primary" />
            </div>
            <p className="text-primary font-medium">
              Waiting for your partner to accept...
            </p>
            <p className="text-sm text-muted-foreground">
              They'll see the request and can join the selfie moment! 💕
            </p>
            <Button
              variant="ghost"
              onClick={declineRequest}
              className="text-muted-foreground hover:text-foreground"
            >
              Cancel
            </Button>
          </div>
        )}

        {phase === 'waiting' && initiator !== userName && (
          <div className="text-center space-y-4 py-8">
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center animate-bounce">
              <Heart className="w-12 h-12 text-primary-foreground" fill="currentColor" />
            </div>
            <p className="text-primary font-medium text-lg">
              {initiator} wants a couple selfie! 📸
            </p>
            <p className="text-sm text-muted-foreground">
              Get ready to strike your best pose together!
            </p>
            <div className="flex gap-3 justify-center">
              <Button
                onClick={acceptRequest}
                className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground"
              >
                <Camera className="w-4 h-4 mr-2" />
                Ready! Let's do it!
              </Button>
              <Button
                variant="ghost"
                onClick={declineRequest}
                className="text-muted-foreground hover:text-foreground"
              >
                Not now
              </Button>
            </div>
          </div>
        )}

        {phase === 'countdown' && (
          <div className="text-center space-y-4 py-8 relative overflow-hidden">
            {/* Countdown Circle */}
            <div className="relative">
              <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center animate-pulse">
                <span className="text-6xl font-bold text-primary-foreground">{countdown}</span>
              </div>
              {/* Pulsing rings */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-32 h-32 rounded-full border-4 border-primary/50 animate-ping" />
              </div>
            </div>
            
            <p className="text-2xl font-bold text-primary">
              Get Ready! 📸
            </p>
            <p className="text-sm text-muted-foreground">
              Strike your cutest couple pose!
            </p>
            
            {/* Floating sparkles */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {[...Array(8)].map((_, i) => (
                <Sparkles
                  key={i}
                  className="absolute text-secondary/60 animate-pulse"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 1}s`,
                    width: `${16 + Math.random() * 8}px`,
                    height: `${16 + Math.random() * 8}px`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {phase === 'capture' && (
          <div className="text-center space-y-4 py-8 relative overflow-hidden">
            {/* Flash effect */}
            <div className="absolute inset-0 bg-foreground/80 animate-pulse pointer-events-none" 
                 style={{ animationDuration: '0.3s', animationIterationCount: '3' }} />
            
            {/* Capture moment */}
            <div className="relative z-10">
              <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Camera className="w-16 h-16 text-primary-foreground" />
              </div>
              <p className="text-3xl font-bold text-primary mt-4">
                💕 SELFIE! 💕
              </p>
              <p className="text-sm text-muted-foreground">
                What a beautiful moment together!
              </p>
            </div>

            {/* Floating hearts */}
            {hearts.map((heart) => (
              <div
                key={heart.id}
                className="absolute text-secondary animate-float-up pointer-events-none"
                style={{
                  left: `${heart.left}%`,
                  bottom: '-20px',
                  animationDelay: `${heart.delay}s`,
                  animationDuration: '3s',
                }}
              >
                <Heart className="w-6 h-6" fill="currentColor" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tips */}
      {phase === 'idle' && (
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 space-y-2">
          <h4 className="text-sm font-medium text-primary">💡 Tips for the perfect couple selfie:</h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Both of you will see a synchronized 5-second countdown</li>
            <li>• Get your phones/cameras ready before starting!</li>
            <li>• Try fun poses: heart hands, kissy faces, silly expressions!</li>
            <li>• Share your selfies with each other afterward 💕</li>
          </ul>
        </div>
      )}

      {/* Capture Success Dialog */}
      <Dialog open={showCaptureDialog} onOpenChange={setShowCaptureDialog}>
        <DialogContent className="bg-gradient-cinematic border-border">
          <DialogHeader>
            <DialogTitle className="text-center text-primary flex items-center justify-center gap-2">
              <Heart className="w-5 h-5" fill="currentColor" />
              Perfect Moment! 
              <Heart className="w-5 h-5" fill="currentColor" />
            </DialogTitle>
            <DialogDescription className="text-center">
              You just shared a beautiful selfie moment together! 📸💕
              <br />
              <span className="text-primary">Share your photos with each other!</span>
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center gap-2 pt-4">
            <Button
              onClick={() => setShowCaptureDialog(false)}
              className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground"
            >
              <Heart className="w-4 h-4 mr-2" fill="currentColor" />
              Beautiful!
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
