<script>
  import { sessionScore, responses, resetSession, startSession } from '../lib/stores/quiz.js';
  import { navigate } from '../lib/stores/ui.js';
  import { profile } from '../lib/stores/auth.js';

  let shared = $state(false);

  function playAgain() {
    resetSession();
    startSession();
    navigate('quiz');
  }

  function goHome() {
    resetSession();
    navigate('home');
  }

  function share() {
    const text = `Schwizerdütsch Quiz: ${$sessionScore.correct}/${$sessionScore.total} richtig, ${$sessionScore.xp} XP. swisskeyboard.ch/quiz`;
    if (navigator.share) {
      navigator.share({ text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text).then(() => {
        shared = true;
        setTimeout(() => shared = false, 2000);
      });
    }
  }

  let percentage = $derived(
    $sessionScore.total > 0 ? Math.round(($sessionScore.correct / $sessionScore.total) * 100) : 0
  );

  const resultMessage = $derived(
    percentage === 100 ? 'Perfekt — du bisch en Schwizer Experte.' :
    percentage >= 80 ? 'Sehr guet — fast alles richtig.' :
    percentage >= 60 ? 'Guet gmacht.' :
    percentage >= 40 ? 'Nöd schlächt — da gaht no meh.' : 'Übig macht de Meister.'
  );
</script>

<div class="max-w-md mx-auto py-12">
  <div class="card space-y-6 animate-fade-in">
    <!-- Score header -->
    <div class="text-center">
      <div class="text-5xl font-bold text-sk-text-primary tracking-tight">
        {$sessionScore.correct}/{$sessionScore.total}
      </div>
      <p class="text-sk-text-muted text-sm mt-2">{resultMessage}</p>
    </div>

    <!-- Score bar -->
    <div class="w-full h-[3px] bg-sk-border rounded-full overflow-hidden">
      <div class="h-full bg-sk-text-primary rounded-full transition-all duration-1000" style="width: {percentage}%"></div>
    </div>

    <!-- XP -->
    <div class="border border-sk-border rounded-sm p-4 text-center">
      <div class="text-2xl font-bold text-sk-text-primary">+{$sessionScore.xp}</div>
      <div class="label-mono mt-1">XP verdient</div>
      {#if $profile}
        <div class="text-xs text-sk-text-faint mt-1 font-mono">Total: {($profile.xp || 0) + $sessionScore.xp}</div>
      {/if}
    </div>

    <!-- Response breakdown -->
    <div class="space-y-0 border border-sk-border rounded-sm overflow-hidden">
      {#each $responses as response, i}
        <div class="flex items-center gap-3 px-4 py-2.5 text-sm border-b border-sk-border last:border-0
                    {response.is_correct ? 'bg-sk-surface' : 'bg-sk-surface-alt'}">
          <span class="w-5 text-center font-mono text-xs text-sk-text-faint">{i + 1}</span>
          <span class="flex-1 text-sk-text-body {response.is_correct ? 'font-medium text-sk-text-primary' : ''}">
            {response.is_correct ? 'Richtig' : 'Falsch'}
          </span>
          <span class="label-mono">
            {response.input_mode === 'voice' ? 'Stimm' : response.input_mode === 'both' ? 'Beides' : 'Text'}
          </span>
          <span class="font-mono text-xs text-sk-text-muted">+{response.xp_earned}</span>
        </div>
      {/each}
    </div>

    <!-- Actions -->
    <div class="space-y-2 pt-2">
      <button onclick={playAgain} class="btn-primary w-full">Nomal</button>
      <button onclick={share} class="btn-secondary w-full text-sm">
        {shared ? 'Kopiert' : 'Teile'}
      </button>
      <button onclick={goHome} class="block w-full text-center text-sk-text-faint hover:text-sk-text-muted text-xs py-2 transition-colors">
        Zrugg zur Startsiite
      </button>
    </div>
  </div>
</div>
