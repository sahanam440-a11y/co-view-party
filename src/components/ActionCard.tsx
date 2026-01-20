import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface ActionCardProps {
  title: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary';
  delay?: number;
}

export const ActionCard = ({ title, children, variant = 'primary', delay = 0 }: ActionCardProps) => {
  return (
    <div 
      className={cn(
        "relative bg-card/40 backdrop-blur-md border border-border/50 p-6 overflow-hidden",
        "transition-all duration-500 ease-out",
        "hover:shadow-xl hover:-translate-y-1 hover:bg-card/60",
        variant === 'primary' && "hover:border-primary/50",
        variant === 'secondary' && "hover:border-secondary/50",
        "animate-fade-in-up"
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Animated border gradient */}
      <div className={cn(
        "absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500",
        "bg-gradient-to-br",
        variant === 'primary' && "from-primary/10 via-transparent to-primary/5",
        variant === 'secondary' && "from-secondary/10 via-transparent to-secondary/5"
      )} />
      
      <h2 className="relative text-xl font-semibold mb-4">{title}</h2>
      <div className="relative">
        {children}
      </div>
    </div>
  );
};
