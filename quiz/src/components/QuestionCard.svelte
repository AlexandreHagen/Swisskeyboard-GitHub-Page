<script>
  import { CATEGORY_LABELS } from '../lib/xp.js';

  let { question, number, total } = $props();

  const difficultyLabel = {
    1: 'Eifach',
    2: 'Mittel',
    3: 'Schwer'
  };
</script>

<div class="card animate-slide-up">
  <!-- Header row -->
  <div class="flex items-center justify-between mb-5">
    <div class="flex items-center gap-3">
      <span class="tag">{CATEGORY_LABELS[question.category] || question.category}</span>
      <span class="label-mono">{difficultyLabel[question.difficulty] || ''}</span>
    </div>
    <span class="font-mono text-xs text-sk-text-faint">{number}/{total}</span>
  </div>

  <!-- Question text -->
  <h2 class="text-xl md:text-2xl font-bold leading-snug text-sk-text-primary mb-2">
    {question.prompt_de}
  </h2>

  {#if question.prompt_ch}
    <p class="text-sk-text-muted text-sm italic">
      {question.prompt_ch}
    </p>
  {/if}

  {#if question.media_url}
    <img src={question.media_url} alt="" class="w-full rounded-md mt-4 max-h-60 object-cover border border-sk-border" />
  {/if}
</div>
