import { writable } from 'svelte/store';

export const currentPage = writable('home');
export const showOnboarding = writable(false);
export const toasts = writable([]);
export const achievementToast = writable(null);

// Onboarding state
export const onboardingComplete = writable(
  typeof localStorage !== 'undefined' && localStorage.getItem('quiz_onboarded') === 'true'
);

export const consentGiven = writable(
  typeof localStorage !== 'undefined' && localStorage.getItem('quiz_consent') === 'true'
);

export function completeOnboarding() {
  onboardingComplete.set(true);
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('quiz_onboarded', 'true');
  }
}

export function giveConsent() {
  consentGiven.set(true);
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('quiz_consent', 'true');
  }
}

export function showAchievement(achievement) {
  achievementToast.set(achievement);
  setTimeout(() => achievementToast.set(null), 4000);
}

export function addToast(message, type = 'info') {
  const id = crypto.randomUUID();
  toasts.update((t) => [...t, { id, message, type }]);
  setTimeout(() => {
    toasts.update((t) => t.filter((toast) => toast.id !== id));
  }, 3000);
}

export function navigate(page) {
  currentPage.set(page);
  window.history.pushState({ page }, '', `/quiz/${page === 'home' ? '' : page}`);
}
