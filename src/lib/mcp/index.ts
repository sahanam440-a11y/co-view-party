import { defineMcp } from "@lovable.dev/mcp-js";
import getRoom from "./tools/get-room";
import listPlaylist from "./tools/list-playlist";
import addVideoToPlaylist from "./tools/add-video-to-playlist";
import createRoom from "./tools/create-room";

export default defineMcp({
  name: "sync-play",
  title: "Sync Play",
  version: "0.1.0",
  instructions:
    "Tools for Many Us Play, a synced watch-together app. Use `create_room` to start a room, `get_room` to check a room's status and what is playing, `list_playlist` to read its shared queue, and `add_video_to_playlist` to queue a YouTube video. Rooms are anonymous and identified by their room code.",
  tools: [getRoom, listPlaylist, addVideoToPlaylist, createRoom],
});
