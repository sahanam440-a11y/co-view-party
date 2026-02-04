import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

// Import all hero slides
import slide01 from '@/assets/hero-slides/slide-01.jpg';
import slide02 from '@/assets/hero-slides/slide-02.jpg';
import slide03 from '@/assets/hero-slides/slide-03.jpg';
import slide04 from '@/assets/hero-slides/slide-04.jpg';
import slide05 from '@/assets/hero-slides/slide-05.jpg';
import slide06 from '@/assets/hero-slides/slide-06.jpg';
import slide07 from '@/assets/hero-slides/slide-07.jpg';
import slide08 from '@/assets/hero-slides/slide-08.jpg';
import slide09 from '@/assets/hero-slides/slide-09.jpg';
import slide10 from '@/assets/hero-slides/slide-10.jpg';
import slide11 from '@/assets/hero-slides/slide-11.jpg';
import slide12 from '@/assets/hero-slides/slide-12.jpg';

const heroSlides = [
  slide01, slide02, slide03, slide04, slide05, slide06,
  slide07, slide08, slide09, slide10, slide11, slide12,
];

interface HeroSlideshowProps {
  interval?: number;
  className?: string;
}

export const HeroSlideshow = ({ interval = 2000, className }: HeroSlideshowProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % heroSlides.length);
        setIsTransitioning(false);
      }, 500); // Half of the transition duration
    }, interval);

    return () => clearInterval(timer);
  }, [interval]);

  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)}>
      {heroSlides.map((slide, index) => (
        <img
          key={index}
          src={slide}
          alt={`Hero slide ${index + 1}`}
          className={cn(
            "absolute inset-0 w-full h-full object-cover object-center scale-105 transition-opacity duration-1000",
            index === currentIndex ? "opacity-100" : "opacity-0"
          )}
          loading={index < 3 ? "eager" : "lazy"}
        />
      ))}
      
      {/* Slide indicator dots */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
        {heroSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={cn(
              "w-1.5 h-1.5 rounded-full transition-all duration-300",
              index === currentIndex 
                ? "bg-primary w-4" 
                : "bg-foreground/30 hover:bg-foreground/50"
            )}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};
