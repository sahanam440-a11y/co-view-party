import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface ActionCardProps {
  title: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary';
  delay?: number;
  className?: string;
}

export const ActionCard = ({ title, children, variant = 'primary', delay = 0, className }: ActionCardProps) => {
  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl shimmer-overlay',
        'glass-premium ring-luxe',
        'border border-border/60',
        'p-6 md:p-7',
        'transition-all duration-700 ease-out',
        'hover:-translate-y-1 hover:border-primary/40',
        variant === 'primary' && 'hover:shadow-glow-primary',
        variant === 'secondary' && 'hover:shadow-glow-primary',
        'animate-fade-in-up',
        className
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Cinematic gradient wash */}
      <div
        className={cn(
          'pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-br',
          variant === 'primary' && 'from-primary/10 via-transparent to-secondary/10',
          variant === 'secondary' && 'from-secondary/10 via-transparent to-primary/10'
        )}
      />

      {/* Header with gradient accent line */}
      <div className="relative mb-5 flex items-center gap-3">
        <span
          className={cn(
            'h-7 w-[3px] rounded-full transition-all duration-500',
            variant === 'primary' && 'bg-gradient-to-b from-primary to-secondary group-hover:h-8',
            variant === 'secondary' && 'bg-gradient-to-b from-secondary to-primary group-hover:h-8'
          )}
          style={{ boxShadow: '0 0 12px hsl(var(--aura-primary) / 0.3)' }}
        />
        <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
      </div>

      {/* Content */}
      <div className="relative">{children}</div>

      {/* Corner glow accent */}
      <span
        className={cn(
          'pointer-events-none absolute -bottom-12 -right-12 h-36 w-36 rounded-full blur-3xl opacity-0 group-hover:opacity-90 transition-opacity duration-1000',
          variant === 'primary' && 'bg-primary/15',
          variant === 'secondary' && 'bg-secondary/15'
        )}
      />
      <span
        className={cn(
          'pointer-events-none absolute -top-12 -left-12 h-32 w-32 rounded-full blur-3xl opacity-0 group-hover:opacity-60 transition-opacity duration-1000',
          variant === 'primary' && 'bg-secondary/15',
          variant === 'secondary' && 'bg-primary/15'
        )}
      />
    </div>
  );
};
