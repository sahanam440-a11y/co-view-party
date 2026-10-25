import { useState } from 'react';
import { Plus, Trash2, Play, Music, Search, X, Loader2, ExternalLink, Lock } from 'lucide-react';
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
import type { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';
import { extractYouTubeId } from '@/lib/youtubeUrl';
import { isSecretVideo, secretVideoLabel } from '@/lib/proposalConfig';

type PlaylistItem = Database['public']['Tables']['playlist_items']['Row'];

interface VideoSearchResult {
  id: string;
  title: string;
  thumbnail: string;
  channelTitle: string;
  publishedAt: string;
}

interface PlaylistProps {
  items: PlaylistItem[];
  currentVideoUrl: string | null;
  isHost: boolean;
  onAdd: (url: string, title: string, thumbnail?: string) => Promise<void>;
  onRemove: (id: string) => void;
  onPlay: (item: PlaylistItem) => void;
  /** Show the "Mark as secret" option (proposal room) */
  showSecretOption?: boolean;
}

// Detect video platform
const detectPlatform = (url: string): 'youtube' | 'unknown' => {
  if (extractYouTubeId(url)) return 'youtube';
  return 'unknown';
};

// Get thumbnail for YouTube videos (exported for use in other components)
export const getYouTubeThumbnail = (videoId: string | null): string | null => {
  return videoId ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` : null;
};

// Export extractors for use in other components
export { extractYouTubeId, detectPlatform };

export const Playlist = ({ items, currentVideoUrl, onAdd, onRemove, onPlay, showSecretOption = false }: PlaylistProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [playlistFilter, setPlaylistFilter] = useState('');
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<VideoSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [addError, setAddError] = useState<string | null>(null);
  const [addingVideoId, setAddingVideoId] = useState<string | null>(null);
  const [isAddingManual, setIsAddingManual] = useState(false);
  // Proposal room: optionally mark a new video as secret-locked
  const [markSecret, setMarkSecret] = useState(false);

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

    const youtubeId = extractYouTubeId(url);
    if (!youtubeId) {
      setAddError('Enter a valid YouTube video link, including a Shorts or live link.');
      return;
    }

    let videoTitle = title.trim();
    if (!videoTitle) {
      videoTitle = `Video ${items.length + 1}`;
    }
    if (markSecret) {
      videoTitle = `[SECRET] ${videoTitle}`;
    }

    setAddError(null);
    setIsAddingManual(true);
    try {
      await onAdd(url.trim(), videoTitle, `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg`);
      toast.success('Video added to the playlist');
      setUrl('');
      setTitle('');
      setIsOpen(false);
    } catch (err) {
      setAddError(err instanceof Error ? err.message : 'Could not add this video. Please try again.');
    } finally {
      setIsAddingManual(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchError(null);

    try {
      // Search YouTube only (Vimeo API is region-blocked)
      const { data, error } = await supabase.functions.invoke('youtube-search', {
        body: { query: searchQuery, maxResults: 10 },
      });

      if (error) {
        console.error('YouTube search function error:', error);
        let errorMessage = error.message || 'Search failed';
        if ('context' in error && error.context instanceof Response) {
          const body = await error.context.clone().json().catch(() => null) as { error?: string; details?: { error?: { message?: string } } } | null;
          errorMessage = body?.details?.error?.message || body?.error || errorMessage;
        }
        throw new Error(errorMessage);
      }

      if (!data) {
        throw new Error('No response from search');
      }
      if (data.error) {
        throw new Error(data.error);
      }

      const responseData = data as { results?: VideoSearchResult[] };
      const results = responseData.results || [];

      if (results.length === 0) {
        setSearchError('No videos found');
      }

      setSearchResults(results);
    } catch (err) {
      console.error('Search error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to search';
      setSearchError(errorMessage);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddFromSearch = async (result: VideoSearchResult) => {
    const videoUrl = `https://www.youtube.com/watch?v=${result.id}`;
    setSearchError(null);
    setAddingVideoId(result.id);
    const finalTitle = markSecret
      ? `[SECRET] ${result.title.slice(0, 190)}`
      : result.title.slice(0, 200);
    try {
      await onAdd(videoUrl, finalTitle, result.thumbnail);
      toast.success('Video added to the playlist');
      setIsOpen(false);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Could not add this video. Please try again.');
    } finally {
      setAddingVideoId(null);
    }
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
    <div className="relative glass-premium ring-luxe border border-border/60 rounded-2xl h-full flex flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 opacity-50 bg-gradient-cinematic" />
      <div className="pointer-events-none absolute -top-20 -left-20 h-48 w-48 rounded-full bg-[hsl(var(--aura-secondary)/0.18)] blur-3xl" />
      <div className="relative p-3 border-b border-border/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Music className="h-5 w-5 text-[hsl(var(--aura-primary))]" />
          <h3 className="font-semibold tracking-wide text-luxe">Playlist</h3>
          <span className="text-xs text-muted-foreground px-1.5 py-0.5 rounded-full border border-border/60 bg-muted/30">{items.length}</span>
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

            {showSecretOption && (
              <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={markSecret}
                  onChange={(e) => setMarkSecret(e.target.checked)}
                  className="h-4 w-4 rounded border-border accent-[hsl(var(--primary))]"
                />
                <Lock className="h-3.5 w-3.5 text-[hsl(var(--aura-primary))] flex-shrink-0" />
                <span>Mark as secret video — it only plays after the password is entered</span>
              </label>
            )}
            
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
                      placeholder="Search YouTube..."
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
                      <p>Find something to watch together</p>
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
                      <Button
                        variant="ghost"
                        key={result.id}
                        type="button"
                        disabled={addingVideoId !== null}
                        className="h-auto w-full justify-start gap-3 rounded-md border border-border p-2 text-left whitespace-normal hover:bg-muted/50 disabled:opacity-60 transition-colors group"
                        onClick={() => handleAddFromSearch(result)}
                      >
                        <div className="w-32 h-20 flex-shrink-0 overflow-hidden relative">
                          <img
                            src={result.thumbnail}
                            alt={result.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-background/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            {addingVideoId === result.id ? <Loader2 className="h-6 w-6 animate-spin" /> : <Plus className="h-6 w-6" />}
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
                      </Button>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="url" className="mt-4">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Video URL</label>
                    <Input
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="Paste a YouTube video link..."
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      YouTube videos, Shorts, and live streams
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Title (optional)</label>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Video title"
                      maxLength={200}
                    />
                  </div>
                  {addError && (
                    <p role="alert" className="text-sm text-destructive">{addError}</p>
                  )}
                  <Button onClick={handleAddManual} className="w-full" disabled={!url.trim() || isAddingManual}>
                    {isAddingManual ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Adding…</> : 'Add to Playlist'}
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
                const youtubeId = extractYouTubeId(item.video_url);
                const isSecret = isSecretVideo(item.video_title);
                const platform = detectPlatform(item.video_url);
                const isPlaying = currentVideoUrl === item.video_url;
                const thumbnailUrl = item.video_thumbnail || (
                  youtubeId ? `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg` : null
                );

                return (
                  <div
                    key={item.id}
                    className={`group relative flex items-center gap-2 p-2 rounded-xl transition-all duration-300 ${
                      isPlaying
                        ? 'bg-[hsl(var(--aura-primary)/0.14)] ring-1 ring-[hsl(var(--aura-primary)/0.4)] shadow-[0_0_24px_-8px_hsl(var(--aura-primary)/0.5)]'
                        : 'hover:bg-muted/40 hover:ring-1 hover:ring-border/60'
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
                    </div>

                    {/* Title & Info */}
                    <div className="flex-1 min-w-0 overflow-hidden">
                      <div className="flex items-center gap-1">
                        {isSecret && <Lock className="h-3 w-3 text-[hsl(var(--aura-primary))] flex-shrink-0" />}
                        <p className="font-medium text-xs md:text-sm truncate">
                          {isSecret ? secretVideoLabel : item.video_title}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">Added by {item.added_by}</p>
                      {isPlaying && <span className="text-xs text-primary font-medium">Now Playing</span>}
                    </div>

                    {/* Actions - horizontal layout */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={isSecret ? 'Play secret video' : `Play ${item.video_title}`}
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
                        aria-label={isSecret ? 'Remove secret video from playlist' : `Remove ${item.video_title} from playlist`}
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
