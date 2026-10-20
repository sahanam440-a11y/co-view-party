/**
 * Simplified mountain silhouette for Room page.
 * Reduced complexity for better performance during video playback.
 */
export const RoomMountains = () => {
  return (
    <svg
      viewBox="0 0 1440 200"
      className="w-full h-auto"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        {/* Simplified gradients */}
        <linearGradient id="room-mountain-back" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="hsl(var(--aura-accent))" stopOpacity="0.35" />
          <stop offset="100%" stopColor="hsl(var(--background))" />
        </linearGradient>
        <linearGradient id="room-mountain-front" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="hsl(var(--background))" />
          <stop offset="100%" stopColor="hsl(var(--background))" />
        </linearGradient>
      </defs>

      {/* Back mountains - simplified path */}
      <path
        d="M0,200 L0,120 L200,80 L400,110 L600,60 L800,100 L1000,70 L1200,105 L1440,85 L1440,200 Z"
        fill="url(#room-mountain-back)"
      />

      {/* Front mountains - simplified path */}
      <path
        d="M0,200 L0,150 L180,120 L360,145 L540,100 L720,135 L900,110 L1080,140 L1260,115 L1440,145 L1440,200 Z"
        fill="url(#room-mountain-front)"
      />
    </svg>
  );
};
