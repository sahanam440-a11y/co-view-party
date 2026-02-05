import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          // Base styles
          "flex h-11 w-full rounded-xl border bg-background/80 backdrop-blur-sm px-4 py-2.5",
          "text-base text-foreground md:text-sm",
          // Border & shadow
          "border-border/50 shadow-sm",
          // Placeholder
          "placeholder:text-muted-foreground/60",
          // Focus state
          "ring-offset-background transition-all duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-0",
          "focus-visible:border-primary/50 focus-visible:bg-background",
          "focus-visible:shadow-[0_0_0_3px_hsl(var(--primary)/0.08)]",
          // Hover state
          "hover:border-border hover:bg-background/90",
          // File input
          "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
          // Disabled state
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-background/80",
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
