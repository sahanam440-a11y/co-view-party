import { useState } from 'react';
import { Camera, X, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import gallery01 from '@/assets/proposal-gallery-01.png.asset.json';

interface GalleryPhoto {
  src: string;
  alt: string;
  caption: string;
}

const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    src: gallery01.url,
    alt: 'Three silhouettes under a full moon on a moonlit lake',
    caption: 'Under the same moon, waiting for one more "yes" 🌙',
  },
];

interface ProposalGalleryProps {
  roomName: string;
}

export const ProposalGallery = ({ roomName }: ProposalGalleryProps) => {
  const [selected, setSelected] = useState<GalleryPhoto | null>(null);

  return (
    <div className="relative glass-premium ring-luxe border border-border/60 rounded-2xl overflow-hidden">
      <div className="pointer-events-none absolute inset-0 opacity-50 bg-gradient-cinematic" />
      <div className="pointer-events-none absolute -top-20 -right-16 h-48 w-48 rounded-full bg-[hsl(var(--aura-primary)/0.18)] blur-3xl" />

      <div className="relative p-3 border-b border-border/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Camera className="h-5 w-5 text-[hsl(var(--aura-primary))]" />
          <h3 className="font-semibold tracking-wide text-luxe">Our Gallery</h3>
          <span className="text-xs text-muted-foreground px-1.5 py-0.5 rounded-full border border-border/60 bg-muted/30">
            {GALLERY_PHOTOS.length}
          </span>
        </div>
        <Sparkles className="h-4 w-4 text-[hsl(var(--aura-secondary))]" />
      </div>

      <div className="relative p-3">
        <p className="text-xs text-muted-foreground mb-3 px-1">
          Moments from us, kept safe in {roomName}.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {GALLERY_PHOTOS.map((photo) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => setSelected(photo)}
              className="group relative aspect-square overflow-hidden rounded-xl border border-border/50 ring-1 ring-transparent hover:ring-[hsl(var(--aura-primary)/0.5)] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-70" />
              <span className="absolute bottom-1.5 left-2 right-2 text-[10px] md:text-xs text-foreground/90 truncate text-left">
                {photo.caption}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DialogContent className="max-w-2xl p-2 bg-card/95 border-border/60">
          <DialogHeader className="sr-only">
            <DialogTitle>{selected?.alt ?? 'Gallery photo'}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="relative">
              <img
                src={selected.src}
                alt={selected.alt}
                className="w-full rounded-xl object-contain max-h-[70vh]"
              />
              <p className="text-center text-sm text-muted-foreground py-2">{selected.caption}</p>
              <button
                type="button"
                aria-label="Close photo"
                onClick={() => setSelected(null)}
                className="absolute top-2 right-2 rounded-full bg-background/70 p-1.5 hover:bg-background transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
