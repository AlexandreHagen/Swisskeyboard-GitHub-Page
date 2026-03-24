<script>
  import { profile, isLoggedIn, signInWithGoogle, signOut, updateProfile } from '../lib/stores/auth.js';
  import { isSupabaseConfigured } from '../lib/supabase.js';
  import { DIALECTS, ACHIEVEMENTS } from '../lib/xp.js';
  import { navigate } from '../lib/stores/ui.js';

  let editingDialect = $state(false);
  let newDialect = $state('');

  async function handleDialectChange() {
    if (newDialect && newDialect !== $profile?.dialect) {
      await updateProfile({ dialect: newDialect });
    }
    editingDialect = false;
  }

  function getDialectLabel(key) {
    return DIALECTS.find(d => d.key === key)?.label || key;
  }
</script>

<div class="max-w-content mx-auto py-8">
  <div class="grid grid-cols-[3px_1fr] gap-6 mb-8">
    <div class="bg-sk-text-faint"></div>
    <h1 class="text-3xl font-bold">Profil</h1>
  </div>

  {#if !$isLoggedIn && isSupabaseConfigured()}
    <div class="card text-center max-w-md mx-auto space-y-4">
      <h2 class="text-xl font-bold">Amelde</h2>
      <p class="text-sk-text-body text-sm">Meld dich ah zum dini Statistike und Achievements z gseh.</p>
      <button onclick={signInWithGoogle} class="btn-primary">Mit Google amelde</button>
      <p class="text-sk-text-faint text-xs">Du chasch au ohni Account spile.</p>
    </div>
  {:else}
    <!-- Profile header -->
    <div class="card mb-6">
      <div class="flex items-center gap-5 mb-6">
        <div class="w-14 h-14 rounded-full bg-sk-surface-alt border border-sk-border flex items-center justify-center">
          <span class="text-xl font-bold text-sk-text-muted">
            {($profile?.display_name || 'A').charAt(0).toUpperCase()}
          </span>
        </div>
        <div class="flex-1">
          <h2 class="text-lg font-bold">{$profile?.display_name || 'Anonym'}</h2>
          <div class="flex items-center gap-2 mt-0.5">
            {#if editingDialect}
              <select bind:value={newDialect} class="input-field text-sm py-1 px-2 w-auto">
                {#each DIALECTS as d}
                  <option value={d.key}>{d.label}</option>
                {/each}
              </select>
              <button onclick={handleDialectChange} class="text-sk-text-primary text-sm font-mono">OK</button>
            {:else}
              <span class="text-sk-text-muted text-sm">{getDialectLabel($profile?.dialect || 'other')}</span>
              <button onclick={() => { editingDialect = true; newDialect = $profile?.dialect || 'other'; }}
                class="text-sk-text-faint hover:text-sk-text-muted text-xs font-mono transition-colors">ändere</button>
            {/if}
          </div>
        </div>
        <div class="text-right">
          <div class="text-2xl font-bold text-sk-text-primary">{$profile?.xp || 0}</div>
          <div class="label-mono">XP</div>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-3 gap-px bg-sk-border rounded-sm overflow-hidden border border-sk-border">
        <div class="bg-sk-surface p-4 text-center">
          <div class="text-xl font-bold">{$profile?.streak_days || 0}</div>
          <div class="label-mono mt-1">Streak</div>
        </div>
        <div class="bg-sk-surface p-4 text-center">
          <div class="text-xl font-bold">0</div>
          <div class="label-mono mt-1">Sessions</div>
        </div>
        <div class="bg-sk-surface p-4 text-center">
          <div class="text-xl font-bold">0</div>
          <div class="label-mono mt-1">Ufnahme</div>
        </div>
      </div>
    </div>

    <!-- Achievements -->
    <div class="card mb-6">
      <div class="label-mono mb-4">Achievements</div>
      <div class="grid grid-cols-2 md:grid-cols-3 gap-px bg-sk-border rounded-sm overflow-hidden border border-sk-border">
        {#each ACHIEVEMENTS as achievement}
          <div class="bg-sk-surface p-4 text-center opacity-30 hover:opacity-50 transition-opacity">
            <div class="text-2xl mb-1">{achievement.icon}</div>
            <div class="text-xs font-semibold">{achievement.title_de}</div>
            <div class="text-[10px] text-sk-text-faint mt-0.5">{achievement.description}</div>
          </div>
        {/each}
      </div>
    </div>

    <div class="space-y-2">
      {#if $isLoggedIn && isSupabaseConfigured()}
        <button onclick={signOut} class="btn-secondary w-full text-sm">Abmelde</button>
      {/if}
      <button onclick={() => navigate('datenschutz')} class="block w-full text-center text-sk-text-faint hover:text-sk-text-muted text-xs py-2 transition-colors">
        Dateschutz
      </button>
    </div>
  {/if}
</div>
