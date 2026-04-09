import { useState } from 'react';
import { ShieldCheck, AlertTriangle, ArrowRight, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { isNameBlocked, BLOCKED_NAME_MESSAGE } from '@/lib/nameBlocklist';
import { toast } from 'sonner';

interface AccessGateProps {
  onApproved: (name: string) => void;
  initialName: string;
}

export const AccessGate = ({ onApproved, initialName }: AccessGateProps) => {
  const [name, setName] = useState(initialName);
  const [status, setStatus] = useState<'idle' | 'checking' | 'denied'>('idle');

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error('Please enter your name');
      return;
    }
    if (trimmed.length < 2) {
      toast.error('Name must be at least 2 characters');
      return;
    }

    setStatus('checking');

    // Simulate a brief approval check
    setTimeout(() => {
      if (isNameBlocked(trimmed)) {
        setStatus('denied');
        toast.error('Access denied. You are not authorized.');
        return;
      }

      setStatus('idle');
      toast.success('Access granted! Welcome in.');
      onApproved(trimmed);
    }, 1200);
  };

  return (
    <section className="container mx-auto px-4 pb-8 md:pb-10">
      <div className="max-w-2xl mx-auto">
        <div
          className={cn(
            'relative overflow-hidden rounded-2xl',
            'bg-card/60 backdrop-blur-lg',
            'border border-amber-500/20',
            'p-6 md:p-8',
            'animate-fade-in-up'
          )}
          style={{ animationDelay: '100ms' }}
        >
          {/* Background glow */}
          <span className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-amber-500/10 blur-3xl" />
          <span className="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-orange-500/10 blur-3xl" />

          <div className="relative space-y-5">
            {/* Icon & heading */}
            <div className="flex flex-col items-center text-center gap-3">
              <div className="h-14 w-14 rounded-full bg-amber-500/10 flex items-center justify-center">
                <Lock className="h-7 w-7 text-amber-500" />
              </div>
              <h2 className="text-lg md:text-xl font-bold tracking-tight text-foreground">
                🚧 App Under Development
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
                This app is still in progress. You cannot access it without
                <span className="text-amber-500 font-medium"> management permission</span>.
                Please enter your name below for approval.
              </p>
            </div>

            {/* Name input */}
            <div className="space-y-3 max-w-sm mx-auto">
              <div>
                <label className="text-xs font-medium mb-1.5 block text-muted-foreground uppercase tracking-wider text-center">
                  Your Name
                </label>
                <Input
                  value={name}
                  onChange={(e) => { setName(e.target.value); setStatus('idle'); }}
                  placeholder="Enter your full name"
                  maxLength={50}
                  className={cn(
                    'rounded-xl border-border/50 bg-background/50 text-center transition-all duration-300 focus:border-amber-500/50 focus:shadow-md',
                    status === 'denied' && 'border-destructive/60'
                  )}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                />
              </div>

              {status === 'denied' && (
                <div className="flex items-center justify-center gap-2 text-destructive text-sm animate-fade-in">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="font-medium">Access Denied — Not authorized</span>
                </div>
              )}

              <Button
                onClick={handleSubmit}
                disabled={status === 'checking'}
                className="w-full rounded-xl min-h-[44px] bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white border-0 shadow-md hover:shadow-lg transition-all duration-300"
              >
                {status === 'checking' ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Checking approval…
                  </span>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4 mr-2" />
                    Request Access
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </div>

            {/* Subtle note */}
            <p className="text-[11px] text-muted-foreground/50 text-center">
              Only approved members can access the rooms. Contact management for permission.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
