import { cn } from "@/lib/utils";
import { AnimatedButterfly } from "./AnimatedButterfly";

interface ButterflyLoaderProps {
  className?: string;
  message?: string;
}

export const ButterflyLoader = ({ className, message = "Loading..." }: ButterflyLoaderProps) => {
  return (
    <div className={cn("flex flex-col items-center justify-center", className)}>
      {/* Use the unified AnimatedButterfly component */}
      <div className="mb-6">
        <AnimatedButterfly size="lg" className="animate-butterfly-fly" />
      </div>
      
      {message && (
        <p className="text-muted-foreground text-sm font-medium animate-pulse">{message}</p>
      )}
    </div>
  );
};
