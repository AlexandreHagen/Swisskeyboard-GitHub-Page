<script>
  import { DIALECTS } from '../lib/xp.js';
  import { completeOnboarding, giveConsent } from '../lib/stores/ui.js';
  import { createProfile, signInAnonymously, user } from '../lib/stores/auth.js';
  import { isSupabaseConfigured } from '../lib/supabase.js';
  import { AudioRecorder } from '../lib/audio.js';

  let { onComplete } = $props();

  let step = $state(0);
  let selectedDialect = $state('');
  let displayName = $state('');
  let micPermission = $state(null);
  let consentChecked = $state(false);
  let loading = $state(false);

  const steps = ['consent', 'dialect', 'microphone', 'ready'];

  async function handleConsent() {
    giveConsent();
    step = 1;
  }

  function handleDialectSelect() {
    step = 2;
  }

  async function handleMicPermission() {
    const recorder = new AudioRecorder();
    micPermission = await recorder.requestPermission();
    recorder.destroy();
    step = 3;
  }

  function skipMic() {
    micPermission = false;
    step = 3;
  }

  async function handleComplete() {
    loading = true;
    if (isSupabaseConfigured() && !$user) {
      await signInAnonymously();
    }
    if (isSupabaseConfigured() && $user) {
      await createProfile(displayName || 'Anonym', selectedDialect || 'other', null);
    }
    completeOnboarding();
    loading = false;
    onComplete();
  }
</script>

<div class="min-h-[70vh] flex items-center justify-center">
  <div class="card max-w-lg w-full animate-fade-in">
    <!-- Step indicators -->
    <div class="flex justify-center gap-2 mb-8">
      {#each steps as _, i}
        <div class="w-8 h-[2px] transition-colors {i <= step ? 'bg-sk-text-primary' : 'bg-sk-border'}"></div>
      {/each}
    </div>

    {#if step === 0}
      <!-- Consent -->
      <div class="space-y-6">
        <div>
          <div class="label-mono mb-2">Dateschutz</div>
          <h2 class="text-2xl font-bold">Willkomme bim Schwizerdütsch Quiz</h2>
        </div>
        <p class="text-sk-text-body leading-relaxed text-sm">
          Mir sammle Schwizerdütsch-Ufnahme zum e Schwiizer Tastatur z verbessere.
          Dini Antwortä (Stimm und Tegscht) helfed üs, Schwizerdütsch-Sprachtechnologie wiiterzentwickle.
        </p>
        <details class="text-sm border border-sk-border rounded-sm p-4">
          <summary class="cursor-pointer text-sk-text-muted font-medium">Meh Infos</summary>
          <p class="mt-3 text-sk-text-body leading-relaxed">
            Dini Daten werded anonymisiert und nur für Sprachtechnologie-Forschig bruucht.
            Du chasch dini Daten jederziit lösche. Mir speichered kei persönlichi Date
            usser em Anzeigname und dim Dialäkt.
          </p>
        </details>

        <label class="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" bind:checked={consentChecked}
            class="mt-0.5 w-4 h-4 accent-sk-text-primary" />
          <span class="text-sm text-sk-text-body leading-relaxed">
            Ich bin iiverstande, dass mini Antwortä (Stimm und Tegscht) für
            Schwizerdütsch-Sprachtechnologie bruucht werded.
          </span>
        </label>

        <button onclick={handleConsent} disabled={!consentChecked} class="btn-primary w-full">
          Witer
        </button>
      </div>

    {:else if step === 1}
      <!-- Dialect -->
      <div class="space-y-6">
        <div>
          <div class="label-mono mb-2">Dialäkt</div>
          <h2 class="text-2xl font-bold">Wele Dialäkt redsch du?</h2>
          <p class="text-sk-text-muted text-sm mt-1">Hilft üs d Ufnahme richtig z kategorisiere.</p>
        </div>

        <div class="grid grid-cols-1 gap-px bg-sk-border rounded-md overflow-hidden border border-sk-border">
          {#each DIALECTS as dialect}
            <button
              onclick={() => selectedDialect = dialect.key}
              class="flex items-center justify-between p-3.5 text-left transition-colors
                     {selectedDialect === dialect.key
                       ? 'bg-sk-text-primary text-sk-bg'
                       : 'bg-sk-surface hover:bg-sk-surface-hover'}"
            >
              <div>
                <div class="text-sm font-medium">{dialect.label}</div>
                <div class="text-xs {selectedDialect === dialect.key ? 'text-sk-bg opacity-60' : 'text-sk-text-faint'}">{dialect.region}</div>
              </div>
              {#if selectedDialect === dialect.key}
                <span class="text-xs font-mono">&#10003;</span>
              {/if}
            </button>
          {/each}
        </div>

        <div>
          <label class="label-mono block mb-2">Anzeigname (optional)</label>
          <input type="text" bind:value={displayName} placeholder="Wie söll me dir säge?"
            class="input-field" maxlength="30" />
        </div>

        <button onclick={handleDialectSelect} disabled={!selectedDialect} class="btn-primary w-full">
          Witer
        </button>
      </div>

    {:else if step === 2}
      <!-- Microphone -->
      <div class="text-center space-y-6">
        <div class="label-mono">Mikrofon</div>
        <h2 class="text-2xl font-bold">Mikrofon-Zuegang</h2>
        <p class="text-sk-text-body text-sm leading-relaxed max-w-sm mx-auto">
          Für Stimmufnahme bruuche mir Zuegang zu dim Mikrofon.
          Du chasch au ohni Mikrofon mitmache.
        </p>

        <div class="space-y-3 pt-2">
          <button onclick={handleMicPermission} class="btn-primary w-full">
            Mikrofon erlaube
          </button>
          <button onclick={skipMic} class="btn-secondary w-full">
            Ohni Mikrofon witerfahre
          </button>
        </div>

        {#if micPermission === false}
          <p class="text-sk-text-muted text-sm">
            Mikrofon nöd verfüegbar. Du chasch trotzdem tipe.
          </p>
        {/if}
      </div>

    {:else if step === 3}
      <!-- Ready -->
      <div class="text-center space-y-6">
        <div class="label-mono">Parat</div>
        <h2 class="text-2xl font-bold">Los gaht's</h2>
        <p class="text-sk-text-body text-sm leading-relaxed max-w-sm mx-auto">
          Jedi Frag chasch mit Stimm, Text oder beides beantwortä.
        </p>

        <div class="border border-sk-border rounded-md p-4 text-left space-y-2 text-sm">
          <div class="flex items-center gap-3">
            <span class="label-mono w-16 shrink-0">Dialäkt</span>
            <span class="text-sk-text-primary font-medium">{DIALECTS.find(d => d.key === selectedDialect)?.label}</span>
          </div>
          <div class="flex items-center gap-3">
            <span class="label-mono w-16 shrink-0">Input</span>
            <span class="text-sk-text-primary font-medium">{micPermission ? 'Stimm + Text' : 'Nur Text'}</span>
          </div>
        </div>

        <button onclick={handleComplete} disabled={loading} class="btn-primary w-full text-base">
          {loading ? 'Wird gladä...' : 'Quiz starte'}
        </button>
      </div>
    {/if}
  </div>
</div>
