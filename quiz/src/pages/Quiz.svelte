<script>
  import { onMount, tick } from 'svelte';
  import {
    startSession, submitResponse, sessionActive, sessionLoading,
    currentQuestion, currentIndex, questions, progress
  } from '../lib/stores/quiz.js';
  import { showAchievement } from '../lib/stores/ui.js';
  import { checkAnswer } from '../lib/fuzzyMatch.js';
  import { uploadAudio } from '../lib/audio.js';
  import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
  import { user } from '../lib/stores/auth.js';

  import QuestionCard from '../components/QuestionCard.svelte';
  import VoiceRecorder from '../components/VoiceRecorder.svelte';
  import TypedInput from '../components/TypedInput.svelte';
  import AnswerReveal from '../components/AnswerReveal.svelte';
  import ProgressBar from '../components/ProgressBar.svelte';

  let phase = $state('answering');
  let inputMode = $state('typed');
  let currentRecording = $state(null);
  let typedAnswer = $state('');
  let isCorrect = $state(false);
  let xpEarned = $state(0);
  let startTime = $state(0);

  onMount(() => { startSession(); });

  function handleRecordingComplete(recording) {
    currentRecording = recording;
    inputMode = typedAnswer ? 'both' : 'voice';
  }

  function handleTypedSubmit(value) {
    typedAnswer = value;
    inputMode = currentRecording ? 'both' : 'typed';
    submitAnswer();
  }

  async function submitAnswer() {
    const question = $currentQuestion;
    if (!question) return;

    const correct = typedAnswer ? checkAnswer(typedAnswer, question.answer, question.answer_alts) : false;
    isCorrect = correct;

    let audioPath = null;
    if (currentRecording && isSupabaseConfigured() && $user) {
      audioPath = await uploadAudio(supabase, $user.id, question.id, currentRecording.blob);
    }

    const response = await submitResponse({
      typed_text: typedAnswer || null,
      audio_path: audioPath,
      input_mode: inputMode,
      is_correct: correct,
      response_ms: Date.now() - startTime,
      audio_duration_ms: currentRecording?.duration || null,
      audio_sample_rate: currentRecording?.quality?.sample_rate || null,
      audio_clipped: currentRecording?.quality?.clipped || null,
      snr_estimate: currentRecording?.quality?.snr_estimate || null
    });

    xpEarned = response.xp_earned || 0;
    if (response.achievements_unlocked?.length) {
      for (const a of response.achievements_unlocked) showAchievement(a);
    }
    phase = 'reveal';
  }

  function handleVoiceSubmit() {
    if (currentRecording && !typedAnswer) {
      isCorrect = false;
      submitAnswer();
    }
  }

  async function handleNext() {
    phase = 'answering';
    currentRecording = null;
    typedAnswer = '';
    isCorrect = false;
    xpEarned = 0;
    startTime = Date.now();
    await tick();
  }

  $effect(() => {
    if ($sessionActive && $currentQuestion) startTime = Date.now();
  });
</script>

<div class="max-w-content mx-auto py-8">
  {#if $sessionLoading}
    <div class="flex flex-col items-center justify-center h-[50vh] gap-4">
      <div class="w-6 h-6 border border-sk-text-muted border-t-sk-text-primary rounded-full animate-spin"></div>
      <p class="label-mono">Quiz wird gladä</p>
    </div>
  {:else if $currentQuestion}
    <div class="mb-6">
      <ProgressBar current={$progress.current} total={$progress.total} />
    </div>

    {#if phase === 'answering'}
      <div class="mb-6">
        <QuestionCard question={$currentQuestion} number={$progress.current} total={$progress.total} />
      </div>

      <div class="space-y-5">
        <!-- Mode tabs -->
        <div class="flex gap-0 border border-sk-border rounded-sm overflow-hidden w-fit mx-auto">
          <button
            onclick={() => inputMode = 'typed'}
            class="px-5 py-2 text-xs font-mono uppercase tracking-wider transition-colors
                   {inputMode === 'typed' || inputMode === 'both' ? 'bg-sk-text-primary text-sk-bg' : 'bg-sk-surface text-sk-text-muted hover:bg-sk-surface-hover'}"
          >
            Tipe
          </button>
          <button
            onclick={() => inputMode = 'voice'}
            class="px-5 py-2 text-xs font-mono uppercase tracking-wider border-l border-sk-border transition-colors
                   {inputMode === 'voice' || inputMode === 'both' ? 'bg-sk-text-primary text-sk-bg' : 'bg-sk-surface text-sk-text-muted hover:bg-sk-surface-hover'}"
          >
            Rede
          </button>
        </div>

        {#if inputMode === 'typed' || inputMode === 'both'}
          <TypedInput onSubmit={handleTypedSubmit} placeholder="Dini Antwort uf Schwizerdütsch..." />
        {/if}

        {#if inputMode === 'voice' || inputMode === 'both'}
          <VoiceRecorder onRecordingComplete={handleRecordingComplete} />
          {#if currentRecording && !typedAnswer}
            <div class="text-center">
              <button onclick={handleVoiceSubmit} class="btn-primary">Antwort abschicke</button>
            </div>
          {/if}
        {/if}
      </div>

    {:else if phase === 'reveal'}
      <AnswerReveal question={$currentQuestion} {isCorrect} {xpEarned} onNext={handleNext} />
    {/if}
  {:else}
    <div class="text-center py-20">
      <p class="text-sk-text-muted text-sm">Kei Frage gfunde.</p>
      <button onclick={() => startSession()} class="btn-secondary mt-4 text-sm">Nomal lade</button>
    </div>
  {/if}
</div>
