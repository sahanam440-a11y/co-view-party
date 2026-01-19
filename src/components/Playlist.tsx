import { useState } from 'react';
import { Plus, Trash2, Play, Music, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { Database } from '@/integrations/supabase/types';

type PlaylistItem = Database['public']['Tables']['playlist_items']['Row'];

interface PlaylistProps {
  items: PlaylistItem[];
  currentVideoUrl: string | null;
  isHost: boolean;
  onAdd: (url: string, title: string, thumbnail?: string) => void;
  onRemove: (id: string) => void;
  onPlay: (item: PlaylistItem) => void;
}

const extractVideoId = (url: string): string | null => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

export const Playlist = ({ items, currentVideoUrl, isHost, onAdd, onRemove, onPlay }: PlaylistProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const handleAdd = async () => {
    if (!url.trim()) return;

    const videoId = extractVideoId(url);
    const videoTitle = title.trim() || `Video ${items.length + 1}`;
    const thumbnail = videoId ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` : undefined;

    onAdd(url, videoTitle, thumbnail);
    setUrl('');
    setTitle('');
    setIsOpen(false);
  };

  const filteredItems = items.filter(item =>
    item.video_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.added_by.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-card border border-border h-full flex flex-col">
      <div className="p-3 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Music className="h-5 w-5" />
          <h3 className="font-semibold">Playlist</h3>
          <span className="text-sm text-muted-foreground">({items.length})</span>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="ghost">
              <Plus className="h-4 w-4 mr-1" />
              Add
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Video</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <label className="text-sm font-medium mb-2 block">YouTube URL</label>
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Title (optional)</label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Video title"
                />
              </div>
              <Button onClick={handleAdd} className="w-full">
                Add to Playlist
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {items.length > 3 && (
        <div className="p-3 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search playlist..."
              className="pl-9 pr-8"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
          </div>
        </div>
      )}

      <ScrollArea className="flex-1">
        <div className="p-2">
          {filteredItems.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Music className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>{items.length === 0 ? 'No videos in playlist' : 'No matching videos'}</p>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredItems.map((item) => {
                const videoId = extractVideoId(item.video_url);
                const isPlaying = currentVideoUrl === item.video_url;

                return (
                  <div
                    key={item.id}
                    className={`flex gap-3 p-2 group hover:bg-muted/50 transition-colors ${
                      isPlaying ? 'bg-primary/10 border-l-2 border-primary' : ''
                    }`}
                  >
                    <div
                      className="w-24 h-14 bg-muted flex-shrink-0 overflow-hidden cursor-pointer relative"
                      onClick={() => isHost && onPlay(item)}
                    >
                      {videoId ? (
                        <img
                          src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
                          alt={item.video_title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Music className="h-6 w-6 text-muted-foreground" />
                        </div>
                      )}
                      {isHost && (
                        <div className="absolute inset-0 bg-background/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Play className="h-6 w-6" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{item.video_title}</p>
                      <p className="text-xs text-muted-foreground">Added by {item.added_by}</p>
                      {isPlaying && (
                        <span className="text-xs text-primary font-medium">Now Playing</span>
                      )}
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => onRemove(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};
