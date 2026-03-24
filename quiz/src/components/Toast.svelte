<script>
  let { message, type = 'info' } = $props();
</script>

<div class="animate-slide-up bg-sk-surface border border-sk-border rounded-sm px-4 py-3 text-sm text-sk-text-body shadow-sm">
  {message}
</div>
