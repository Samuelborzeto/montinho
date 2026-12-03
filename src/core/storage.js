import { newState } from './state.js';

const KEY = 'montinho:state';

export function createStorage(backend) {
  return {
    async load(now) {
      const raw = await backend.get(KEY);
      if (!raw) return newState(now);
      let s;
      try { s = JSON.parse(raw); } catch { return newState(now); }
      if (!s || s.v !== 1) { await backend.set(KEY + ':bak', raw); return newState(now); }
      return s;
    },
    async save(state) { await backend.set(KEY, JSON.stringify(state)); },
  };
}

export async function capacitorBackend() {
  const { Capacitor } = await import('@capacitor/core');
  if (Capacitor.isNativePlatform()) {
    const { Preferences } = await import('@capacitor/preferences');
    return {
      get: async key => (await Preferences.get({ key })).value,
      set: async (key, value) => { await Preferences.set({ key, value }); },
    };
  }
  return {
    get: async key => { try { return localStorage.getItem(key); } catch { return null; } },
    set: async (key, value) => { try { localStorage.setItem(key, value); } catch {} },
  };
}
