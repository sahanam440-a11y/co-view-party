import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const body = await req.json();
    const { action } = body;

    // ── get_or_create: fetch existing room by code, or create it ──
    if (action === "get_or_create") {
      const { code, name, host_id, room_type, max_participants } = body;
      if (!code) return json({ error: "Missing code" }, 400);

      // Try fetch first
      const { data: existing } = await supabase
        .from("rooms")
        .select("*")
        .eq("code", code)
        .maybeSingle();

      if (existing) return json({ data: existing });

      // Create
      if (!name || !host_id) return json({ error: "Missing name or host_id for creation" }, 400);

      const { data: created, error: createErr } = await supabase
        .from("rooms")
        .insert({
          code,
          name,
          host_id,
          playback_state: "paused",
          playback_position: 0,
          room_type: room_type || "standard",
          max_participants: max_participants || null,
        })
        .select()
        .single();

      if (createErr) {
        // Race condition — another request created it
        const { data: retry } = await supabase
          .from("rooms")
          .select("*")
          .eq("code", code)
          .maybeSingle();
        if (retry) return json({ data: retry });
        return json({ error: createErr.message }, 400);
      }

      return json({ data: created });
    }

    // ── join_participant: upsert a participant record ──
    if (action === "join_participant") {
      const { room_id, session_id, user_name, user_color, is_host } = body;
      if (!room_id || !session_id || !user_name) return json({ error: "Missing fields" }, 400);

      // Check if already exists
      const { data: existing } = await supabase
        .from("room_participants")
        .select("id")
        .eq("room_id", room_id)
        .eq("session_id", session_id)
        .maybeSingle();

      if (existing) {
        await supabase
          .from("room_participants")
          .update({ last_seen_at: new Date().toISOString(), user_name })
          .eq("id", existing.id);
      } else {
        await supabase.from("room_participants").insert({
          room_id,
          session_id,
          user_name,
          user_color: user_color || "#6366f1",
          is_host: is_host || false,
          last_seen_at: new Date().toISOString(),
        });
      }

      // Return all participants
      const { data: participants } = await supabase
        .from("room_participants")
        .select("*")
        .eq("room_id", room_id)
        .order("joined_at", { ascending: true });

      return json({ data: participants || [] });
    }

    // ── heartbeat: update last_seen_at ──
    if (action === "heartbeat") {
      const { room_id, session_id } = body;
      if (!room_id || !session_id) return json({ error: "Missing fields" }, 400);

      await supabase
        .from("room_participants")
        .update({ last_seen_at: new Date().toISOString() })
        .eq("room_id", room_id)
        .eq("session_id", session_id);

      // Cleanup stale
      try {
        await supabase.rpc("cleanup_stale_participants", { p_room_id: room_id });
      } catch {}

      // Return fresh participants
      const { data: participants } = await supabase
        .from("room_participants")
        .select("*")
        .eq("room_id", room_id)
        .order("joined_at", { ascending: true });

      return json({ data: participants || [] });
    }

    // ── fetch_data: get messages, playlist, participants for a room ──
    if (action === "fetch_data") {
      const { room_id } = body;
      if (!room_id) return json({ error: "Missing room_id" }, 400);

      const [messagesRes, playlistRes, participantsRes] = await Promise.all([
        supabase.from("chat_messages").select("*").eq("room_id", room_id).order("created_at", { ascending: true }).limit(100),
        supabase.from("playlist_items").select("*").eq("room_id", room_id).order("position", { ascending: true }),
        supabase.from("room_participants").select("*").eq("room_id", room_id).order("joined_at", { ascending: true }),
      ]);

      return json({
        messages: messagesRes.data || [],
        playlist: playlistRes.data || [],
        participants: participantsRes.data || [],
      });
    }

    // ── send_message ──
    if (action === "send_message") {
      const { room_id, user_name, user_color, message, is_reaction, session_id } = body;
      if (!room_id || !user_name || !message) return json({ error: "Missing fields" }, 400);

      const { data, error } = await supabase.from("chat_messages").insert({
        room_id,
        user_name,
        user_color: user_color || "#6366f1",
        message,
        is_reaction: is_reaction || false,
        session_id: session_id || null,
      }).select().single();

      if (error) return json({ error: error.message }, 400);
      return json({ data });
    }

    // ── update_playback ──
    if (action === "update_playback") {
      const { room_id, playback_state, playback_position, current_video_url, current_video_title } = body;
      if (!room_id) return json({ error: "Missing room_id" }, 400);

      const updates: Record<string, unknown> = {
        playback_state,
        playback_position,
        last_sync_at: new Date().toISOString(),
      };
      if (current_video_url !== undefined) updates.current_video_url = current_video_url;
      if (current_video_title !== undefined) updates.current_video_title = current_video_title;

      await supabase.from("rooms").update(updates).eq("id", room_id);
      return json({ ok: true });
    }

    // ── add_playlist ──
    if (action === "add_playlist") {
      const { room_id, video_url, video_title, video_thumbnail, added_by, position } = body;
      if (!room_id || !video_url || !video_title || !added_by) return json({ error: "Missing fields" }, 400);

      await supabase.from("playlist_items").insert({
        room_id,
        video_url,
        video_title,
        video_thumbnail: video_thumbnail || null,
        added_by,
        position: position ?? 0,
      });

      const { data } = await supabase.from("playlist_items").select("*").eq("room_id", room_id).order("position", { ascending: true });
      return json({ data: data || [] });
    }

    // ── remove_playlist ──
    if (action === "remove_playlist") {
      const { item_id, room_id } = body;
      if (!item_id) return json({ error: "Missing item_id" }, 400);

      await supabase.from("playlist_items").delete().eq("id", item_id);

      if (room_id) {
        const { data } = await supabase.from("playlist_items").select("*").eq("room_id", room_id).order("position", { ascending: true });
        return json({ data: data || [] });
      }
      return json({ ok: true });
    }

    // ── delete_message ──
    if (action === "delete_message") {
      const { message_id, session_id } = body;
      if (!message_id || !session_id) return json({ error: "Missing fields" }, 400);

      await supabase.from("chat_messages").delete().eq("id", message_id).eq("session_id", session_id);
      return json({ ok: true });
    }

    // ── leave: remove participant ──
    if (action === "leave") {
      const { room_id, session_id } = body;
      if (!room_id || !session_id) return json({ error: "Missing fields" }, 400);

      await supabase.from("room_participants").delete().eq("room_id", room_id).eq("session_id", session_id);
      return json({ ok: true });
    }

    // Legacy actions
    if (action === "create") {
      const { code, name, host_id, playback_state, playback_position } = body;
      if (!code || !name || !host_id) return json({ error: "Missing required fields" }, 400);

      const { data, error } = await supabase.from("rooms").insert({
        code, name, host_id,
        playback_state: playback_state || "paused",
        playback_position: playback_position ?? 0,
      }).select().single();

      if (error) return json({ error: error.message }, 400);
      return json({ data });
    }

    if (action === "join") {
      const { code } = body;
      if (!code) return json({ error: "Missing code" }, 400);

      const { data } = await supabase.from("rooms").select("*").eq("code", code).maybeSingle();
      if (!data) return json({ error: "Room not found", not_found: true }, 404);
      return json({ data });
    }

    return json({ error: "Invalid action" }, 400);
  } catch (err) {
    console.error("Unexpected error:", err);
    return json({ error: err.message || "Internal server error" }, 500);
  }
});
