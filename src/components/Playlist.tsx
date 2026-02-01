import { useState } from 'react';
import { Plus, Trash2, Play, Music, Search, X, Loader2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { detectVideoPlatform } from '@/components/VideoPlayer';
import { extractVimeoId } from '@/components/VimeoPlayer';
import type { Database } from '@/integrations/supabase/types';

type PlaylistItem = Database['public']['Tables']['playlist_items']['Row'];

interface VideoSearchResult {
  id: string;
  title: string;
  thumbnail: string;
  channelTitle: string;
  publishedAt: string;
  platform: 'youtube' | 'vimeo';
}

interface PlaylistProps {
  items: PlaylistItem[];
  currentVideoUrl: string | null;
  isHost: boolean;
  onAdd: (url: string, title: string, thumbnail?: string) => void;
  onRemove: (id: string) => void;
  onPlay: (item: PlaylistItem) => void;
}

// Extract YouTube video ID
const extractYouTubeId = (url: string): string | null => {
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

// Get thumbnail for any video URL
const getPlaylistThumbnail = (url: string, savedThumbnail?: string | null): string | null => {
  if (savedThumbnail) return savedThumbnail;
  
  const platform = detectVideoPlatform(url);
  
  if (platform === 'youtube') {
    const videoId = extractYouTubeId(url);
    return videoId ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` : null;
  }
  
  return null;
};

export const Playlist = ({ items, currentVideoUrl, onAdd, onRemove, onPlay }: PlaylistProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [playlistFilter, setPlaylistFilter] = useState('');
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<VideoSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Delete confirmation state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<PlaylistItem | null>(null);

  const handleDeleteClick = (e: React.MouseEvent, item: PlaylistItem) => {
    e.preventDefault();
    e.stopPropagation();
    setItemToDelete(item);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      console.log('Confirmed delete for:', itemToDelete.id);
      onRemove(itemToDelete.id);
    }
    setDeleteConfirmOpen(false);
    setItemToDelete(null);
  };
  const handleAddManual = async () => {
    if (!url.trim()) return;

    const platform = detectVideoPlatform(url);
    const videoId = platform === 'youtube' ? extractYouTubeId(url) : extractVimeoId(url);
    const videoTitle = title.trim() || `Video ${items.length + 1}`;
    const thumbnail = platform === 'youtube' && videoId 
      ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` 
      : undefined;

    onAdd(url, videoTitle, thumbnail);
    setUrl('');
    setTitle('');
    setIsOpen(false);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchError(null);

    try {
      // Search both YouTube and Vimeo in parallel
      const [ytResult, vimeoResult] = await Promise.allSettled([
        supabase.functions.invoke('youtube-search', {
          body: { query: searchQuery, maxResults: 6 },
        }),
        supabase.functions.invoke('vimeo-search', {
          body: { query: searchQuery, maxResults: 6 },
        }),
      ]);

      const results: VideoSearchResult[] = [];

      // Process YouTube results
      if (ytResult.status === 'fulfilled' && ytResult.value.data?.results) {
        results.push(
          ...ytResult.value.data.results.map((r: any) => ({
            ...r,
            platform: 'youtube' as const,
          }))
        );
      }

      // Process Vimeo results
      if (vimeoResult.status === 'fulfilled' && vimeoResult.value.data?.results) {
        results.push(
          ...vimeoResult.value.data.results.map((r: any) => ({
            ...r,
            platform: 'vimeo' as const,
          }))
        );
      }

      if (results.length === 0) {
        setSearchError('No videos found');
      }

      setSearchResults(results);
    } catch (err) {
      console.error('Search error:', err);
      setSearchError(err instanceof Error ? err.message : 'Failed to search');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddFromSearch = (result: VideoSearchResult) => {
    const videoUrl = result.platform === 'youtube' 
      ? `https://www.youtube.com/watch?v=${result.id}`
      : `https://vimeo.com/${result.id}`;
    onAdd(videoUrl, result.title, result.thumbnail);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const filteredItems = items.filter(item =>
    item.video_title.toLowerCase().includes(playlistFilter.toLowerCase()) ||
    item.added_by.toLowerCase().includes(playlistFilter.toLowerCase())
  );

  return (
    <div className="bg-card/40 backdrop-blur-md border border-border/50 h-full flex flex-col">
      <div className="p-3 border-b border-border/50 flex items-center justify-between">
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
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
            <DialogHeader>
              <DialogTitle>Add Video</DialogTitle>
            </DialogHeader>
            
            <Tabs defaultValue="search" className="flex-1 flex flex-col min-h-0">
              <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="search">
                  <Search className="h-4 w-4 mr-2" />
                  Search Videos
                </TabsTrigger>
                <TabsTrigger value="url">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Paste URL
                </TabsTrigger>
              </TabsList>

              <TabsContent value="search" className="flex-1 flex flex-col min-h-0 mt-4">
                <div className="flex gap-2 mb-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Search YouTube & Vimeo..."
                      className="pl-9"
                    />
                  </div>
                  <Button onClick={handleSearch} disabled={isSearching || !searchQuery.trim()}>
                    {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
                  </Button>
                </div>

                {searchError && (
                  <div className="bg-destructive/10 border border-destructive/20 p-3 mb-4 text-sm text-destructive">
                    {searchError}
                  </div>
                )}

                <ScrollArea className="flex-1 min-h-0">
                {searchResults.length === 0 && !isSearching && !searchError && (
                    <div className="text-center py-12 text-muted-foreground">
                      <Search className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>Search for videos to add</p>
                    </div>
                  )}

                  {isSearching && (
                    <div className="text-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                      <p className="text-muted-foreground">Searching...</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-4">
                    {searchResults.map((result) => (
                      <div
                        key={`${result.platform}-${result.id}`}
                        className="flex gap-3 p-2 border border-border hover:bg-muted/50 transition-colors group cursor-pointer"
                        onClick={() => handleAddFromSearch(result)}
                      >
                        <div className="w-32 h-20 flex-shrink-0 overflow-hidden relative">
                          <img
                            src={result.thumbnail}
                            alt={result.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-background/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Plus className="h-6 w-6" />
                          </div>
                          {/* Platform badge */}
                          <div className={`absolute bottom-1 right-1 px-1.5 py-0.5 text-[10px] font-medium rounded ${
                            result.platform === 'youtube' 
                              ? 'bg-red-600 text-white' 
                              : 'bg-blue-500 text-white'
                          }`}>
                            {result.platform === 'youtube' ? 'YT' : 'Vimeo'}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm line-clamp-2" title={result.title}>
                            {result.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 truncate">
                            {result.channelTitle}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="url" className="mt-4">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Video URL (YouTube or Vimeo)</label>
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
                  <Button onClick={handleAddManual} className="w-full" disabled={!url.trim()}>
                    Add to Playlist
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>

      {items.length > 3 && (
        <div className="p-3 border-b border-border/50">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={playlistFilter}
              onChange={(e) => setPlaylistFilter(e.target.value)}
              placeholder="Filter playlist..."
              className="pl-9 pr-8"
            />
            {playlistFilter && (
              <button
                onClick={() => setPlaylistFilter('')}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Playlist items (native scroll on mobile to avoid scrollbar overlay blocking taps) */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-2">
          {filteredItems.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Music className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>{items.length === 0 ? 'No videos in playlist' : 'No matching videos'}</p>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredItems.map((item) => {
                const platform = detectVideoPlatform(item.video_url);
                const videoId = platform === 'youtube' 
                  ? extractYouTubeId(item.video_url) 
                  : extractVimeoId(item.video_url);
                const isPlaying = currentVideoUrl === item.video_url;
                const thumbnailUrl = item.video_thumbnail || (
                  platform === 'youtube' && videoId 
                    ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`
                    : null
                );

                return (
                  <div
                    key={item.id}
                    className={`relative flex items-center gap-2 p-2 transition-colors ${
                      isPlaying ? 'bg-primary/10 border-l-2 border-primary' : 'hover:bg-muted/50'
                    }`}
                  >
                    {/* Thumbnail */}
                    <div className="w-16 h-10 md:w-20 md:h-12 bg-muted flex-shrink-0 overflow-hidden relative">
                      {thumbnailUrl ? (
                        <img
                          src={thumbnailUrl}
                          alt={item.video_title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Music className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                      {/* Platform badge */}
                      <div className={`absolute bottom-0.5 right-0.5 px-1 py-0.5 text-[8px] font-medium rounded ${
                        platform === 'youtube' 
                          ? 'bg-red-600 text-white' 
                          : 'bg-blue-500 text-white'
                      }`}>
                        {platform === 'youtube' ? 'YT' : 'V'}
                      </div>
                    </div>

                    {/* Title & Info */}
                    <div className="flex-1 min-w-0 overflow-hidden">
                      <p className="font-medium text-xs md:text-sm truncate">{item.video_title}</p>
                      <p className="text-xs text-muted-foreground truncate">Added by {item.added_by}</p>
                      {isPlaying && <span className="text-xs text-primary font-medium">Now Playing</span>}
                    </div>

                    {/* Actions - horizontal layout */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Play ${item.video_title}`}
                        className="h-9 w-9 text-primary hover:text-primary hover:bg-primary/10"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log('Play clicked for:', item.video_title);
                          onPlay(item);
                        }}
                      >
                        <Play className="h-4 w-4 fill-current" />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${item.video_title} from playlist`}
                        className="h-9 w-9 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={(e) => handleDeleteClick(e, item)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove from playlist?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove "{itemToDelete?.video_title}" from the playlist? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
