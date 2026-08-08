import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseAnon } from "../supabase";

const YOUTUBE_URL =
  /^https?:\/\/(www\.|m\.|music\.)?(youtube\.com\/(watch\?v=|shorts\/|live\/)[\w-]+|youtu\.be\/[\w-]+)/i;

export default defineTool({
  name: "add_video_to_playlist",
  title: "Add video to playlist",
  description:
    "Queue a YouTube video at the end of a Many Us Play room's shared playlist. Only YouTube links are supported.",
  inputSchema: {
    code: z.string().trim().min(1).describe("The room code."),
    videoUrl: z.string().trim().url().describe("A YouTube video URL."),
    title: z.string().trim().min(1).max(200).describe("Title to show in the playlist."),
    addedBy: z
      .string()
      .trim()
      .min(1)
      .max(50)
      .default("MCP")
      .describe("Display name credited for adding the video."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async ({ code, videoUrl, title, addedBy }) => {
    if (!YOUTUBE_URL.test(videoUrl)) {
      throw new ToolError("Only YouTube video URLs are supported.");
    }

    const supabase = supabaseAnon();
    const { data: room, error: roomError } = await supabase
      .from("rooms")
      .select("id, name")
      .eq("code", code.toLowerCase())
      .maybeSingle();

    if (roomError) throw new ToolError(roomError.message);
    if (!room) throw new ToolError(`No room found with code "${code}".`);

    const { data: last } = await supabase
      .from("playlist_items")
      .select("position")
      .eq("room_id", room.id)
      .order("position", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data, error } = await supabase
      .from("playlist_items")
      .insert({
        room_id: room.id,
        video_url: videoUrl,
        video_title: title,
        added_by: addedBy ?? "MCP",
        position: (last?.position ?? -1) + 1,
      })
      .select("id, position")
      .maybeSingle();

    if (error) throw new ToolError(error.message);

    const result = { room: room.name, id: data?.id, position: data?.position, title };
    return {
      content: [{ type: "text", text: `Queued "${title}" in ${room.name}.` }],
      structuredContent: result,
    };
  },
});
