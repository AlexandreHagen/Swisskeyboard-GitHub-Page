/**
 * Fuzzy answer matching per spec §5.2
 * - Exact match against answer and answer_alts
 * - Levenshtein distance <= 2 for short answers (< 10 chars)
 * - Levenshtein distance <= 15% of answer length for longer answers
 * - Case-insensitive, umlaut-normalized
 */

function normalizeUmlauts(str) {
  return str
    .replace(/ü/g, 'ue')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/Ü/g, 'Ue')
    .replace(/Ä/g, 'Ae')
    .replace(/Ö/g, 'Oe')
    .replace(/ß/g, 'ss');
}

function normalize(str) {
  return normalizeUmlauts(str.trim().toLowerCase());
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }
  return dp[m][n];
}

function isCloseEnough(input, target) {
  const normInput = normalize(input);
  const normTarget = normalize(target);

  if (normInput === normTarget) return true;

  const dist = levenshtein(normInput, normTarget);
  if (normTarget.length < 10) {
    return dist <= 2;
  }
  return dist <= Math.ceil(normTarget.length * 0.15);
}

export function checkAnswer(userAnswer, correctAnswer, alternatives = []) {
  if (!userAnswer || !userAnswer.trim()) return false;

  const allAnswers = [correctAnswer, ...alternatives];
  return allAnswers.some((ans) => isCloseEnough(userAnswer, ans));
}
