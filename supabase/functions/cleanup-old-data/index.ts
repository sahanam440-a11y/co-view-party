 import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
 
 const corsHeaders = {
   'Access-Control-Allow-Origin': '*',
   'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
 };
 
 Deno.serve(async (req) => {
   if (req.method === 'OPTIONS') {
     return new Response(null, { headers: corsHeaders });
   }
 
   try {
     const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
     const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
     
     const supabase = createClient(supabaseUrl, supabaseServiceKey);
     
     // Calculate 24 hours ago
     const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
     
     console.log(`Cleaning up data older than: ${twentyFourHoursAgo}`);
     
    // Get rooms older than 24 hours — permanent rooms are never deleted
    const PERMANENT_ROOM_CODES = ['PRANABHAY', 'JAABEBULU'];
    const { data: oldRooms, error: roomsFetchError } = await supabase
      .from('rooms')
      .select('id, code')
      .lt('created_at', twentyFourHoursAgo)
      .not('code', 'in', `(${PERMANENT_ROOM_CODES.map(c => `"${c}"`).join(',')})`);
     
     if (roomsFetchError) {
       throw new Error(`Failed to fetch old rooms: ${roomsFetchError.message}`);
     }
     
     const oldRoomIds = oldRooms?.map(r => r.id) || [];
     console.log(`Found ${oldRoomIds.length} rooms older than 24 hours`);
     
     let deletedCounts = {
       rooms: 0,
       participants: 0,
       messages: 0,
       playlist_items: 0,
       game_sessions: 0,
       game_players: 0,
       game_moves: 0,
       pomodoro_sessions: 0,
     };
     
     if (oldRoomIds.length > 0) {
       // Delete related data first (child tables)
       
       // Delete chat messages for old rooms
       const { count: messagesCount } = await supabase
         .from('chat_messages')
         .delete({ count: 'exact' })
         .in('room_id', oldRoomIds);
       deletedCounts.messages = messagesCount || 0;
       
       // Delete room participants for old rooms
       const { count: participantsCount } = await supabase
         .from('room_participants')
         .delete({ count: 'exact' })
         .in('room_id', oldRoomIds);
       deletedCounts.participants = participantsCount || 0;
       
       // Delete playlist items for old rooms
       const { count: playlistCount } = await supabase
         .from('playlist_items')
         .delete({ count: 'exact' })
         .in('room_id', oldRoomIds);
       deletedCounts.playlist_items = playlistCount || 0;
       
       // Delete pomodoro sessions for old rooms
       const { count: pomodoroCount } = await supabase
         .from('pomodoro_sessions')
         .delete({ count: 'exact' })
         .in('room_id', oldRoomIds);
       deletedCounts.pomodoro_sessions = pomodoroCount || 0;
       
       // Get game sessions for old rooms to delete game players and moves
       const { data: oldGameSessions } = await supabase
         .from('game_sessions')
         .select('id')
         .in('room_id', oldRoomIds);
       
       const oldGameIds = oldGameSessions?.map(g => g.id) || [];
       
       if (oldGameIds.length > 0) {
         // Delete game moves
         const { count: movesCount } = await supabase
           .from('game_moves')
           .delete({ count: 'exact' })
           .in('game_id', oldGameIds);
         deletedCounts.game_moves = movesCount || 0;
         
         // Delete game players
         const { count: playersCount } = await supabase
           .from('game_players')
           .delete({ count: 'exact' })
           .in('game_id', oldGameIds);
         deletedCounts.game_players = playersCount || 0;
       }
       
       // Delete game sessions for old rooms
       const { count: gamesCount } = await supabase
         .from('game_sessions')
         .delete({ count: 'exact' })
         .in('room_id', oldRoomIds);
       deletedCounts.game_sessions = gamesCount || 0;
       
       // Finally, delete the old rooms
       const { count: roomsCount } = await supabase
         .from('rooms')
         .delete({ count: 'exact' })
         .in('id', oldRoomIds);
       deletedCounts.rooms = roomsCount || 0;
     }
     
     // Also delete any orphaned messages older than 24 hours (edge case)
     const { count: orphanedMessages } = await supabase
       .from('chat_messages')
       .delete({ count: 'exact' })
       .lt('created_at', twentyFourHoursAgo);
     
     if (orphanedMessages && orphanedMessages > 0) {
       deletedCounts.messages += orphanedMessages;
     }
     
     console.log('Cleanup completed:', deletedCounts);
     
     return new Response(
       JSON.stringify({
         success: true,
         message: 'Cleanup completed',
         deleted: deletedCounts,
         cutoffTime: twentyFourHoursAgo,
       }),
       { 
         headers: { ...corsHeaders, 'Content-Type': 'application/json' },
         status: 200 
       }
     );
     
   } catch (error) {
     console.error('Cleanup error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
     return new Response(
       JSON.stringify({ 
         success: false, 
        error: errorMessage 
       }),
       { 
         headers: { ...corsHeaders, 'Content-Type': 'application/json' },
         status: 500 
       }
     );
   }
 });