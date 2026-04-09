import { useState, useEffect } from 'react';
import { ShieldCheck, AlertTriangle, Clock, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { isNameBlocked, BLOCKED_NAME_MESSAGE } from '@/lib/nameBlocklist';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface AccessGateProps {
  onApproved: (name: string) => void;
  initialName: string;
  sessionId: string;
}

export const AccessGate = ({ onApproved, initialName, sessionId }: AccessGateProps) => {
  const navigate = useNavigate();
  const [name, setName] = useState(initialName);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'pending' | 'denied'>('idle');

  // Check if already approved on mount
  useEffect(() => {
    if (!sessionId) return;
    const checkStatus = async () => {
      const { data } = await supabase
        .from('access_requests')
        .select('status, name')
        .eq('session_id', sessionId)
        .maybeSingle();

      if (data?.status === 'approved') {
        onApproved(data.name);
      } else if (data?.status === 'pending') {
        setName(data.name);
        setStatus('pending');
      } else if (data?.status === 'denied') {
        setName(data.name);
        setStatus('denied');
      }
    };
    checkStatus();

    // Subscribe to realtime changes for this session's request
    const channel = supabase
      .channel(`access-${sessionId}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'access_requests',
        filter: `session_id=eq.${sessionId}`,
      }, (payload: any) => {
        if (payload.new.status === 'approved') {
          toast.success('Access approved! Welcome in.');
          onApproved(payload.new.name);
        } else if (payload.new.status === 'denied') {
          setStatus('denied');
          toast.error('Access denied by management.');
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [sessionId, onApproved]);

  const handleSubmit = async () => {
    const trimmed = name.trim();
    if (!trimmed) { toast.error('Please enter your name'); return; }
    if (trimmed.length < 2) { toast.error('Name must be at least 2 characters'); return; }
    if (isNameBlocked(trimmed)) { toast.error(BLOCKED_NAME_MESSAGE); return; }

    setStatus('submitting');

    try {
      // Upsert request
      const { error } = await supabase
        .from('access_requests')
        .upsert({
          session_id: sessionId,
          name: trimmed,
          status: 'pending',
          reviewed_at: null,
        }, { onConflict: 'session_id' });

      if (error) throw error;
      setStatus('pending');
      toast.info('Request submitted! Waiting for management approval.');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to submit request');
      setStatus('idle');
    }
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
          <span className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-amber-500/10 blur-3xl" />
          <span className="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-orange-500/10 blur-3xl" />

          <div className="relative space-y-5">
            <div className="flex flex-col items-center text-center gap-3">
              <div className="h-14 w-14 rounded-full bg-amber-500/10 flex items-center justify-center">
                <Lock className="h-7 w-7 text-amber-500" />
              </div>
              <h2 className="text-lg md:text-xl font-bold tracking-tight text-foreground">
                🚧 App Under Development
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
                This app is still in progress. You cannot access without
                <span className="text-amber-500 font-medium"> management permission</span>.
                Enter your name below to request access.
              </p>
            </div>

            {status === 'pending' ? (
              <div className="flex flex-col items-center gap-3 py-4">
                <div className="h-12 w-12 rounded-full bg-amber-500/10 flex items-center justify-center animate-pulse">
                  <Clock className="h-6 w-6 text-amber-500" />
                </div>
                <p className="text-sm font-medium text-amber-500">Request Pending</p>
                <p className="text-xs text-muted-foreground text-center max-w-xs">
                  Your access request for "<span className="font-medium text-foreground">{name}</span>" is being reviewed by management. You'll be notified automatically.
                </p>
              </div>
            ) : status === 'denied' ? (
              <div className="flex flex-col items-center gap-3 py-4">
                <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-destructive" />
                </div>
                <p className="text-sm font-medium text-destructive">Access Denied</p>
                <p className="text-xs text-muted-foreground text-center max-w-xs">
                  Your request was denied. Contact management for assistance.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setStatus('idle')}
                  className="mt-2"
                >
                  Try Again
                </Button>
              </div>
            ) : (
              <div className="space-y-3 max-w-sm mx-auto">
                <div>
                  <label className="text-xs font-medium mb-1.5 block text-muted-foreground uppercase tracking-wider text-center">
                    Your Name
                  </label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    maxLength={50}
                    className="rounded-xl border-border/50 bg-background/50 text-center transition-all duration-300 focus:border-amber-500/50 focus:shadow-md"
                    onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  />
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={status === 'submitting'}
                  className="w-full rounded-xl min-h-[44px] bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white border-0 shadow-md hover:shadow-lg transition-all duration-300"
                >
                  {status === 'submitting' ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Submitting…
                    </span>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4 mr-2" />
                      Request Access
                    </>
                  )}
                </Button>
              </div>
            )}

            {/* Management Login Link */}
            <div className="pt-2 border-t border-border/30">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/management')}
                className="w-full text-xs text-muted-foreground/60 hover:text-muted-foreground"
              >
                <Lock className="h-3 w-3 mr-1.5" />
                Management Login
              </Button>
            </div>

            <p className="text-[11px] text-muted-foreground/50 text-center">
              Only approved members can access the rooms. Contact management for permission.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
