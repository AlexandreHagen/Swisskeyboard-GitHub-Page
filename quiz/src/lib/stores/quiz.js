import { writable, derived, get } from 'svelte/store';
import { supabase, isSupabaseConfigured } from '../supabase.js';
import { profile } from './auth.js';
import { seedQuestions } from '../seedQuestions.js';

export const sessionId = writable(null);
export const questions = writable([]);
export const currentIndex = writable(0);
export const responses = writable([]);
export const sessionActive = writable(false);
export const sessionComplete = writable(false);
export const sessionLoading = writable(false);

export const currentQuestion = derived(
  [questions, currentIndex],
  ([$questions, $currentIndex]) => $questions[$currentIndex] ?? null
);

export const progress = derived(
  [currentIndex, questions],
  ([$currentIndex, $questions]) => ({
    current: $currentIndex + 1,
    total: $questions.length
  })
);

export const sessionScore = derived(responses, ($responses) => {
  const correct = $responses.filter((r) => r.is_correct).length;
  const total = $responses.length;
  const xp = $responses.reduce((sum, r) => sum + (r.xp_earned || 0), 0);
  return { correct, total, xp };
});

export async function startSession() {
  sessionLoading.set(true);
  const id = crypto.randomUUID();
  sessionId.set(id);
  currentIndex.set(0);
  responses.set([]);
  sessionComplete.set(false);

  if (isSupabaseConfigured()) {
    try {
      const { data } = await supabase.functions.invoke('start-session');
      if (data?.questions) {
        questions.set(data.questions);
        sessionId.set(data.session_id);
        sessionActive.set(true);
        sessionLoading.set(false);
        return;
      }
    } catch (e) {
      console.warn('Edge function unavailable, using local questions:', e);
    }
  }

  // Fallback: use seed questions locally
  const shuffled = [...seedQuestions]
    .sort(() => Math.random() - 0.5)
    .slice(0, 10);
  questions.set(shuffled);
  sessionActive.set(true);
  sessionLoading.set(false);
}

export async function submitResponse(response) {
  const $questions = get(questions);
  const $currentIndex = get(currentIndex);
  const $sessionId = get(sessionId);
  const $profile = get(profile);
  const question = $questions[$currentIndex];

  const fullResponse = {
    ...response,
    question_id: question.id,
    session_id: $sessionId,
    dialect: $profile?.dialect || 'other'
  };

  if (isSupabaseConfigured()) {
    try {
      const { data } = await supabase.functions.invoke('submit-response', {
        body: fullResponse
      });
      if (data) {
        fullResponse.xp_earned = data.xp_earned;
        fullResponse.achievements_unlocked = data.achievements_unlocked;
      }
    } catch (e) {
      console.warn('Submit failed, computing XP locally:', e);
      fullResponse.xp_earned = computeLocalXP(fullResponse);
    }
  } else {
    fullResponse.xp_earned = computeLocalXP(fullResponse);
  }

  responses.update((r) => [...r, fullResponse]);

  if ($currentIndex + 1 >= $questions.length) {
    sessionComplete.set(true);
    sessionActive.set(false);
  } else {
    currentIndex.update((i) => i + 1);
  }

  return fullResponse;
}

function computeLocalXP(response) {
  let xp = 0;
  if (response.is_correct) {
    if (response.input_mode === 'voice') xp = 20;
    else if (response.input_mode === 'both') xp = 25;
    else xp = 10;
  } else {
    xp = 5;
  }
  return xp;
}

export function resetSession() {
  sessionId.set(null);
  questions.set([]);
  currentIndex.set(0);
  responses.set([]);
  sessionActive.set(false);
  sessionComplete.set(false);
}
