import { cn } from "@/lib/utils";

interface ButterflyLoaderProps {
  className?: string;
  message?: string;
}

export const ButterflyLoader = ({ className, message = "Loading..." }: ButterflyLoaderProps) => {
  return (
    <div className={cn("flex flex-col items-center justify-center", className)}>
      {/* Butterfly SVG with flapping animation */}
      <div className="relative w-20 h-20 mb-4">
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Left wing */}
          <ellipse
            cx="35"
            cy="45"
            rx="28"
            ry="35"
            className="fill-primary/80 origin-[50px_50px] animate-[flapLeft_0.4s_ease-in-out_infinite]"
          />
          <ellipse
            cx="38"
            cy="70"
            rx="18"
            ry="22"
            className="fill-primary/60 origin-[50px_50px] animate-[flapLeft_0.4s_ease-in-out_infinite]"
          />
          
          {/* Right wing */}
          <ellipse
            cx="65"
            cy="45"
            rx="28"
            ry="35"
            className="fill-primary/80 origin-[50px_50px] animate-[flapRight_0.4s_ease-in-out_infinite]"
          />
          <ellipse
            cx="62"
            cy="70"
            rx="18"
            ry="22"
            className="fill-primary/60 origin-[50px_50px] animate-[flapRight_0.4s_ease-in-out_infinite]"
          />
          
          {/* Body */}
          <ellipse
            cx="50"
            cy="55"
            rx="5"
            ry="30"
            className="fill-foreground"
          />
          
          {/* Head */}
          <circle
            cx="50"
            cy="22"
            r="6"
            className="fill-foreground"
          />
          
          {/* Antennae */}
          <path
            d="M47 18 Q42 8 38 5"
            className="stroke-foreground fill-none stroke-2"
            strokeLinecap="round"
          />
          <path
            d="M53 18 Q58 8 62 5"
            className="stroke-foreground fill-none stroke-2"
            strokeLinecap="round"
          />
          
          {/* Wing patterns */}
          <circle cx="30" cy="40" r="6" className="fill-background/40" />
          <circle cx="70" cy="40" r="6" className="fill-background/40" />
          <circle cx="35" cy="55" r="4" className="fill-background/30" />
          <circle cx="65" cy="55" r="4" className="fill-background/30" />
        </svg>
      </div>
      
      {message && (
        <p className="text-muted-foreground text-sm animate-pulse">{message}</p>
      )}
      
      <style>{`
        @keyframes flapLeft {
          0%, 100% {
            transform: scaleX(1) rotateY(0deg);
          }
          50% {
            transform: scaleX(0.3) rotateY(-60deg);
          }
        }
        
        @keyframes flapRight {
          0%, 100% {
            transform: scaleX(1) rotateY(0deg);
          }
          50% {
            transform: scaleX(0.3) rotateY(60deg);
          }
        }
      `}</style>
    </div>
  );
};
