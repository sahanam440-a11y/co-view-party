import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          // Base styles
          "flex h-11 w-full rounded-xl border bg-card/60 backdrop-blur-sm px-4 py-2.5",
          "text-base text-foreground md:text-sm",
          // Border & shadow
          "border-border/40 shadow-sm",
          // Placeholder
          "placeholder:text-muted-foreground/60",
          // Focus state
          "ring-offset-background transition-all duration-300 ease-out",
          "focus-visible:outline-none",
          "focus-visible:border-primary/60 focus-visible:bg-card/80",
          "focus-visible:shadow-[0_0_0_4px_hsl(var(--primary)/0.12),0_1px_2px_0_hsl(var(--foreground)/0.05)]",
          "focus-visible:scale-[1.01]",
          // Hover state
          "hover:border-border/60 hover:bg-card/70",
          // File input
          "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
          // Disabled state
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-card/60",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
