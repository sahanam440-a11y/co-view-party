import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseAnon } from "../supabase";

export default defineTool({
  name: "get_room",
  title: "Get room",
  description:
    "Look up a Many Us Play room by its room code and return its name, type, participant count and what is currently playing.",
  inputSchema: {
    code: z.string().trim().min(1).describe("The room code, e.g. 'movienight'."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ code }) => {
    const supabase = supabaseAnon();
    const { data: room, error } = await supabase
      .from("rooms")
      .select("id, code, name, room_type, max_participants, current_video_title, current_video_url, playback_state, created_at")
      .eq("code", code.toLowerCase())
      .maybeSingle();

    if (error) throw new ToolError(error.message);
    if (!room) throw new ToolError(`No room found with code "${code}".`);

    const { count } = await supabase
      .from("room_participants")
      .select("id", { count: "exact", head: true })
      .eq("room_id", room.id);

    const summary = {
      code: room.code,
      name: room.name,
      type: room.room_type,
      participants: count ?? 0,
      maxParticipants: room.max_participants,
      nowPlaying: room.current_video_title ?? null,
      nowPlayingUrl: room.current_video_url ?? null,
      playbackState: room.playback_state,
      createdAt: room.created_at,
    };

    return {
      content: [{ type: "text", text: JSON.stringify(summary, null, 2) }],
      structuredContent: summary,
    };
  },
});
