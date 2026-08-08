import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseAnon } from "../supabase";

export default defineTool({
  name: "create_room",
  title: "Create room",
  description:
    "Create a new public Many Us Play watch-together room and return its shareable room code and link.",
  inputSchema: {
    code: z
      .string()
      .trim()
      .min(4)
      .max(20)
      .regex(/^[a-zA-Z0-9]+$/, "Room codes may only contain letters and numbers.")
      .describe("Desired room code (4-20 letters/numbers)."),
    name: z.string().trim().min(1).max(60).describe("Display name for the room."),
    hostName: z.string().trim().min(1).max(50).default("MCP").describe("Name of the room creator."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async ({ code, name, hostName }) => {
    const normalized = code.toLowerCase();
    const supabase = supabaseAnon();

    const { data: existing } = await supabase
      .from("rooms")
      .select("id")
      .eq("code", normalized)
      .maybeSingle();
    if (existing) throw new ToolError(`Room code "${normalized}" is already taken.`);

    const { data, error } = await supabase
      .from("rooms")
      .insert({
        code: normalized,
        name,
        host_id: `mcp_${crypto.randomUUID()}`,
        room_type: "standard",
      })
      .select("code, name")
      .maybeSingle();

    if (error) throw new ToolError(error.message);

    const result = {
      code: data?.code ?? normalized,
      name: data?.name ?? name,
      host: hostName ?? "MCP",
      url: `https://manyusplay.in/room/${data?.code ?? normalized}`,
    };

    return {
      content: [{ type: "text", text: `Room "${result.name}" created. Join at ${result.url}` }],
      structuredContent: result,
    };
  },
});
