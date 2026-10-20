import { Play, Users, MessageCircle } from 'lucide-react';
import heroImage from '@/assets/hero-image.jpg';
import { AnimatedButterfly } from './AnimatedButterfly';

export const HeroSection = () => {
  return (
    <div className="relative w-full overflow-hidden">
      <header className="relative isolate h-[82vh] min-h-[590px] md:h-[78vh] md:min-h-[650px] lg:h-[84vh] w-full" role="banner">
        {/* Background image */}
        <img
          src={heroImage}
          alt="Manyu's Play - Watch videos and listen to music together with friends"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.08]"
          width={1792}
          height={1024}
          style={{
            imageRendering: 'auto',
            WebkitBackfaceVisibility: 'hidden',
            backfaceVisibility: 'hidden',
          }}
          fetchPriority="high"
          decoding="async"
        />

        {/* Moonlit depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-background/10" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/25 via-transparent to-transparent" />
        <div
          className="absolute inset-0 opacity-45"
          style={{
            backgroundImage: 'linear-gradient(135deg, hsl(var(--aura-primary) / 0.12), transparent 46%, hsl(var(--aura-secondary) / 0.12))',
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background/90 to-transparent" />

        {/* Vignette */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 58% 40%, transparent 28%, hsl(var(--background) / 0.42) 100%)' }} />

        {/* Main content */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-[9%] md:pb-[7%] px-4">
          {/* Butterfly + Brand Name */}
          <div className="flex flex-col items-center animate-fade-in-up">
            <div className="relative mb-5">
              <div className="absolute inset-0 rounded-full blur-3xl scale-[2.1]" style={{ background: 'radial-gradient(circle, hsl(var(--aura-secondary) / 0.34), transparent 70%)' }} />
              <AnimatedButterfly size="lg" className="animate-butterfly-fly relative z-10" />
            </div>

            {/* Wordmark */}
            <div className="relative">
              <h1
                className="relative max-w-full text-center font-serif text-5xl md:text-7xl lg:text-8xl font-semibold tracking-normal leading-none text-foreground"
                style={{
                  filter: 'drop-shadow(0 3px 22px hsl(var(--background) / 0.9)) drop-shadow(0 2px 10px hsl(var(--aura-primary) / 0.24))',
                  WebkitFontSmoothing: 'antialiased',
                }}
              >
                MANY US PLAY
              </h1>
              {/* Moonlight underline */}
              <div
                className="mt-5 mx-auto h-px w-32 md:w-44 rounded-full opacity-90"
                style={{
                  background: 'var(--gradient-aurora)',
                  boxShadow: '0 0 18px hsl(var(--aura-primary) / 0.32)',
                }}
              />
            </div>
          </div>

          {/* Tagline */}
          <p
            className="mt-6 text-base md:text-lg lg:text-xl text-foreground/95 text-center max-w-xl animate-fade-in-up font-medium"
            style={{
              animationDelay: '150ms',
              textShadow: '0 1px 4px hsl(var(--background) / 0.9), 0 0 20px hsl(var(--background) / 0.8)',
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
              { icon: MessageCircle, label: 'Real-time Chat' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="group/pill relative flex items-center gap-2 px-4 py-2 rounded-full glass-premium ring-luxe border border-border/60 transition-all duration-500 hover:border-primary/50 hover:-translate-y-0.5 hover:shadow-glow-primary"
              >
                <span className="absolute inset-0 rounded-full opacity-0 group-hover/pill:opacity-100 transition-opacity duration-500" style={{ background: 'linear-gradient(135deg, hsl(var(--aura-primary) / 0.12), hsl(var(--aura-secondary) / 0.1))' }} />
                <Icon className="relative h-3.5 w-3.5 text-foreground" />
                <span className="relative text-xs font-semibold text-foreground tracking-wide">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-36 bg-gradient-to-t from-background via-background/85 to-transparent" />
      </header>
    </div>
  );
};
