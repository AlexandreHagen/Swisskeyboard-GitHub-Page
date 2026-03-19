<script>
  let { achievement } = $props();
</script>

<div class="fixed top-[88px] left-1/2 -translate-x-1/2 z-50 animate-slide-up">
  <div class="bg-sk-surface border border-sk-border rounded-md px-6 py-4 flex items-center gap-4 shadow-sm">
    <span class="text-2xl">{achievement.icon}</span>
    <div>
      <div class="label-mono">Achievement</div>
      <div class="text-sm font-bold text-sk-text-primary">{achievement.title_de}</div>
      {#if achievement.xp_reward}
        <div class="label-mono mt-0.5">+{achievement.xp_reward} XP</div>
      {/if}
    </div>
  </div>
</div>
