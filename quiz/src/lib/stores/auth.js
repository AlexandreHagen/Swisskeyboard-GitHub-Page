import { writable, derived } from 'svelte/store';
import { supabase, isSupabaseConfigured } from '../supabase.js';

export const user = writable(null);
export const profile = writable(null);
export const authLoading = writable(true);
export const isLoggedIn = derived(user, ($user) => $user !== null);

// Initialize auth state
export async function initAuth() {
  if (!isSupabaseConfigured()) {
    authLoading.set(false);
    return;
  }

  const { data: { session } } = await supabase.auth.getSession();
  if (session?.user) {
    user.set(session.user);
    await loadProfile(session.user.id);
  }
  authLoading.set(false);

  supabase.auth.onAuthStateChange(async (_event, session) => {
    user.set(session?.user ?? null);
    if (session?.user) {
      await loadProfile(session.user.id);
    } else {
      profile.set(null);
    }
  });
}

async function loadProfile(userId) {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  profile.set(data);
}

export async function signInWithGoogle() {
  return supabase.auth.signInWithOAuth({ provider: 'google' });
}

export async function signInAnonymously() {
  return supabase.auth.signInAnonymously();
}

export async function signOut() {
  await supabase.auth.signOut();
  user.set(null);
  profile.set(null);
}

export async function createProfile(displayName, dialect, canton) {
  const currentUser = await new Promise((resolve) => {
    const unsub = user.subscribe((u) => { resolve(u); unsub(); });
  });
  if (!currentUser) return null;

  const { data, error } = await supabase
    .from('profiles')
    .upsert({
      id: currentUser.id,
      display_name: displayName,
      dialect,
      canton
    })
    .select()
    .single();

  if (!error) profile.set(data);
  return { data, error };
}

export async function updateProfile(updates) {
  const currentUser = await new Promise((resolve) => {
    const unsub = user.subscribe((u) => { resolve(u); unsub(); });
  });
  if (!currentUser) return null;

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', currentUser.id)
    .select()
    .single();

  if (!error) profile.set(data);
  return { data, error };
}
