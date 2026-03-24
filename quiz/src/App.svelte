<script>
  import { onMount } from 'svelte';
  import { currentPage, onboardingComplete, consentGiven, achievementToast, toasts } from './lib/stores/ui.js';
  import { initAuth, user, authLoading, profile } from './lib/stores/auth.js';
  import { sessionActive, sessionComplete } from './lib/stores/quiz.js';

  import Navigation from './components/Navigation.svelte';
  import Home from './pages/Home.svelte';
  import Quiz from './pages/Quiz.svelte';
  import QuizResult from './pages/QuizResult.svelte';
  import LeaderboardPage from './pages/LeaderboardPage.svelte';
  import ProfilePage from './pages/ProfilePage.svelte';
  import About from './pages/About.svelte';
  import Privacy from './pages/Privacy.svelte';
  import OnboardingFlow from './components/OnboardingFlow.svelte';
  import AchievementToast from './components/AchievementToast.svelte';
  import Toast from './components/Toast.svelte';

  let showOnboarding = false;

  onMount(async () => {
    await initAuth();

    window.addEventListener('popstate', (e) => {
      if (e.state?.page) {
        currentPage.set(e.state.page);
      }
    });

    const path = window.location.pathname.replace('/quiz/', '').replace('/quiz', '');
    if (path && path !== '/') {
      currentPage.set(path);
    }
  });

  function handleStartQuiz() {
    if (!$consentGiven || !$onboardingComplete) {
      showOnboarding = true;
    } else {
      currentPage.set('quiz');
    }
  }

  function handleOnboardingComplete() {
    showOnboarding = false;
    currentPage.set('quiz');
  }
</script>

<div class="min-h-screen flex flex-col bg-sk-bg">
  <Navigation />

  <main class="flex-1 mt-[90px] px-6 max-w-wide mx-auto w-full">
    {#if $authLoading}
      <div class="flex items-center justify-center h-[60vh]">
        <div class="w-6 h-6 border border-sk-text-muted border-t-sk-text-primary rounded-full animate-spin"></div>
      </div>
    {:else if showOnboarding}
      <OnboardingFlow onComplete={handleOnboardingComplete} />
    {:else if $currentPage === 'home'}
      <Home onStartQuiz={handleStartQuiz} />
    {:else if $currentPage === 'quiz'}
      {#if $sessionComplete}
        <QuizResult />
      {:else}
        <Quiz />
      {/if}
    {:else if $currentPage === 'leaderboard'}
      <LeaderboardPage />
    {:else if $currentPage === 'profile'}
      <ProfilePage />
    {:else if $currentPage === 'about'}
      <About />
    {:else if $currentPage === 'datenschutz'}
      <Privacy />
    {:else}
      <Home onStartQuiz={handleStartQuiz} />
    {/if}
  </main>

  {#if $achievementToast}
    <AchievementToast achievement={$achievementToast} />
  {/if}

  <div class="fixed bottom-6 right-6 flex flex-col gap-2 z-50">
    {#each $toasts as toast (toast.id)}
      <Toast message={toast.message} type={toast.type} />
    {/each}
  </div>
</div>
