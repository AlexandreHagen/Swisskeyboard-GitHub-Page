<script>
  let { onSubmit, disabled = false, placeholder = 'Dini Antwort...' } = $props();

  let value = $state('');

  function handleKeydown(e) {
    if (e.key === 'Enter' && value.trim()) {
      onSubmit?.(value.trim());
    }
  }

  function handleSubmit() {
    if (value.trim()) {
      onSubmit?.(value.trim());
    }
  }

  export function clear() { value = ''; }
  export function getValue() { return value.trim(); }
</script>

<div class="w-full">
  <div class="flex gap-0">
    <input
      type="text" bind:value onkeydown={handleKeydown} {disabled} {placeholder}
      class="input-field flex-1 !rounded-r-none !border-r-0"
      maxlength="200" autocomplete="off" autocapitalize="off" spellcheck="false"
    />
    <button
      onclick={handleSubmit}
      disabled={disabled || !value.trim()}
      class="btn-primary px-5 shrink-0 !rounded-l-none"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
      </svg>
    </button>
  </div>
  <p class="text-[10px] text-sk-text-faint mt-1 text-right font-mono">{value.length}/200</p>
</div>
