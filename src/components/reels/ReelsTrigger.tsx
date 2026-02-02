import { useState } from 'react';
import { Film } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ReelsOverlay } from './ReelsOverlay';
import type { Database } from '@/integrations/supabase/types';

type PlaylistItem = Database['public']['Tables']['playlist_items']['Row'];

interface ReelsTriggerProps {
  items: PlaylistItem[];
  onPlayInMain: (item: PlaylistItem) => void;
}

export const ReelsTrigger = ({ items, onPlayInMain }: ReelsTriggerProps) => {
  const [isOpen, setIsOpen] = useState(false);

  if (items.length === 0) {
    return null;
  }

  const firstVideoId = items[0]?.video_url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|shorts\/|live\/)([a-zA-Z0-9_-]{11})/
  )?.[1];

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="relative overflow-hidden group gap-2"
      >
        {/* Thumbnail preview */}
        {firstVideoId && (
          <div 
            className="absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity bg-cover bg-center"
            style={{ backgroundImage: `url(https://img.youtube.com/vi/${firstVideoId}/mqdefault.jpg)` }}
          />
        )}
        <Film className="h-4 w-4 relative z-10" />
        <span className="relative z-10">Reels ({items.length})</span>
      </Button>

      {isOpen && (
        <ReelsOverlay
          items={items}
          initialIndex={0}
          onClose={() => setIsOpen(false)}
          onPlayInMain={onPlayInMain}
        />
      )}
    </>
  );
};
