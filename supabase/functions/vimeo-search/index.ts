import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

interface VimeoSearchResult {
  id: string;
  title: string;
  thumbnail: string;
  channelTitle: string;
  duration: number;
  publishedAt: string;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { query, maxResults = 10 } = await req.json();

    if (!query || typeof query !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Query parameter is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const accessToken = Deno.env.get('VIMEO_ACCESS_TOKEN');
    if (!accessToken) {
      return new Response(
        JSON.stringify({ error: 'Vimeo access token not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const searchParams = new URLSearchParams({
      query: query,
      per_page: String(Math.min(maxResults, 25)),
      sort: 'relevant',
      direction: 'desc',
      filter: 'content_rating',
      filter_content_rating: 'safe,unrated',
      fields: 'uri,name,description,duration,pictures,user,created_time',
    });

    const response = await fetch(
      `https://api.vimeo.com/videos?${searchParams.toString()}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Accept': 'application/vnd.vimeo.*+json;version=3.4',
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error('Vimeo API error:', error);
      return new Response(
        JSON.stringify({ error: 'Failed to search Vimeo', details: error }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();

    const results: VimeoSearchResult[] = (data.data || []).map((item: any) => {
      // Extract video ID from URI like "/videos/123456"
      const videoId = item.uri?.split('/').pop() || '';
      
      // Get the best available thumbnail
      const pictures = item.pictures?.sizes || [];
      const thumbnail = pictures.find((p: any) => p.width >= 640)?.link 
        || pictures.find((p: any) => p.width >= 295)?.link 
        || pictures[0]?.link 
        || '';

      return {
        id: videoId,
        title: item.name || 'Untitled',
        thumbnail,
        channelTitle: item.user?.name || 'Unknown',
        duration: item.duration || 0,
        publishedAt: item.created_time || '',
      };
    });

    return new Response(
      JSON.stringify({ results, totalResults: data.total || results.length }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in vimeo-search function:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
