import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  delay?: number;
}

export const FeatureCard = ({ icon: Icon, title, description, delay = 0 }: FeatureCardProps) => {
  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl',
        'bg-card/60 backdrop-blur-lg',
        'border border-border/30',
        'p-6 md:p-8',
        'transition-all duration-500 ease-out',
        'hover:bg-card/80 hover:border-primary/40 hover:-translate-y-2',
        'hover:shadow-[0_8px_30px_-12px_hsl(var(--primary)/0.25)]',
        'animate-fade-in-up'
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Subtle gradient shine on hover */}
      <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10" />

      {/* Floating icon container */}
      <div className="relative mx-auto mb-5 flex h-14 w-14 items-center justify-center">
        {/* Soft glow behind icon */}
        <span className="absolute inset-0 rounded-full bg-primary/15 blur-md scale-110 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        {/* Icon circle */}
        <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 ring-1 ring-primary/20 group-hover:ring-primary/40 group-hover:scale-110 transition-all duration-300">
          <Icon className="h-5 w-5 text-primary transition-transform duration-300 group-hover:scale-110" />
        </span>
      </div>

      {/* Title */}
      <h3 className="relative mb-2 text-center text-base font-semibold tracking-tight text-foreground">
        {title}
      </h3>

      {/* Description */}
      <p className="relative text-center text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

      {/* Decorative corner accent */}
      <span className="pointer-events-none absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-primary/5 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
    </div>
  );
};
