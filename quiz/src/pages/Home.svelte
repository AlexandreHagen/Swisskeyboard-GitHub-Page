<script>
  import { navigate } from '../lib/stores/ui.js';
  import { CATEGORY_LABELS, CATEGORIES } from '../lib/xp.js';

  let { onStartQuiz } = $props();
</script>

<div class="max-w-content mx-auto py-12 md:py-20">
  <!-- Hero — brutalist grid with left bar -->
  <div class="grid grid-cols-[3px_1fr] gap-8 mb-16">
    <div class="bg-sk-text-faint"></div>
    <div>
      <h1 class="text-[3rem] md:text-[3.5rem] font-bold leading-tight tracking-tight mb-6 text-sk-text-primary">
        Schwizerdütsch Quiz
      </h1>
      <p class="text-lg text-sk-text-body leading-relaxed max-w-[65ch] mb-8">
        Teschte dis Wüsse über d Schwiz — und hilf üs glichzitig,
        Schwizerdütsch-Sprachtechnologie z verbessere.
      </p>
      <div class="flex flex-wrap gap-3">
        <button onclick={onStartQuiz} class="btn-primary text-base px-8 py-3.5">
          Quiz starte
        </button>
        <button onclick={() => navigate('about')} class="btn-secondary text-base px-8 py-3.5">
          Meh erfahre
        </button>
      </div>
    </div>
  </div>

  <!-- How it works — 3-column cards -->
  <div class="grid grid-cols-1 md:grid-cols-3 gap-px bg-sk-border mb-16 rounded-md overflow-hidden border border-sk-border">
    <div class="bg-sk-surface p-8">
      <div class="label-mono mb-3">01 — Frage</div>
      <h3 class="text-base font-semibold mb-2">Frage beantwortä</h3>
      <p class="text-sk-text-body text-sm leading-relaxed">
        10 Frage pro Runde über d Schwiz — Geografi, Gschicht, Kultur und meh.
      </p>
    </div>
    <div class="bg-sk-surface p-8">
      <div class="label-mono mb-3">02 — Stimm</div>
      <h3 class="text-base font-semibold mb-2">Uf Schwizerdütsch</h3>
      <p class="text-sk-text-body text-sm leading-relaxed">
        Red oder tip dini Antwort uf dim Dialäkt — jedi Ufnahm hilft üs.
      </p>
    </div>
    <div class="bg-sk-surface p-8">
      <div class="label-mono mb-3">03 — Pünkt</div>
      <h3 class="text-base font-semibold mb-2">XP sammle</h3>
      <p class="text-sk-text-body text-sm leading-relaxed">
        Verdien XP, schalti Achievements frei und chlätter d Ranglischt ufe.
      </p>
    </div>
  </div>

  <!-- Categories grid -->
  <div class="mb-16">
    <div class="label-mono mb-4">Kategorie</div>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-px bg-sk-border rounded-md overflow-hidden border border-sk-border">
      {#each CATEGORIES as cat}
        <div class="bg-sk-surface p-5 text-center hover:bg-sk-surface-hover transition-colors cursor-default">
          <div class="text-sm font-semibold text-sk-text-primary">{CATEGORY_LABELS[cat]}</div>
        </div>
      {/each}
    </div>
  </div>

  <!-- Why participate -->
  <div class="card">
    <div class="label-mono mb-3">Warum mitmache?</div>
    <p class="text-sk-text-body leading-relaxed max-w-[65ch]">
      Jedi Antwort — ob richtig oder falsch — hilft üs, e besseri Schwizerdütsch-Tastatur
      z baue. Mir bruuched Stimmufnahme und Text us allne Dialäktregione. Mit dim Biitraag
      machsch Schwizerdütsch fit für d digitali Zuekunft.
    </p>
    <div class="flex gap-12 mt-6 pt-6 border-t border-sk-border">
      <div>
        <div class="text-2xl font-bold text-sk-text-primary">9</div>
        <div class="label-mono mt-1">Dialäkt</div>
      </div>
      <div>
        <div class="text-2xl font-bold text-sk-text-primary">8</div>
        <div class="label-mono mt-1">Kategorie</div>
      </div>
      <div>
        <div class="text-2xl font-bold text-sk-text-primary">200+</div>
        <div class="label-mono mt-1">Frage</div>
      </div>
    </div>
  </div>
</div>
