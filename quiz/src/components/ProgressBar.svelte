<script>
  let { current, total } = $props();
  let percent = $derived(Math.round((current / total) * 100));
</script>

<div class="w-full">
  <div class="flex justify-between items-center mb-1.5">
    <span class="label-mono">Frag {current} vo {total}</span>
    <span class="font-mono text-[10px] text-sk-text-faint">{percent}%</span>
  </div>
  <div class="w-full h-[3px] bg-sk-border rounded-full overflow-hidden">
    <div
      class="h-full bg-sk-text-primary rounded-full transition-all duration-500"
      style="width: {percent}%"
    ></div>
  </div>
</div>
