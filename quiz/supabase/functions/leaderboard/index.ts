// Supabase Edge Function: leaderboard
// Returns leaderboard data with global, dialect, and weekly scopes
//
// Deploy with: supabase functions deploy leaderboard

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Optional auth (for is_self marking)
    let currentUserId: string | null = null;
    const authHeader = req.headers.get('Authorization');
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      const { data: { user } } = await supabase.auth.getUser(token);
      currentUserId = user?.id || null;
    }

    const body = await req.json();
    const { scope = 'global', dialect = null, limit = 100 } = body;

    const safeLimit = Math.min(Math.max(1, limit), 500);

    let p_since: string | null = null;
    if (scope === 'weekly') {
      // Get last Monday
      const now = new Date();
      const day = now.getDay();
      const diff = day === 0 ? 6 : day - 1;
      const monday = new Date(now);
      monday.setDate(now.getDate() - diff);
      monday.setHours(0, 0, 0, 0);
      p_since = monday.toISOString();
    }

    const { data, error } = await supabase.rpc('get_leaderboard', {
      p_dialect: scope === 'dialect' ? dialect : null,
      p_since,
      p_limit: safeLimit
    });

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const entries = (data || []).map((row: any) => ({
      rank: Number(row.rank),
      display_name: row.display_name,
      dialect: row.dialect,
      xp: row.xp,
      is_self: row.user_id === currentUserId
    }));

    // Find self rank if not in top results
    let self_rank: number | null = null;
    if (currentUserId) {
      const selfEntry = entries.find((e: any) => e.is_self);
      if (selfEntry) {
        self_rank = selfEntry.rank;
      } else {
        // Query self rank separately
        const { data: allData } = await supabase.rpc('get_leaderboard', {
          p_dialect: scope === 'dialect' ? dialect : null,
          p_since,
          p_limit: 10000
        });
        const selfInAll = (allData || []).find((r: any) => r.user_id === currentUserId);
        self_rank = selfInAll ? Number(selfInAll.rank) : null;
      }
    }

    return new Response(JSON.stringify({ entries, self_rank }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
