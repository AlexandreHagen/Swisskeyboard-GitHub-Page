/**
 * XP and gamification utilities per spec §6
 */

export const XP_TABLE = {
  correct_typed: 10,
  correct_voice: 20,
  correct_both: 25,
  wrong: 5,
  daily_streak_multiplier: 10, // 10 × n
  first_session_daily: 15,
  complete_session: 30
};

export function calculateResponseXP(isCorrect, inputMode) {
  if (isCorrect) {
    if (inputMode === 'voice') return XP_TABLE.correct_voice;
    if (inputMode === 'both') return XP_TABLE.correct_both;
    return XP_TABLE.correct_typed;
  }
  return XP_TABLE.wrong;
}

export function calculateSessionXP(responses, streakDays, isFirstSessionToday) {
  let total = 0;

  // Per-response XP
  for (const r of responses) {
    total += calculateResponseXP(r.is_correct, r.input_mode);
  }

  // Session completion bonus
  if (responses.length >= 10) {
    total += XP_TABLE.complete_session;
  }

  // First session of the day
  if (isFirstSessionToday) {
    total += XP_TABLE.first_session_daily;
  }

  // Streak bonus
  if (streakDays > 0) {
    total += XP_TABLE.daily_streak_multiplier * streakDays;
  }

  return total;
}

export const ACHIEVEMENTS = [
  { id: 'first_voice', title_de: 'Erstlingsmikrofon', icon: '🎤', description: 'Ersti Stimmufnahm', xp_reward: 50 },
  { id: 'voice_100', title_de: 'Stimmwunder', icon: '🌟', description: '100 Stimmufnahme', xp_reward: 200 },
  { id: 'voice_1000', title_de: 'Tonstudio', icon: '🎵', description: '1000 Stimmufnahme', xp_reward: 1000 },
  { id: 'streak_7', title_de: 'Wuchä-Strähne', icon: '🔥', description: '7 Täg am Stuck', xp_reward: 100 },
  { id: 'streak_30', title_de: 'Monatsmäister', icon: '💪', description: '30 Täg am Stuck', xp_reward: 500 },
  { id: 'all_categories', title_de: 'Allwüsser', icon: '🧠', description: 'Alli 8 Kategorie beantworted', xp_reward: 200 },
  { id: 'perfect_session', title_de: 'Perfekt', icon: '💯', description: '10/10 in ere Session', xp_reward: 150 },
  { id: 'dialect_ambassador', title_de: 'Dialäkt-Botschafter', icon: '🏔️', description: '500+ Ufnahme im gliche Dialäkt', xp_reward: 500 },
  { id: 'swiss_expert', title_de: 'Schwizer Experte', icon: '🇨🇭', description: '10\'000 XP erreicht', xp_reward: 0 },
  { id: 'night_owl', title_de: 'Nachteule', icon: '🦉', description: 'Session zwüsche 00:00–05:00', xp_reward: 50 },
  { id: 'speed_demon', title_de: 'Blitz', icon: '⚡', description: '10 Frage in under 60 Sekunde', xp_reward: 200 },
  { id: 'multilingual', title_de: 'Sprochtalänt', icon: '🗣️', description: 'In 3+ Dialäkt ufgnoh', xp_reward: 300 }
];

export const DIALECTS = [
  { key: 'zurich', label: 'Züritüütsch', region: 'Zürich, Winterthur' },
  { key: 'bern', label: 'Bärndütsch', region: 'Bern, Oberland' },
  { key: 'basel', label: 'Baseldytsch', region: 'Basel-Stadt, Basel-Land' },
  { key: 'luzern', label: 'Lozärndütsch', region: 'Luzern, Innerschweiz' },
  { key: 'stgallen', label: 'Sanggallerdütsch', region: 'St. Gallen, Appenzell, Thurgau' },
  { key: 'graubuenden', label: 'Bündnerdütsch', region: 'Graubünden' },
  { key: 'wallis', label: 'Walliserdütsch', region: 'Wallis' },
  { key: 'aargau', label: 'Aargauerdütsch', region: 'Aargau, Solothurn' },
  { key: 'other', label: 'Anderi', region: 'Anderi Region' }
];

export const CATEGORIES = [
  'geography', 'history', 'culture', 'food', 'politics', 'sports', 'science', 'language'
];

export const CATEGORY_LABELS = {
  geography: 'Geografi',
  history: 'Gschicht',
  culture: 'Kultur',
  food: 'Ässe',
  politics: 'Politik',
  sports: 'Sport',
  science: 'Wüsseschaft',
  language: 'Sprach'
};

export const CATEGORY_ICONS = {
  geography: '🗺️',
  history: '📜',
  culture: '🎭',
  food: '🧀',
  politics: '🏛️',
  sports: '⚽',
  science: '🔬',
  language: '💬'
};
