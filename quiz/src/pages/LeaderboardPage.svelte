<script>
  import { onMount } from 'svelte';
  import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
  import { DIALECTS } from '../lib/xp.js';

  let scope = $state('global');
  let dialectFilter = $state(null);
  let entries = $state([]);
  let selfRank = $state(null);
  let loading = $state(true);

  const demoEntries = [
    { rank: 1, display_name: 'AlpeMeister', dialect: 'bern', xp: 4200, is_self: false },
    { rank: 2, display_name: 'ZüriQueen', dialect: 'zurich', xp: 3850, is_self: false },
    { rank: 3, display_name: 'BaslerDrämmli', dialect: 'basel', xp: 3100, is_self: false },
    { rank: 4, display_name: 'Innerschwiizer', dialect: 'luzern', xp: 2800, is_self: false },
    { rank: 5, display_name: 'WalliserPower', dialect: 'wallis', xp: 2650, is_self: false },
    { rank: 6, display_name: 'Appezöller', dialect: 'stgallen', xp: 2400, is_self: false },
    { rank: 7, display_name: 'BündnerBär', dialect: 'graubuenden', xp: 2100, is_self: false },
    { rank: 8, display_name: 'AargauerAdler', dialect: 'aargau', xp: 1900, is_self: false },
    { rank: 9, display_name: 'Du', dialect: 'zurich', xp: 0, is_self: true },
    { rank: 10, display_name: 'QuizNeuling', dialect: 'bern', xp: 0, is_self: false },
  ];

  onMount(() => loadLeaderboard());

  async function loadLeaderboard() {
    loading = true;
    if (!isSupabaseConfigured()) {
      entries = demoEntries;
      selfRank = 9;
      loading = false;
      return;
    }
    try {
      const { data } = await supabase.functions.invoke('leaderboard', {
        body: { scope, dialect: scope === 'dialect' ? dialectFilter : null, limit: 100 }
      });
      if (data) { entries = data.entries || []; selfRank = data.self_rank; }
    } catch (e) {
      entries = demoEntries;
    }
    loading = false;
  }

  function setScope(s) { scope = s; loadLeaderboard(); }
  function getDialectLabel(key) { return DIALECTS.find(d => d.key === key)?.label || key; }
</script>

<div class="max-w-content mx-auto py-8">
  <div class="grid grid-cols-[3px_1fr] gap-6 mb-8">
    <div class="bg-sk-text-faint"></div>
    <div>
      <h1 class="text-3xl font-bold">Ranglischt</h1>
      <p class="text-sk-text-muted text-sm mt-1">Top Biiträger zum Schwizerdütsch-Datensatz.</p>
    </div>
  </div>

  <!-- Scope tabs -->
  <div class="flex gap-0 border border-sk-border rounded-sm overflow-hidden w-fit mb-6">
    {#each [['global', 'Global'], ['dialect', 'Dialäkt'], ['weekly', 'Wuche']] as [key, label]}
      <button
        onclick={() => setScope(key)}
        class="px-5 py-2.5 text-xs font-mono uppercase tracking-wider border-r border-sk-border last:border-r-0 transition-colors
               {scope === key ? 'bg-sk-text-primary text-sk-bg' : 'bg-sk-surface text-sk-text-muted hover:bg-sk-surface-hover'}"
      >
        {label}
      </button>
    {/each}
  </div>

  {#if scope === 'dialect'}
    <div class="mb-6">
      <select bind:value={dialectFilter} onchange={loadLeaderboard} class="input-field max-w-xs text-sm">
        <option value={null}>Alli Dialäkt</option>
        {#each DIALECTS as d}
          <option value={d.key}>{d.label}</option>
        {/each}
      </select>
    </div>
  {/if}

  {#if loading}
    <div class="flex justify-center py-12">
      <div class="w-6 h-6 border border-sk-text-muted border-t-sk-text-primary rounded-full animate-spin"></div>
    </div>
  {:else}
    <div class="border border-sk-border rounded-md overflow-hidden">
      <!-- Header -->
      <div class="grid grid-cols-[60px_1fr_100px_80px] px-4 py-2 bg-sk-surface-alt border-b border-sk-border">
        <span class="label-mono">Rang</span>
        <span class="label-mono">Name</span>
        <span class="label-mono">Dialäkt</span>
        <span class="label-mono text-right">XP</span>
      </div>
      {#each entries as entry (entry.rank)}
        <div
          class="grid grid-cols-[60px_1fr_100px_80px] items-center px-4 py-3 border-b border-sk-border last:border-0 transition-colors
                 {entry.is_self ? 'bg-sk-surface-alt' : 'hover:bg-sk-surface-hover'}"
        >
          <span class="font-mono text-sm {entry.rank <= 3 ? 'font-bold text-sk-text-primary' : 'text-sk-text-faint'}">
            {entry.rank}
          </span>
          <span class="text-sm {entry.is_self ? 'font-semibold text-sk-text-primary' : 'text-sk-text-body'} truncate">
            {entry.display_name}
          </span>
          <span class="text-xs text-sk-text-muted truncate">{getDialectLabel(entry.dialect)}</span>
          <span class="text-sm font-mono text-right {entry.rank <= 3 ? 'font-semibold text-sk-text-primary' : 'text-sk-text-body'}">
            {entry.xp.toLocaleString()}
          </span>
        </div>
      {/each}
    </div>

    {#if selfRank && selfRank > entries.length}
      <div class="text-center mt-4 label-mono">Din Rang: {selfRank}</div>
    {/if}
  {/if}
</div>
