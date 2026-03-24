// Supabase Edge Function: submit-response
// Validates and stores a quiz response, computes XP, checks achievements
//
// Deploy with: supabase functions deploy submit-response

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const XP_TABLE = {
  correct_typed: 10,
  correct_voice: 20,
  correct_both: 25,
  wrong: 5,
  daily_streak_multiplier: 10,
  first_session_daily: 15,
  complete_session: 30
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

    const body = await req.json();
    const {
      session_id, question_id, typed_text, audio_path, input_mode,
      response_ms, audio_duration_ms, audio_sample_rate, audio_clipped, snr_estimate
    } = body;

    // Rate limit: max 200 submissions per day
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { count } = await supabase
      .from('responses')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .gte('created_at', today.toISOString());

    if ((count || 0) >= 200) {
      return new Response(JSON.stringify({ error: 'Daily limit reached' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Get user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (!profile) {
      return new Response(JSON.stringify({ error: 'Profile not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Validate answer server-side
    const { data: question } = await supabase
      .from('questions')
      .select('answer, answer_alts')
      .eq('id', question_id)
      .single();

    let is_correct = false;
    if (typed_text && question) {
      const normalized = typed_text.trim().toLowerCase();
      const allAnswers = [question.answer, ...(question.answer_alts || [])];
      is_correct = allAnswers.some((ans: string) =>
        ans.toLowerCase() === normalized ||
        levenshtein(normalized, ans.toLowerCase()) <= Math.max(2, Math.ceil(ans.length * 0.15))
      );
    }

    // Insert response
    await supabase.from('responses').insert({
      user_id: user.id,
      question_id,
      session_id,
      audio_path,
      typed_text,
      input_mode,
      is_correct,
      response_ms,
      dialect: profile.dialect,
      audio_duration_ms,
      audio_sample_rate,
      audio_clipped,
      snr_estimate
    });

    // Calculate XP
    let xp_earned = 0;
    if (is_correct) {
      if (input_mode === 'voice') xp_earned = XP_TABLE.correct_voice;
      else if (input_mode === 'both') xp_earned = XP_TABLE.correct_both;
      else xp_earned = XP_TABLE.correct_typed;
    } else {
      xp_earned = XP_TABLE.wrong;
    }

    // Update streak
    const now = new Date();
    const zurichTime = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Zurich' }));
    const todayStr = zurichTime.toISOString().split('T')[0];
    let newStreak = profile.streak_days || 0;

    if (profile.streak_last !== todayStr) {
      const lastDate = profile.streak_last ? new Date(profile.streak_last) : null;
      if (lastDate) {
        const daysDiff = Math.floor((zurichTime.getTime() - lastDate.getTime()) / 86400000);
        if (daysDiff <= 2) {
          newStreak += 1;
        } else {
          newStreak = 1;
        }
      } else {
        newStreak = 1;
      }

      // Streak bonus
      xp_earned += XP_TABLE.daily_streak_multiplier * newStreak;
      xp_earned += XP_TABLE.first_session_daily;
    }

    // Update profile
    const newXP = (profile.xp || 0) + xp_earned;
    await supabase.from('profiles').update({
      xp: newXP,
      streak_days: newStreak,
      streak_last: todayStr
    }).eq('id', user.id);

    // Check achievements
    const achievements_unlocked: any[] = [];

    // Voice count achievements
    if (input_mode === 'voice' || input_mode === 'both') {
      const { count: voiceCount } = await supabase
        .from('responses')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .in('input_mode', ['voice', 'both']);

      const voiceAchievements = [
        { count: 1, id: 'first_voice' },
        { count: 100, id: 'voice_100' },
        { count: 1000, id: 'voice_1000' }
      ];

      for (const va of voiceAchievements) {
        if ((voiceCount || 0) >= va.count) {
          const { data: existing } = await supabase
            .from('user_achievements')
            .select('achievement_id')
            .eq('user_id', user.id)
            .eq('achievement_id', va.id)
            .single();

          if (!existing) {
            await supabase.from('user_achievements').insert({
              user_id: user.id,
              achievement_id: va.id
            });
            const { data: achievement } = await supabase
              .from('achievements')
              .select('*')
              .eq('id', va.id)
              .single();
            if (achievement) {
              achievements_unlocked.push(achievement);
              // Add achievement XP
              xp_earned += achievement.xp_reward || 0;
              await supabase.from('profiles').update({
                xp: newXP + (achievement.xp_reward || 0)
              }).eq('id', user.id);
            }
          }
        }
      }
    }

    // Streak achievements
    const streakAchievements = [
      { days: 7, id: 'streak_7' },
      { days: 30, id: 'streak_30' }
    ];

    for (const sa of streakAchievements) {
      if (newStreak >= sa.days) {
        const { data: existing } = await supabase
          .from('user_achievements')
          .select('achievement_id')
          .eq('user_id', user.id)
          .eq('achievement_id', sa.id)
          .single();

        if (!existing) {
          await supabase.from('user_achievements').insert({
            user_id: user.id,
            achievement_id: sa.id
          });
          const { data: achievement } = await supabase
            .from('achievements')
            .select('*')
            .eq('id', sa.id)
            .single();
          if (achievement) achievements_unlocked.push(achievement);
        }
      }
    }

    // Night owl check (00:00-05:00 Zurich time)
    const hour = zurichTime.getHours();
    if (hour >= 0 && hour < 5) {
      const { data: existing } = await supabase
        .from('user_achievements')
        .select('achievement_id')
        .eq('user_id', user.id)
        .eq('achievement_id', 'night_owl')
        .single();

      if (!existing) {
        await supabase.from('user_achievements').insert({
          user_id: user.id,
          achievement_id: 'night_owl'
        });
        const { data: achievement } = await supabase
          .from('achievements')
          .select('*')
          .eq('id', 'night_owl')
          .single();
        if (achievement) achievements_unlocked.push(achievement);
      }
    }

    return new Response(JSON.stringify({
      xp_earned,
      total_xp: newXP + achievements_unlocked.reduce((s, a) => s + (a.xp_reward || 0), 0),
      streak_days: newStreak,
      achievements_unlocked
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});

// Simple Levenshtein distance
function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i-1] === b[j-1]
        ? dp[i-1][j-1]
        : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
    }
  }
  return dp[m][n];
}
