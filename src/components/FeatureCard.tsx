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
        "group relative bg-card/40 backdrop-blur-md border border-border/50 p-6 overflow-hidden",
        "transition-all duration-500 ease-out",
        "hover:shadow-lg hover:border-primary/50 hover:-translate-y-1 hover:bg-card/60",
        "animate-fade-in-up"
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Icon container with pulse effect */}
      <div className="relative w-12 h-12 bg-primary/10 flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform duration-300">
        <Icon className="h-6 w-6 text-primary group-hover:animate-pulse" />
        
        {/* Glow ring on hover */}
        <div className="absolute inset-0 rounded-full bg-primary/20 scale-0 group-hover:scale-150 opacity-0 group-hover:opacity-100 transition-all duration-500" />
      </div>
      
      <h3 className="relative font-semibold mb-2 text-center">{title}</h3>
      <p className="relative text-sm text-muted-foreground text-center">
        {description}
      </p>
    </div>
  );
};
