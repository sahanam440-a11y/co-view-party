import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseAnon } from "../supabase";

export default defineTool({
  name: "list_playlist",
  title: "List room playlist",
  description: "List the queued videos in a Many Us Play room's shared playlist, in play order.",
  inputSchema: {
    code: z.string().trim().min(1).describe("The room code."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ code }) => {
    const supabase = supabaseAnon();
    const { data: room, error: roomError } = await supabase
      .from("rooms")
      .select("id, name")
      .eq("code", code.toLowerCase())
      .maybeSingle();

    if (roomError) throw new ToolError(roomError.message);
    if (!room) throw new ToolError(`No room found with code "${code}".`);

    const { data, error } = await supabase
      .from("playlist_items")
      .select("id, video_title, video_url, video_thumbnail, added_by, position")
      .eq("room_id", room.id)
      .order("position", { ascending: true });

    if (error) throw new ToolError(error.message);

    const items = (data ?? []).map((item) => ({
      id: item.id,
      title: item.video_title,
      url: item.video_url,
      thumbnail: item.video_thumbnail,
      addedBy: item.added_by,
      position: item.position,
    }));

    return {
      content: [{ type: "text", text: JSON.stringify({ room: room.name, items }, null, 2) }],
      structuredContent: { room: room.name, items },
    };
  },
});
