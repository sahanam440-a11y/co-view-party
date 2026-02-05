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
        'group relative overflow-hidden rounded-2xl',
        'bg-card/60 backdrop-blur-lg',
        'border border-border/30',
        'p-6 md:p-7',
        'transition-all duration-500 ease-out',
        'hover:bg-card/80 hover:-translate-y-2',
        'hover:shadow-[0_12px_40px_-15px_hsl(var(--primary)/0.2)]',
        variant === 'primary' && 'hover:border-primary/40',
        variant === 'secondary' && 'hover:border-secondary/40',
         'animate-fade-in-up',
         className
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Gradient shine overlay */}
      <div
        className={cn(
          'pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700',
          'bg-gradient-to-br',
          variant === 'primary' && 'from-primary/10 via-transparent to-secondary/5',
          variant === 'secondary' && 'from-secondary/10 via-transparent to-primary/5'
        )}
      />

      {/* Header with accent line */}
      <div className="relative mb-5 flex items-center gap-3">
        {/* Accent bar */}
        <span
          className={cn(
            'h-6 w-1 rounded-full transition-all duration-300',
            variant === 'primary' && 'bg-primary/70 group-hover:bg-primary group-hover:h-7',
            variant === 'secondary' && 'bg-secondary/70 group-hover:bg-secondary group-hover:h-7'
          )}
        />
        <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
      </div>

      {/* Content */}
      <div className="relative">{children}</div>

      {/* Corner glow accent */}
      <span
        className={cn(
          'pointer-events-none absolute -bottom-8 -right-8 h-28 w-28 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700',
          variant === 'primary' && 'bg-primary/10',
          variant === 'secondary' && 'bg-secondary/10'
        )}
      />
    </div>
  );
};
