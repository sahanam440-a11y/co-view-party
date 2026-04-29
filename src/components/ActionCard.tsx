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
        'border border-white/10',
        'p-6 md:p-7',
        'transition-all duration-700 ease-out',
        'hover:-translate-y-1.5 hover:border-white/25',
        variant === 'primary' && 'hover:shadow-[0_30px_60px_-25px_hsl(var(--aura-primary)/0.45)]',
        variant === 'secondary' && 'hover:shadow-[0_30px_60px_-25px_hsl(var(--aura-secondary)/0.45)]',
        'animate-fade-in-up',
        className
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Cinematic gradient wash */}
      <div
        className={cn(
          'pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-br',
          variant === 'primary' && 'from-[hsl(var(--aura-primary)/0.16)] via-transparent to-[hsl(var(--aura-accent)/0.10)]',
          variant === 'secondary' && 'from-[hsl(var(--aura-secondary)/0.16)] via-transparent to-[hsl(var(--aura-primary)/0.10)]'
        )}
      />

      {/* Header with gradient accent line */}
      <div className="relative mb-5 flex items-center gap-3">
        <span
          className={cn(
            'h-7 w-[3px] rounded-full transition-all duration-500',
            variant === 'primary' && 'bg-gradient-to-b from-[hsl(var(--aura-primary))] to-[hsl(var(--aura-accent))] group-hover:h-8',
            variant === 'secondary' && 'bg-gradient-to-b from-[hsl(var(--aura-secondary))] to-[hsl(var(--aura-primary))] group-hover:h-8'
          )}
          style={{ boxShadow: '0 0 12px hsl(var(--aura-primary) / 0.5)' }}
        />
        <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
      </div>

      {/* Content */}
      <div className="relative">{children}</div>

      {/* Corner glow accent */}
      <span
        className={cn(
          'pointer-events-none absolute -bottom-12 -right-12 h-36 w-36 rounded-full blur-3xl opacity-0 group-hover:opacity-90 transition-opacity duration-1000',
          variant === 'primary' && 'bg-[hsl(var(--aura-primary)/0.25)]',
          variant === 'secondary' && 'bg-[hsl(var(--aura-secondary)/0.25)]'
        )}
      />
      <span
        className={cn(
          'pointer-events-none absolute -top-12 -left-12 h-32 w-32 rounded-full blur-3xl opacity-0 group-hover:opacity-60 transition-opacity duration-1000',
          variant === 'primary' && 'bg-[hsl(var(--aura-accent)/0.2)]',
          variant === 'secondary' && 'bg-[hsl(var(--aura-primary)/0.2)]'
        )}
      />
    </div>
  );
};
