import { mountApp } from './ui/app.js';
import { loadAlbum } from './core/album.js';
import { createStorage, capacitorBackend } from './core/storage.js';
import { createRng } from './core/rng.js';
import cidades from './data/cidades.json';
import { scheduleNextPackNotice } from './ui/notify.js';

const album = loadAlbum(cidades);
const now = () => (window.__montinhoNow ? window.__montinhoNow() : Date.now());
capacitorBackend().then(backend => mountApp(document.getElementById('app'), {
  album, storage: createStorage(backend), rng: createRng(), now,
  onState: (state, t) => { scheduleNextPackNotice(state, t).catch(() => {}); },
}));
