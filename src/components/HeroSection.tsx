import { Play, Users, Sparkles } from 'lucide-react';
import heroImage from '@/assets/hero-image.jpg';
import { AnimatedButterfly } from './AnimatedButterfly';

export const HeroSection = () => {
  return (
    <div className="relative w-full overflow-hidden">
      <header className="relative h-[78vh] md:h-[72vh] lg:h-[78vh] w-full" role="banner">
        {/* Background image */}
        <img
          src={heroImage}
          alt="Manyu's Play - Watch videos and listen to music together with friends"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.04]"
          style={{
            imageRendering: 'auto',
            WebkitBackfaceVisibility: 'hidden',
            backfaceVisibility: 'hidden',
          }}
          fetchPriority="high"
          decoding="async"
        />

        {/* Cinematic depth layers */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-gradient-cinematic mix-blend-soft-light opacity-80" />

        {/* Drifting aura orbs */}
        <div
          className="absolute top-[18%] left-[12%] w-72 h-72 rounded-full blur-[110px] opacity-50"
          style={{ background: 'radial-gradient(circle, hsl(var(--aura-primary) / 0.7), transparent 70%)', animation: 'orbit-glow 8s ease-in-out infinite' }}
        />
        <div
          className="absolute top-[28%] right-[14%] w-80 h-80 rounded-full blur-[120px] opacity-40"
          style={{ background: 'radial-gradient(circle, hsl(var(--aura-secondary) / 0.55), transparent 70%)', animation: 'orbit-glow 11s ease-in-out infinite 1.5s' }}
        />
        <div
          className="absolute bottom-[20%] left-[40%] w-96 h-96 rounded-full blur-[140px] opacity-35"
          style={{ background: 'radial-gradient(circle, hsl(var(--aura-accent) / 0.55), transparent 70%)', animation: 'orbit-glow 13s ease-in-out infinite 3s' }}
        />

        {/* Vignette */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, transparent 35%, hsl(var(--background) / 0.6) 100%)' }} />

        {/* Main content */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-[10%] md:pb-[8%] px-4">
          {/* Butterfly + Brand Name */}
          <div className="flex flex-col items-center animate-fade-in-up">
            <div className="relative mb-4">
              {/* Multi-layer aura */}
              <div className="absolute inset-0 rounded-full blur-3xl scale-[2.5]" style={{ background: 'radial-gradient(circle, hsl(var(--aura-primary) / 0.45), transparent 70%)', animation: 'orbit-glow 4s ease-in-out infinite' }} />
              <div className="absolute inset-0 rounded-full blur-2xl scale-[1.6]" style={{ background: 'radial-gradient(circle, hsl(var(--aura-accent) / 0.35), transparent 70%)', animation: 'orbit-glow 5s ease-in-out infinite 0.8s' }} />
              <AnimatedButterfly size="lg" className="animate-butterfly-fly relative z-10" />
            </div>

            {/* Wordmark with cinematic depth */}
            <div className="relative">
              <h1
                className="relative text-5xl md:text-6xl lg:text-7xl font-black tracking-[0.18em] leading-none text-luxe"
                style={{
                  filter: 'drop-shadow(0 4px 24px hsl(var(--aura-primary) / 0.45)) drop-shadow(0 2px 8px rgba(0,0,0,0.85))',
                  WebkitFontSmoothing: 'antialiased',
                }}
              >
                MANY US PLAY
              </h1>
              {/* Subtle aurora underline accent */}
              <div className="mt-3 mx-auto h-px w-32 md:w-44 opacity-70" style={{ background: 'linear-gradient(90deg, transparent, hsl(var(--aura-primary) / 0.8), hsl(var(--aura-accent) / 0.8), transparent)' }} />
            </div>
          </div>

          {/* Tagline */}
          <p
            className="mt-5 text-base md:text-lg lg:text-xl text-foreground/90 text-center max-w-xl animate-fade-in-up font-medium tracking-wide"
            style={{
              animationDelay: '150ms',
              textShadow: '0 1px 4px rgba(0,0,0,0.9), 0 4px 16px rgba(0,0,0,0.7)',
            }}
          >
            Watch & listen together in real-time with friends
          </p>

          {/* Premium feature pills */}
          <div
            className="flex flex-wrap items-center justify-center gap-2.5 md:gap-3 mt-7 animate-fade-in-up"
            style={{ animationDelay: '300ms' }}
          >
            {[
              { icon: Play, label: 'Synced Playback' },
              { icon: Users, label: 'Live Together' },
              { icon: Sparkles, label: 'Real-time Chat' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="group/pill relative flex items-center gap-2 px-4 py-2 rounded-full glass-premium ring-luxe border border-white/10 transition-all duration-500 hover:border-white/25 hover:-translate-y-0.5"
              >
                <span className="absolute inset-0 rounded-full opacity-0 group-hover/pill:opacity-100 transition-opacity duration-500" style={{ background: 'linear-gradient(135deg, hsl(var(--aura-primary) / 0.18), hsl(var(--aura-accent) / 0.12))' }} />
                <Icon className="relative h-3.5 w-3.5 text-foreground" />
                <span className="relative text-xs font-semibold text-foreground tracking-wide">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-background via-background/85 to-transparent" />
      </header>
    </div>
  );
};
