import { CONFIG } from '../core/config.js';

const ID = 1;
let asked = false;

export async function scheduleNextPackNotice(state, now) {
  const { Capacitor } = await import('@capacitor/core');
  if (!Capacitor.isNativePlatform()) return;
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  let perm = (await LocalNotifications.checkPermissions()).display;
  if (perm === 'prompt' && !asked && state.streak.lastDay) { asked = true; perm = (await LocalNotifications.requestPermissions()).display; }
  await LocalNotifications.cancel({ notifications: [{ id: ID }] });
  if (perm !== 'granted' || state.pending.length >= CONFIG.maxPending) return;
  const at = state.clock.lastArrival + CONFIG.arrivalHours * 3600e3;
  if (at <= now) return;
  await LocalNotifications.schedule({ notifications: [{ id: ID, title: 'Montinho', body: 'Chegou pack novo', schedule: { at: new Date(at), allowWhileIdle: true } }] });
}
