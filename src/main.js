import { mountApp } from './ui/app.js';
import { loadAlbum } from './core/album.js';
import { createStorage, capacitorBackend } from './core/storage.js';
import { createRng } from './core/rng.js';
import cidades from './data/cidades.json';
import { scheduleNextPackNotice } from './ui/notify.js';

const album = loadAlbum(cidades);
const now = () => (window.__montinhoNow ? window.__montinhoNow() : Date.now());
const withPreviewSeed = backend => {
  if (!import.meta.env.VITE_PREVIEW) return backend;
  return { ...backend, async get(key) {
    const v = await backend.get(key);
    if (v || key !== 'montinho:state') return v;
    const t = now();
    return JSON.stringify({ v: 1, owned: {}, pile: {}, pending: ['azul', 'azul', 'prata'], stash: ['azul', 'azul', 'prata', 'roxo', 'dourado', 'arcoiris'], clock: { lastArrival: t - 40 * 60000 }, streak: { day: 0, lastDay: null }, ansiedade: { on: false, day: null, count: 0 }, opening: null });
  } };
};
capacitorBackend().then(backend => mountApp(document.getElementById('app'), {
  album, storage: createStorage(withPreviewSeed(backend)), rng: createRng(), now,
  onState: (state, t) => { scheduleNextPackNotice(state, t).catch(() => {}); },
}));
