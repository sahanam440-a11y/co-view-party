 import { useState, useRef, useEffect, useCallback } from 'react';
 import { Moon, Play, Pause, SkipForward, Volume2, VolumeX, ChevronDown, ChevronUp } from 'lucide-react';
 import { Button } from '@/components/ui/button';
 import { Slider } from '@/components/ui/slider';
 import {
   Collapsible,
   CollapsibleContent,
   CollapsibleTrigger,
 } from '@/components/ui/collapsible';
 import { supabase } from '@/integrations/supabase/client';
 
 // Sleep-focused ambient music playlists
 const SLEEP_PLAYLISTS = {
   'deep-sleep': {
     name: 'Deep Sleep',
     icon: '😴',
     videos: [
       { id: 'jfKfPfyJRdk', title: 'Lofi Sleep Music' },
       { id: '1ZYbU82GVz4', title: 'Sleep Piano & Rain' },
       { id: 'sDLBIEAUNrk', title: 'Deep Sleep Piano' },
       { id: 'hlWiI4xVXKY', title: '8 Hours Sleep Music' },
       { id: 'aXItOY0sLRY', title: 'Soft Piano for Sleep' },
     ],
   },
   'rain-sleep': {
     name: 'Rain & Sleep',
     icon: '🌧️',
     videos: [
       { id: 'q76bMs-NwRk', title: 'Rain on Window' },
       { id: 'mPZkdNFkNps', title: 'Thunderstorm Sleep' },
       { id: 'yIQd2Ya0Ziw', title: 'Gentle Rain' },
       { id: 'nMfPqeZjc2c', title: 'Cozy Rain Ambience' },
     ],
   },
   'nature-sleep': {
     name: 'Nature Sounds',
     icon: '🌿',
     videos: [
       { id: 'lE6RYpe9IT0', title: 'Piano with Rain' },
       { id: 'DWcJFNfaw9c', title: 'Forest Ambience' },
       { id: 'HSOtku1j600', title: 'Ocean Waves' },
       { id: '77ZozI0rw7w', title: 'Peaceful Nature' },
     ],
   },
   'meditation': {
     name: 'Meditation',
     icon: '🧘',
     videos: [
       { id: 'FjHGZj2IjBk', title: 'Zen Garden Music' },
       { id: 'lFcSrYw-ARY', title: 'Calm Mind Piano' },
       { id: '0d7bj7cjdVw', title: 'Peaceful Meditation' },
     ],
   },
   'ghibli': {
     name: 'Ghibli Sleep',
     icon: '✨',
     videos: [
       { id: '3jWRrafhO7M', title: 'Studio Ghibli Collection' },
       { id: 'bSxbSskVeP4', title: 'Spirited Away Piano' },
       { id: 'PnEZBmwxsEk', title: 'Howls Moving Castle' },
       { id: 'FPwxST2Vr_o', title: 'My Neighbor Totoro' },
     ],
   },
   'white-noise': {
     name: 'White Noise',
     icon: '🔊',
     videos: [
       { id: 'nMfPqeZjc2c', title: 'Static White Noise' },
       { id: 'wzjWIxXBs_s', title: 'Fan Sound 10 Hours' },
       { id: 'sL8KcMvzXdE', title: 'Brown Noise Sleep' },
     ],
   },
 };
 
 type PlaylistKey = keyof typeof SLEEP_PLAYLISTS;
 
 interface SleepMusicPlayerProps {
   roomId: string;
   isHost: boolean;
   syncedPlaylist?: PlaylistKey;
   syncedTrackIndex?: number;
   syncedIsPlaying?: boolean;
   onSyncChange?: (playlist: PlaylistKey, trackIndex: number, isPlaying: boolean) => void;
 }
 
 export const SleepMusicPlayer = ({ 
   roomId, 
   isHost,
   syncedPlaylist,
   syncedTrackIndex,
   syncedIsPlaying,
   onSyncChange,
 }: SleepMusicPlayerProps) => {
   const [isPlaying, setIsPlaying] = useState(false);
   const [isMuted, setIsMuted] = useState(false);
   const [volume, setVolume] = useState(30);
   const [currentPlaylist, setCurrentPlaylist] = useState<PlaylistKey>('deep-sleep');
   const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
   const [isExpanded, setIsExpanded] = useState(true);
   const [playerReady, setPlayerReady] = useState(false);
   
   // eslint-disable-next-line @typescript-eslint/no-explicit-any
   const playerRef = useRef<any>(null);
   const playerContainerId = useRef(`sleep-player-${Date.now()}`);
 
   // Sync from room state
   useEffect(() => {
     if (syncedPlaylist && syncedPlaylist !== currentPlaylist) {
       setCurrentPlaylist(syncedPlaylist);
     }
     if (typeof syncedTrackIndex === 'number' && syncedTrackIndex !== currentVideoIndex) {
       setCurrentVideoIndex(syncedTrackIndex);
     }
     if (typeof syncedIsPlaying === 'boolean' && syncedIsPlaying !== isPlaying) {
       setIsPlaying(syncedIsPlaying);
     }
   }, [syncedPlaylist, syncedTrackIndex, syncedIsPlaying]);
 
   const playlist = SLEEP_PLAYLISTS[currentPlaylist];
   const currentVideo = playlist.videos[currentVideoIndex];
 
   // Load YouTube IFrame API
   useEffect(() => {
     if (window.YT && window.YT.Player) return;
 
     const existingScript = document.getElementById('youtube-iframe-api');
     if (!existingScript) {
       const tag = document.createElement('script');
       tag.id = 'youtube-iframe-api';
       tag.src = 'https://www.youtube.com/iframe_api';
       document.head.appendChild(tag);
     }
   }, []);
 
   const handleNext = useCallback(() => {
     const nextIndex = (currentVideoIndex + 1) % playlist.videos.length;
     setCurrentVideoIndex(nextIndex);
     onSyncChange?.(currentPlaylist, nextIndex, isPlaying);
   }, [currentVideoIndex, playlist.videos.length, currentPlaylist, isPlaying, onSyncChange]);
 
   // Initialize player once
   useEffect(() => {
     const initPlayer = () => {
       if (!window.YT?.Player) return;
       
       if (playerRef.current) {
         try {
           playerRef.current.destroy();
         } catch {
           // Player may already be destroyed
         }
         playerRef.current = null;
       }
 
       setPlayerReady(false);
 
       playerRef.current = new window.YT.Player(playerContainerId.current, {
         height: '1',
         width: '1',
         videoId: currentVideo.id,
         playerVars: {
           autoplay: 1,
           controls: 0,
           disablekb: 1,
           fs: 0,
           modestbranding: 1,
           rel: 0,
           playsinline: 1,
         },
         events: {
           onReady: (event: YTPlayerEvent) => {
             setPlayerReady(true);
             event.target.setVolume(volume);
             if (isMuted) event.target.mute();
             if (isPlaying) {
               event.target.playVideo();
             }
           },
           onStateChange: (event: YTPlayerEvent) => {
             if (event.data === 0) {
               handleNext();
             }
           },
           onError: () => {
             handleNext();
           },
         },
       });
     };
 
     if (window.YT?.Player) {
       setTimeout(initPlayer, 100);
     } else {
       const originalCallback = window.onYouTubeIframeAPIReady;
       window.onYouTubeIframeAPIReady = () => {
         originalCallback?.();
         initPlayer();
       };
     }
 
     return () => {
       if (playerRef.current) {
         try {
           playerRef.current.destroy();
         } catch {
           // Ignore cleanup errors
         }
         playerRef.current = null;
       }
     };
   // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [currentVideo.id]);
 
   // Handle play/pause
   useEffect(() => {
     if (!playerRef.current || !playerReady) return;
 
     try {
       if (isPlaying) {
         playerRef.current.playVideo?.();
       } else {
         playerRef.current.pauseVideo?.();
       }
     } catch {
       // Player not ready
     }
   }, [isPlaying, playerReady]);
 
   // Handle volume changes
   useEffect(() => {
     if (!playerRef.current || !playerReady) return;
     try {
       playerRef.current.setVolume?.(volume);
     } catch {
       // Player not ready
     }
   }, [volume, playerReady]);
 
   // Handle mute
   useEffect(() => {
     if (!playerRef.current || !playerReady) return;
     try {
       if (isMuted) {
         playerRef.current.mute?.();
       } else {
         playerRef.current.unMute?.();
       }
     } catch {
       // Player not ready
     }
   }, [isMuted, playerReady]);
 
   const handlePlayPause = () => {
     const newState = !isPlaying;
     setIsPlaying(newState);
     onSyncChange?.(currentPlaylist, currentVideoIndex, newState);
   };
 
   const handlePlaylistChange = (key: PlaylistKey) => {
     setCurrentPlaylist(key);
     setCurrentVideoIndex(0);
     setIsPlaying(true);
     onSyncChange?.(key, 0, true);
   };
 
   const handleTrackSelect = (idx: number) => {
     setCurrentVideoIndex(idx);
     setIsPlaying(true);
     onSyncChange?.(currentPlaylist, idx, true);
   };
 
   return (
     <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
       <div className="bg-card/60 backdrop-blur-md border border-border/50 rounded-xl overflow-hidden">
         {/* YouTube player container - off-screen */}
         <div 
           style={{ 
             position: 'absolute', 
             left: '-9999px', 
             width: '1px', 
             height: '1px',
             overflow: 'hidden' 
           }}
         >
           <div id={playerContainerId.current} />
         </div>
 
         {/* Main Player Bar */}
         <div className="p-4 flex items-center gap-3">
           <div className="flex items-center gap-3 flex-1 min-w-0">
             <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center text-2xl">
               {playlist.icon}
             </div>
             <div className="flex-1 min-w-0">
               <p className="text-base font-medium truncate">{playlist.name}</p>
               <p className="text-sm text-muted-foreground truncate">
                 {currentVideo.title}
                 {isPlaying && playerReady && (
                   <span className="ml-2 text-secondary animate-pulse">♪ Playing</span>
                 )}
               </p>
             </div>
           </div>
 
           <div className="flex items-center gap-2">
             <Button
               variant="ghost"
               size="icon"
               className="h-10 w-10"
               onClick={handlePlayPause}
             >
               {isPlaying ? (
                 <Pause className="h-5 w-5" />
               ) : (
                 <Play className="h-5 w-5" />
               )}
             </Button>
             
             <Button
               variant="ghost"
               size="icon"
               className="h-10 w-10"
               onClick={handleNext}
             >
               <SkipForward className="h-5 w-5" />
             </Button>
 
             <Button
               variant="ghost"
               size="icon"
               className="h-10 w-10"
               onClick={() => setIsMuted(!isMuted)}
             >
               {isMuted ? (
                 <VolumeX className="h-5 w-5" />
               ) : (
                 <Volume2 className="h-5 w-5" />
               )}
             </Button>
 
             <CollapsibleTrigger asChild>
               <Button variant="ghost" size="icon" className="h-10 w-10">
                 {isExpanded ? (
                   <ChevronUp className="h-5 w-5" />
                 ) : (
                   <ChevronDown className="h-5 w-5" />
                 )}
               </Button>
             </CollapsibleTrigger>
           </div>
         </div>
 
         {/* Expanded Content */}
         <CollapsibleContent>
           <div className="px-4 pb-4 space-y-4 border-t border-border/30 pt-4">
             {/* Volume Slider */}
             <div className="flex items-center gap-3">
               <Volume2 className="h-4 w-4 text-muted-foreground" />
               <Slider
                 value={[volume]}
                 onValueChange={([v]) => setVolume(v)}
                 max={100}
                 step={1}
                 className="flex-1"
               />
               <span className="text-xs text-muted-foreground w-10">{volume}%</span>
             </div>
 
             {/* Playlist Selection */}
             <div className="space-y-2">
               <p className="text-sm text-muted-foreground font-medium">Sleep Sounds</p>
               <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                 {(Object.keys(SLEEP_PLAYLISTS) as PlaylistKey[]).map((key) => (
                   <button
                     key={key}
                     onClick={() => handlePlaylistChange(key)}
                     className={`flex items-center gap-2 p-3 rounded-lg text-left text-sm transition-colors ${
                       currentPlaylist === key
                         ? 'bg-secondary/20 text-secondary border border-secondary/30'
                         : 'bg-muted/30 hover:bg-muted/50'
                     }`}
                   >
                     <span className="text-lg">{SLEEP_PLAYLISTS[key].icon}</span>
                     <span className="truncate">{SLEEP_PLAYLISTS[key].name}</span>
                   </button>
                 ))}
               </div>
             </div>
 
             {/* Track List */}
             <div className="space-y-2">
               <p className="text-sm text-muted-foreground font-medium">Tracks</p>
               <div className="space-y-1 max-h-48 overflow-y-auto">
                 {playlist.videos.map((video, idx) => (
                   <button
                     key={video.id}
                     onClick={() => handleTrackSelect(idx)}
                     className={`w-full flex items-center gap-3 p-3 rounded-lg text-left text-sm transition-colors ${
                       currentVideoIndex === idx
                         ? 'bg-secondary/20 text-secondary'
                         : 'hover:bg-muted/30'
                     }`}
                   >
                     {currentVideoIndex === idx && isPlaying ? (
                       <Moon className="h-4 w-4 animate-pulse" />
                     ) : (
                       <Play className="h-4 w-4" />
                     )}
                     <span className="truncate">{video.title}</span>
                   </button>
                 ))}
               </div>
             </div>
           </div>
         </CollapsibleContent>
       </div>
     </Collapsible>
   );
 };