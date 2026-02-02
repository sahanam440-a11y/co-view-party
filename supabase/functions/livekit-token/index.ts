import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import * as jose from "https://deno.land/x/jose@v5.2.2/index.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LIVEKIT_API_KEY = Deno.env.get('LIVEKIT_API_KEY');
    const LIVEKIT_API_SECRET = Deno.env.get('LIVEKIT_API_SECRET');
    const LIVEKIT_URL = Deno.env.get('LIVEKIT_URL');

    if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET || !LIVEKIT_URL) {
      console.error('Missing LiveKit configuration');
      return new Response(
        JSON.stringify({ error: 'LiveKit not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { roomCode, userName, sessionId } = await req.json();

    if (!roomCode || !userName || !sessionId) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: roomCode, userName, sessionId' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create a unique room name based on room code
    const roomName = `room-${roomCode}`;

    // Encode the secret as a key
    const secret = new TextEncoder().encode(LIVEKIT_API_SECRET);

    // Create JWT with LiveKit-compatible claims structure
    const now = Math.floor(Date.now() / 1000);
    
    const token = await new jose.SignJWT({
      video: {
        room: roomName,
        roomJoin: true,
        canPublish: true,
        canSubscribe: true,
        canPublishData: true,
      },
      name: userName,
      metadata: '',
    })
      .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
      .setIssuer(LIVEKIT_API_KEY)
      .setSubject(sessionId)
      .setIssuedAt(now)
      .setNotBefore(now)
      .setExpirationTime(now + 6 * 60 * 60) // 6 hours
      .setJti(crypto.randomUUID())
      .sign(secret);

    console.log('Generated token for room:', roomName, 'identity:', sessionId);

    return new Response(
      JSON.stringify({ token, url: LIVEKIT_URL }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: unknown) {
    console.error('Error generating LiveKit token:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: 'Failed to generate token', details: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
