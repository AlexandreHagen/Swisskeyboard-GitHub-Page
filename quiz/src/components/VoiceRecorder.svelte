<script>
  import { AudioRecorder } from '../lib/audio.js';
  import { onMount, onDestroy } from 'svelte';

  let { onRecordingComplete, disabled = false } = $props();

  let recorder = $state(null);
  let recorderState = $state('IDLE');
  let levels = $state({ rms: 0, peak: 0, bars: 0 });
  let duration = $state(0);
  let durationInterval = $state(null);
  let playbackUrl = $state(null);
  let playbackAudio = $state(null);

  onMount(() => {
    recorder = new AudioRecorder();
    recorder.onStateChange = (state) => {
      recorderState = state;
      if (state === 'SUCCESS') {
        const recording = recorder.getRecording();
        playbackUrl = recording.url;
        onRecordingComplete?.(recording);
      }
    };
    recorder.onLevelUpdate = (l) => { levels = l; };
  });

  onDestroy(() => {
    clearInterval(durationInterval);
    recorder?.destroy();
    if (playbackAudio) playbackAudio.pause();
  });

  function toggleRecording() {
    if (recorderState === 'RECORDING') {
      stopRecording();
    } else {
      startRecording();
    }
  }

  function startRecording() {
    duration = 0;
    playbackUrl = null;
    recorder.start();
    durationInterval = setInterval(() => { duration += 0.1; }, 100);
  }

  function stopRecording() {
    clearInterval(durationInterval);
    recorder.stop();
  }

  function retryRecording() {
    recorderState = 'IDLE';
    playbackUrl = null;
    duration = 0;
  }

  function playback() {
    if (!playbackUrl) return;
    if (playbackAudio) playbackAudio.pause();
    playbackAudio = new Audio(playbackUrl);
    playbackAudio.play();
  }

  function formatDuration(s) {
    return `${Math.floor(s)}.${Math.floor((s % 1) * 10)}s`;
  }
</script>

<div class="flex flex-col items-center gap-4">
  <!-- Record button — monochrome circle -->
  <button
    onclick={toggleRecording}
    disabled={disabled || recorderState === 'PROCESSING'}
    class="relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-150 border-2
           {recorderState === 'RECORDING'
             ? 'bg-sk-text-primary border-sk-text-primary'
             : recorderState === 'SUCCESS'
               ? 'bg-sk-surface border-sk-text-primary'
               : recorderState === 'RETRY'
                 ? 'bg-sk-surface border-sk-text-muted'
                 : 'bg-sk-surface border-sk-border hover:border-sk-text-muted'}
           disabled:opacity-40"
  >
    {#if recorderState === 'RECORDING'}
      <div class="w-5 h-5 bg-sk-bg rounded-sm"></div>
    {:else if recorderState === 'PROCESSING'}
      <div class="w-5 h-5 border border-sk-text-muted border-t-sk-text-primary rounded-full animate-spin"></div>
    {:else if recorderState === 'SUCCESS'}
      <svg class="w-6 h-6 text-sk-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
      </svg>
    {:else}
      <svg class="w-6 h-6 text-sk-text-body" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
        <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
      </svg>
    {/if}

    {#if recorderState === 'RECORDING'}
      <div class="absolute inset-0 rounded-full border border-sk-text-primary animate-ping opacity-10"></div>
    {/if}
  </button>

  <!-- State label -->
  <div class="text-xs font-mono text-center">
    {#if recorderState === 'IDLE'}
      <span class="text-sk-text-muted">Drück zum Rede</span>
    {:else if recorderState === 'RECORDING'}
      <span class="text-sk-text-primary font-semibold">{formatDuration(duration)}</span>
    {:else if recorderState === 'PROCESSING'}
      <span class="text-sk-text-muted">Verarbeite...</span>
    {:else if recorderState === 'SUCCESS'}
      <span class="text-sk-text-primary">Ufgnoh</span>
    {:else if recorderState === 'RETRY'}
      <span class="text-sk-text-muted">{recorder?.lastError || 'Nomal probiere'}</span>
    {:else if recorderState === 'ERROR'}
      <span class="text-sk-text-muted">Mikrofon-Fehler</span>
    {/if}
  </div>

  <!-- VU meter -->
  {#if recorderState === 'RECORDING'}
    <div class="flex items-end gap-1 h-6">
      {#each Array(5) as _, i}
        <div
          class="vu-bar {i < levels.bars ? 'opacity-100' : 'opacity-15'}"
          style="height: {i < levels.bars ? Math.max(6, levels.rms * 80 * (1 + i * 0.3)) : 6}px"
        ></div>
      {/each}
    </div>
  {/if}

  <!-- Playback & retry -->
  {#if recorderState === 'SUCCESS' && playbackUrl}
    <div class="flex gap-2">
      <button onclick={playback} class="btn-secondary text-xs py-1.5 px-3">Lose</button>
      <button onclick={retryRecording} class="btn-secondary text-xs py-1.5 px-3">Nomal</button>
    </div>
  {/if}

  {#if recorderState === 'RETRY'}
    <button onclick={retryRecording} class="btn-secondary text-xs py-1.5 px-3">Nomal probiere</button>
  {/if}
</div>
