<script>
  import { currentPage, navigate } from '../lib/stores/ui.js';
  import { profile, isLoggedIn } from '../lib/stores/auth.js';

  let menuOpen = false;

  const navItems = [
    { page: 'home', label: 'Quiz' },
    { page: 'leaderboard', label: 'Rangliste' },
    { page: 'profile', label: 'Profil' },
    { page: 'about', label: 'Info' }
  ];

  function goTo(page) {
    navigate(page);
    menuOpen = false;
  }
</script>

<header class="fixed top-0 left-0 right-0 h-[72px] flex items-center justify-between px-8 z-40 pointer-events-none bg-transparent">
  <!-- Brand — links back to main site -->
  <a href="/" class="pointer-events-auto flex items-stretch gap-0 no-underline text-inherit">
    <div class="w-[48px] h-[48px] bg-sk-surface border border-sk-border flex items-center justify-center p-1 rounded-l-sm transition-colors hover:border-sk-text-muted">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="-35 -35 70 70" class="w-full h-full">
        <circle cx="-30" cy="0" r="1" fill="#cccccc"/>
        <circle cx="30" cy="0" r="1" fill="#cccccc"/>
        <circle cx="0" cy="-30" r="1" fill="#cccccc"/>
        <circle cx="0" cy="30" r="1" fill="#cccccc"/>
        <circle cx="-20" cy="-20" r="1" fill="#cccccc"/>
        <circle cx="20" cy="-20" r="1" fill="#cccccc"/>
        <circle cx="-20" cy="20" r="1" fill="#cccccc"/>
        <circle cx="20" cy="20" r="1" fill="#cccccc"/>
        <circle cx="-20" cy="-10" r="2" fill="#999999"/>
        <circle cx="20" cy="-10" r="2" fill="#999999"/>
        <circle cx="-20" cy="10" r="2" fill="#999999"/>
        <circle cx="20" cy="10" r="2" fill="#999999"/>
        <circle cx="-10" cy="-20" r="2" fill="#999999"/>
        <circle cx="10" cy="-20" r="2" fill="#999999"/>
        <circle cx="-10" cy="20" r="2" fill="#999999"/>
        <circle cx="10" cy="20" r="2" fill="#999999"/>
        <circle cx="-20" cy="0" r="3.5" fill="#666666"/>
        <circle cx="20" cy="0" r="3.5" fill="#666666"/>
        <circle cx="0" cy="-20" r="3.5" fill="#666666"/>
        <circle cx="0" cy="20" r="3.5" fill="#666666"/>
        <circle cx="-10" cy="-10" r="3.5" fill="#666666"/>
        <circle cx="10" cy="-10" r="3.5" fill="#666666"/>
        <circle cx="-10" cy="10" r="3.5" fill="#666666"/>
        <circle cx="10" cy="10" r="3.5" fill="#666666"/>
        <circle cx="-10" cy="0" r="5" fill="#444444"/>
        <circle cx="10" cy="0" r="5" fill="#444444"/>
        <circle cx="0" cy="-10" r="5" fill="#444444"/>
        <circle cx="0" cy="10" r="5" fill="#444444"/>
        <circle cx="0" cy="0" r="7" fill="#0a0a0a"/>
      </svg>
    </div>
    <div class="bg-sk-surface border border-sk-border border-l-0 px-4 py-2 flex items-center transition-colors hover:border-sk-text-muted">
      <span class="label-mono text-sk-text-primary">SwissKeyboard</span>
    </div>
    <div class="bg-sk-text-primary border border-sk-text-primary border-l-0 px-3 py-2 flex items-center rounded-r-sm">
      <span class="label-mono text-sk-bg">Quiz</span>
    </div>
  </a>

  <!-- Desktop nav -->
  <nav class="hidden md:flex items-center gap-0 pointer-events-auto">
    {#each navItems as item}
      <button
        onclick={() => goTo(item.page)}
        class="px-4 py-2 bg-sk-surface border border-sk-border border-l-0 first:border-l first:rounded-l-sm last:rounded-r-sm
               label-mono transition-colors duration-150
               {$currentPage === item.page ? 'bg-sk-text-primary !text-sk-bg !border-sk-text-primary' : 'hover:border-sk-text-muted'}"
      >
        {item.label}
      </button>
    {/each}

    {#if $profile}
      <div class="ml-3 tag font-mono text-[11px]">
        {$profile.xp || 0} XP
      </div>
    {/if}
  </nav>

  <!-- Mobile menu button -->
  <button
    onclick={() => menuOpen = !menuOpen}
    class="md:hidden pointer-events-auto p-2 bg-sk-surface border border-sk-border rounded-sm transition-colors hover:border-sk-text-muted"
  >
    <svg class="w-5 h-5 text-sk-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      {#if menuOpen}
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12" />
      {:else}
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 6h16M4 12h16M4 18h16" />
      {/if}
    </svg>
  </button>
</header>

<!-- Mobile dropdown -->
{#if menuOpen}
  <div class="fixed top-[72px] right-8 z-50 bg-sk-surface border border-sk-border rounded-sm shadow-sm animate-fade-in md:hidden">
    {#each navItems as item}
      <button
        onclick={() => goTo(item.page)}
        class="w-full text-left px-5 py-3 label-mono border-b border-sk-border last:border-0 transition-colors
               {$currentPage === item.page ? 'bg-sk-text-primary text-sk-bg' : 'hover:bg-sk-surface-hover'}"
      >
        {item.label}
      </button>
    {/each}
  </div>
{/if}
