import { Play, Users, Sparkles } from 'lucide-react';
import heroImage from '@/assets/hero-image.jpg';
import { AnimatedButterfly } from './AnimatedButterfly';

export const HeroSection = () => {
  return (
    <div className="relative w-full overflow-hidden">
      <header className="relative h-[82vh] md:h-[78vh] lg:h-[84vh] w-full" role="banner">
        {/* Background image */}
        <img
          src={heroImage}
          alt="Manyu's Play - Watch videos and listen to music together with friends"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.08]"
          style={{
            imageRendering: 'auto',
            WebkitBackfaceVisibility: 'hidden',
            backfaceVisibility: 'hidden',
          }}
          fetchPriority="high"
          decoding="async"
        />

        {/* Cinematic depth + neon wash */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/35 via-transparent to-transparent" />
        <div
          className="absolute inset-0 mix-blend-screen opacity-50"
          style={{
            backgroundImage: 'linear-gradient(135deg, hsl(var(--aura-primary) / 0.32), transparent 40%, hsl(var(--aura-secondary) / 0.32))',
          }}
        />
        {/* Animated aurora ribbon */}
        <div
          className="absolute inset-0 opacity-50 mix-blend-screen pointer-events-none"
          style={{
            background: 'linear-gradient(110deg, transparent 30%, hsl(var(--aura-primary) / 0.35) 45%, hsl(var(--aura-secondary) / 0.35) 55%, transparent 70%)',
            backgroundSize: '300% 100%',
            animation: 'aurora-pan 14s linear infinite',
          }}
        />
        {/* Faint grid floor */}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-grid-neon opacity-25" style={{ maskImage: 'linear-gradient(to top, black, transparent)', WebkitMaskImage: 'linear-gradient(to top, black, transparent)' }} />

        {/* Drifting aura orbs */}
        <div
          className="absolute top-[14%] left-[10%] w-80 h-80 rounded-full blur-[120px] opacity-70"
          style={{ background: 'radial-gradient(circle, hsl(var(--aura-primary) / 0.85), transparent 70%)', animation: 'orbit-glow 8s ease-in-out infinite' }}
        />
        <div
          className="absolute top-[26%] right-[12%] w-96 h-96 rounded-full blur-[130px] opacity-60"
          style={{ background: 'radial-gradient(circle, hsl(var(--aura-secondary) / 0.75), transparent 70%)', animation: 'orbit-glow 11s ease-in-out infinite 1.5s' }}
        />
        <div
          className="absolute bottom-[16%] left-[42%] w-[28rem] h-[28rem] rounded-full blur-[150px] opacity-55"
          style={{ background: 'radial-gradient(circle, hsl(var(--aura-accent) / 0.7), transparent 70%)', animation: 'orbit-glow 13s ease-in-out infinite 3s' }}
        />

        {/* Vignette */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, transparent 30%, hsl(var(--background) / 0.7) 100%)' }} />

        {/* Main content */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-[10%] md:pb-[8%] px-4">
          {/* Butterfly + Brand Name */}
          <div className="flex flex-col items-center animate-fade-in-up">
            <div className="relative mb-5">
              {/* Multi-layer aura */}
              <div className="absolute inset-0 rounded-full blur-3xl scale-[2.8]" style={{ background: 'radial-gradient(circle, hsl(var(--aura-primary) / 0.6), transparent 70%)', animation: 'orbit-glow 4s ease-in-out infinite' }} />
              <div className="absolute inset-0 rounded-full blur-2xl scale-[1.7]" style={{ background: 'radial-gradient(circle, hsl(var(--aura-secondary) / 0.55), transparent 70%)', animation: 'orbit-glow 5s ease-in-out infinite 0.8s' }} />
              <AnimatedButterfly size="lg" className="animate-butterfly-fly relative z-10 animate-pulse-neon" />
            </div>

            {/* Wordmark — neon aurora */}
            <div className="relative">
              <h1
                className="relative text-5xl md:text-7xl lg:text-8xl font-black tracking-[0.16em] leading-none text-neon"
                style={{
                  filter: 'drop-shadow(0 4px 28px hsl(var(--aura-primary) / 0.7)) drop-shadow(0 2px 10px hsl(var(--aura-secondary) / 0.45)) drop-shadow(0 1px 4px rgba(0,0,0,0.85))',
                  WebkitFontSmoothing: 'antialiased',
                }}
              >
                MANY US PLAY
              </h1>
              {/* Aurora underline */}
              <div
                className="mt-4 mx-auto h-[2px] w-40 md:w-56 rounded-full opacity-90"
                style={{
                  background: 'var(--gradient-aurora)',
                  backgroundSize: '300% 100%',
                  animation: 'aurora-pan 8s linear infinite',
                  boxShadow: '0 0 20px hsl(var(--aura-primary) / 0.6)',
                }}
              />
            </div>
          </div>

          {/* Tagline */}
          <p
            className="mt-6 text-base md:text-lg lg:text-xl text-foreground/95 text-center max-w-xl animate-fade-in-up font-medium tracking-wide"
            style={{
              animationDelay: '150ms',
              textShadow: '0 1px 4px rgba(0,0,0,0.9), 0 0 20px hsl(var(--aura-primary) / 0.35)',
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
                className="group/pill relative flex items-center gap-2 px-4 py-2 rounded-full glass-premium ring-luxe border border-white/10 transition-all duration-500 hover:border-white/30 hover:-translate-y-0.5 hover:shadow-[0_0_30px_hsl(var(--aura-primary)/0.45)]"
              >
                <span className="absolute inset-0 rounded-full opacity-0 group-hover/pill:opacity-100 transition-opacity duration-500" style={{ background: 'linear-gradient(135deg, hsl(var(--aura-primary) / 0.25), hsl(var(--aura-secondary) / 0.18))' }} />
                <Icon className="relative h-3.5 w-3.5 text-foreground" />
                <span className="relative text-xs font-semibold text-foreground tracking-wide">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-44 bg-gradient-to-t from-background via-background/90 to-transparent" />
      </header>
    </div>
  );
};
