// Supabase Edge Function: start-session
// Selects questions per §5.1 algorithm and creates a new quiz session
//
// Deploy with: supabase functions deploy start-session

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

    // Get user from JWT
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Get user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('dialect')
      .eq('id', user.id)
      .single();

    const userDialect = profile?.dialect || 'other';

    // Get already-answered question IDs
    const { data: answered } = await supabase
      .from('responses')
      .select('question_id')
      .eq('user_id', user.id);

    const answeredIds = new Set((answered || []).map((r: any) => r.question_id));

    // Fetch active questions
    const { data: allQuestions } = await supabase
      .from('questions')
      .select('*')
      .eq('active', true);

    if (!allQuestions || allQuestions.length === 0) {
      return new Response(JSON.stringify({ error: 'No questions available' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Get response counts per question for user's dialect (for undersampled detection)
    const { data: responseCounts } = await supabase
      .from('responses')
      .select('question_id')
      .eq('dialect', userDialect)
      .eq('input_mode', 'voice');

    const voiceCountByQuestion = new Map<string, number>();
    for (const r of responseCounts || []) {
      voiceCountByQuestion.set(r.question_id, (voiceCountByQuestion.get(r.question_id) || 0) + 1);
    }

    // Categorize questions per §5.1
    const undersampled: any[] = [];
    const fresh: any[] = [];
    const revisit: any[] = [];

    for (const q of allQuestions) {
      const voiceCount = voiceCountByQuestion.get(q.id) || 0;

      if (!answeredIds.has(q.id)) {
        if (voiceCount < 20) {
          undersampled.push(q);
        } else {
          fresh.push(q);
        }
      } else {
        revisit.push(q);
      }
    }

    // Weighted sampling: 50% undersampled, 30% fresh, 20% revisit
    const sessionSize = 10;
    const selected: any[] = [];

    function sampleN(arr: any[], n: number) {
      const shuffled = [...arr].sort(() => Math.random() - 0.5);
      return shuffled.slice(0, n);
    }

    const undersampledCount = Math.min(Math.ceil(sessionSize * 0.5), undersampled.length);
    const freshCount = Math.min(Math.ceil(sessionSize * 0.3), fresh.length);
    const revisitCount = Math.min(sessionSize - undersampledCount - freshCount, revisit.length);

    selected.push(...sampleN(undersampled, undersampledCount));
    selected.push(...sampleN(fresh, freshCount));
    selected.push(...sampleN(revisit, revisitCount));

    // If we don't have enough, fill from any pool
    while (selected.length < sessionSize && selected.length < allQuestions.length) {
      const remaining = allQuestions.filter((q: any) => !selected.find((s: any) => s.id === q.id));
      if (remaining.length === 0) break;
      selected.push(remaining[Math.floor(Math.random() * remaining.length)]);
    }

    // Shuffle final selection
    selected.sort(() => Math.random() - 0.5);

    const sessionId = crypto.randomUUID();

    // Return questions with answers (per spec §5.2: client-side validation, not a secure exam)
    const questions = selected.map((q: any) => ({
      id: q.id,
      category: q.category,
      difficulty: q.difficulty,
      prompt_de: q.prompt_de,
      prompt_ch: q.prompt_ch,
      media_url: q.media_url,
      answer: q.answer,
      answer_alts: q.answer_alts,
      fun_fact: q.fun_fact
    }));

    return new Response(JSON.stringify({ session_id: sessionId, questions }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
