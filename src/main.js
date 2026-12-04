import { mountApp } from './ui/app.js';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { createStorage, capacitorBackend } from './core/storage.js';
import { createRng } from './core/rng.js';
import { ALBUMS } from './core/albums.js';
import { scheduleNextPackNotice } from './ui/notify.js';

const now = () => (window.__montinhoNow ? window.__montinhoNow() : Date.now());
const withPreviewSeed = backend => {
  if (!import.meta.env.VITE_PREVIEW) return backend;
  return { ...backend, async get(key) {
    const v = await backend.get(key);
    if (v || key !== 'montinho:state') return v;
    const t = now();
    const owned = Object.fromEntries(ALBUMS[0].cards.filter((c, i) => i % 9 !== 4 && i % 7 !== 3).map(c => [c.id, 1]));
    return JSON.stringify({ v: 1, owned, achieved: ['cidades:album10', 'cidades:album20', 'cidades:metade'], stats: { packs: { azul: 31, prata: 9, roxo: 4, dourado: 2, arcoiris: 1 }, cards: { comum: 70, rara: 31, epica: 12, lendaria: 4, holo: 2 }, modo: 14, dryLegend: 23, dryHolo: 61 }, watch: ['cid-004', 'cid-005', 'cid-001'], got: { 'cid-001': { at: t - 3 * 864e5, pack: 'arcoiris', serial: 2 }, 'cid-003': { at: t - 864e5, pack: 'prata' } }, logSince: t - 2 * 864e5, coins: 180, pile: Object.fromEntries(ALBUMS[0].cards.slice(0, 40).map((c, i) => [c.id, { dup: 1 + (i % 4), modo: 0 }])), pending: ['azul', 'azul', 'prata'], stash: ['azul', 'azul', 'prata', 'roxo', 'dourado', 'prisma'], clock: { lastArrival: t - 40 * 60000 }, streak: { day: 0, lastDay: null }, ansiedade: { on: false, day: null, count: 0 }, opening: null });
  } };
};
capacitorBackend().then(backend => mountApp(document.getElementById('app'), {
  storage: createStorage(withPreviewSeed(backend)), rng: createRng(), now,
  onState: (state, t) => { scheduleNextPackNotice(state, t).catch(() => {}); },
})).then(ctx => {
  // botão voltar do Android: volta um nível; só em Coletar manda o app para o fundo
  if (Capacitor.isNativePlatform()) App.addListener('backButton', () => { if (!ctx.back()) App.minimizeApp(); });
});
