# Moonlit Cinema redesign

## Goal
Replace the current neon presentation with a cohesive Moonlit Cinema theme throughout Many Us Play while preserving existing room, access, playback, chat, and management behavior.

## Work
1. Establish a shared night-sky palette and semantic design tokens: deep navy, moonlit blue, soft lavender, and luminous white; replace neon gradients, glow treatments, and unrelated warm accents with restrained moonlit surfaces.
2. Refresh the homepage and its hero, access gate, room cards, section dividers, and footer with a clear cinematic hierarchy, visible butterfly branding, consistent surfaces, and polished responsive states.
3. Carry the same visual language into the shared room shell, room backgrounds, and high-visibility shared controls and room cards without changing their behavior.
4. Replace the hero and room-cover imagery with a coherent moonlit visual set that supports the existing room themes.
5. Verify the home and room experience at mobile and desktop sizes, review preview diagnostics, and run relevant project checks.

## Technical details
- Keep the existing React/Vite structure and use the existing CSS semantic tokens and Tailwind components.
- Preserve all access rules, room flows, playback, chat, calls, and database behavior; this is a visual redesign only.
- Respect reduced-motion preferences and avoid adding new application dependencies.
