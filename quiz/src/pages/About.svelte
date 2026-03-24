<script>
  import { navigate } from '../lib/stores/ui.js';
</script>

<div class="max-w-content mx-auto py-8">
  <div class="grid grid-cols-[3px_1fr] gap-6 mb-8">
    <div class="bg-sk-text-faint"></div>
    <h1 class="text-3xl font-bold">Über s Schwizerdütsch Quiz</h1>
  </div>

  <div class="space-y-6">
    <div class="card">
      <div class="label-mono mb-3">Ziil</div>
      <p class="text-sk-text-body leading-relaxed">
        Mir entwickled e Schwizerdütsch-Tastatur, wo alli Dialäkt verstaht und richtig schribt.
        Dafür bruuche mir echti Schwizerdütsch-Date — Stimmufnahme und Text us allne Regione vo de Schwiz.
      </p>
    </div>

    <div class="card">
      <div class="label-mono mb-3">Wie funktionierts?</div>
      <p class="text-sk-text-body leading-relaxed mb-4">
        S Quiz stellt dir Frage über d Schwiz — Geografi, Gschicht, Kultur und meh.
        Du chasch dini Antwort tipe oder irede. Jedi Antwort — ob richtig oder falsch —
        hilft üs, Schwizerdütsch besser z verstah.
      </p>
      <div class="space-y-2 text-sk-text-body text-sm border-t border-sk-border pt-4">
        <div class="flex gap-3"><span class="label-mono w-12 shrink-0">Stimm</span>Stimmufnahme trainiere üsi Spracherkennig</div>
        <div class="flex gap-3"><span class="label-mono w-12 shrink-0">Text</span>Text-Antwortä verbessered s Autocorrect</div>
        <div class="flex gap-3"><span class="label-mono w-12 shrink-0">Label</span>Dialäkt-Labels helfed bi de regionale Apassig</div>
      </div>
    </div>

    <div class="card">
      <div class="label-mono mb-3">Dateschutz</div>
      <p class="text-sk-text-body leading-relaxed">
        Mir speichered kei persönlichi Date usser dim Anzeigname und dim Dialäkt.
        Alli Daten werded anonymisiert und nur für Sprachtechnologie-Forschig bruucht.
      </p>
      <button onclick={() => navigate('datenschutz')} class="text-sk-text-primary text-sm font-medium hover:opacity-70 transition-opacity mt-3 inline-block">
        Dateschutzerklärig &rarr;
      </button>
    </div>

    <div class="card">
      <div class="label-mono mb-3">SwissKeyboard</div>
      <p class="text-sk-text-body leading-relaxed">
        S Schwizerdütsch Quiz isch es Projekt vo
        <a href="https://swisskeyboard.ch" class="font-medium text-sk-text-primary hover:opacity-70" target="_blank" rel="noopener">SwissKeyboard</a>
        — mir baued d erschti Tastatur, wo Schwizerdütsch richtig cha.
      </p>
    </div>
  </div>
</div>
