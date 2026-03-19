<script>
  let { question, isCorrect, xpEarned, onNext } = $props();
</script>

<div class="card animate-slide-up space-y-5">
  <!-- Result -->
  <div class="flex items-center gap-3">
    <div class="w-10 h-10 rounded-full border-2 flex items-center justify-center shrink-0
                {isCorrect ? 'border-sk-text-primary bg-sk-text-primary text-sk-bg' : 'border-sk-border bg-sk-surface text-sk-text-muted'}">
      {#if isCorrect}
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
      {:else}
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      {/if}
    </div>
    <div>
      <h3 class="text-lg font-bold">{isCorrect ? 'Richtig' : 'Falsch'}</h3>
      {#if xpEarned > 0}
        <span class="label-mono">+{xpEarned} XP</span>
      {/if}
    </div>
  </div>

  <!-- Correct answer (if wrong) -->
  {#if !isCorrect}
    <div class="border border-sk-border rounded-sm p-4">
      <div class="label-mono mb-1">Richtig Antwort</div>
      <div class="text-base font-semibold text-sk-text-primary">{question.answer}</div>
    </div>
  {/if}

  <!-- Fun fact -->
  {#if question.fun_fact}
    <div class="border-l-[3px] border-sk-text-faint pl-4">
      <div class="label-mono mb-1">Gwüsst?</div>
      <p class="text-sm text-sk-text-body leading-relaxed">{question.fun_fact}</p>
    </div>
  {/if}

  <button onclick={onNext} class="btn-primary w-full">Witer</button>
</div>
