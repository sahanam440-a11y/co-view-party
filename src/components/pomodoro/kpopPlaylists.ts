export const getYouTubeThumbnail = (videoId: string) =>
  `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;

// Curated playlists (IDs can still fail to embed depending on YouTube restrictions;
// the player handles errors gracefully).
export const MUSIC_PLAYLISTS = {
  "kpop-piano": {
    name: "K-pop Piano",
    icon: "🎹",
    videos: [
      { id: "4bQBbgMlP4Y", title: "K-pop Piano Collection" },
      { id: "so2bv0XsBSU", title: "BTS Piano Playlist" },
      { id: "8wGr-c8QMzI", title: "BTS Relaxing Piano" },
      { id: "rUxyKA_-grg", title: "BLACKPINK Piano Covers" },
      { id: "DTqbIBIaQ04", title: "IU Piano Collection" },
      { id: "Z3amTVVe0U4", title: "TWICE Piano Covers" },
    ],
  },
  "kdrama-piano": {
    name: "K-Drama Piano",
    icon: "🎬",
    videos: [
      { id: "BcPnGrToNEg", title: "K-Drama OST Piano" },
      { id: "XULUBg_ZcAU", title: "Goblin OST Piano" },
      { id: "PAiGTT3rVHw", title: "Crash Landing Piano" },
      { id: "5_1gN7ObjXQ", title: "Reply Series Piano" },
    ],
  },
  "nature-piano": {
    name: "Nature + Piano",
    icon: "🌿",
    videos: [
      { id: "lE6RYpe9IT0", title: "Piano with Rain Sounds" },
      { id: "DWcJFNfaw9c", title: "Forest Piano Ambience" },
      { id: "4N3N1MlvVc4", title: "Ocean Waves & Piano" },
      { id: "hlWiI4xVXKY", title: "Peaceful Nature Piano" },
    ],
  },
  "classical-piano": {
    name: "Classical Piano",
    icon: "🎼",
    videos: [
      { id: "lLjwkamp3lI", title: "Chopin Collection" },
      { id: "WJ8eBmgJvOo", title: "Beethoven Moonlight" },
      { id: "S-Xm7s9eGxU", title: "Erik Satie Gymnopédies" },
      { id: "Qclzx3HQSME", title: "Debussy Clair de Lune" },
    ],
  },
  "studio-ghibli": {
    name: "Ghibli Piano",
    icon: "✨",
    videos: [
      { id: "3jWRrafhO7M", title: "Studio Ghibli Collection" },
      { id: "FPwxST2Vr_o", title: "Spirited Away Piano" },
      { id: "HpKaE5e0xlc", title: "Howls Moving Castle" },
      { id: "KeioE4mZgF0", title: "My Neighbor Totoro" },
    ],
  },
  "anime-piano": {
    name: "Anime Piano",
    icon: "🌸",
    videos: [
      { id: "hRVaFPaeMvA", title: "Anime Piano Collection" },
      { id: "xRPjKQtR0AI", title: "Your Name OST Piano" },
      { id: "5RxC2LNWbQA", title: "Demon Slayer Piano" },
      { id: "hYBj1gvJi4A", title: "Attack on Titan Piano" },
    ],
  },
  "sleep-ambient": {
    name: "Sleep Ambient",
    icon: "😴",
    videos: [
      { id: "jfKfPfyJRdk", title: "Lofi Sleep Music" },
      { id: "lTRiuFIWV54", title: "Sleep Piano & Rain" },
      { id: "DWcJFNfaw9c", title: "Deep Sleep Piano" },
      { id: "hlWiI4xVXKY", title: "8 Hours Sleep Music" },
    ],
  },
  meditation: {
    name: "Meditation",
    icon: "🧘",
    videos: [
      { id: "lFcSrYw-ARY", title: "Meditation Piano" },
      { id: "FjHGZj2IjBk", title: "Zen Garden Music" },
      { id: "77ZozI0rw7w", title: "Calm Mind Piano" },
      { id: "0d7bj7cjdVw", title: "Peaceful Meditation" },
    ],
  },
  "rain-sounds": {
    name: "Rain + Piano",
    icon: "🌧️",
    videos: [
      { id: "q76bMs-NwRk", title: "Rain on Window Piano" },
      { id: "mPZkdNFkNps", title: "Thunderstorm & Piano" },
      { id: "yIQd2Ya0Ziw", title: "Gentle Rain Piano" },
      { id: "nDq6TstdEi8", title: "Cozy Rain Ambience" },
    ],
  },
} as const;

export type PlaylistKey = keyof typeof MUSIC_PLAYLISTS;
export type PlaylistVideo = (typeof MUSIC_PLAYLISTS)[PlaylistKey]["videos"][number];
