export const RARITIES = ['comum', 'rara', 'epica', 'lendaria', 'holo'];
export const PACK_TYPES = ['azul', 'prata', 'roxo', 'dourado', 'arcoiris'];

export const CONFIG = {
  slotOdds: { comum: 70, rara: 22, epica: 6, lendaria: 1.7, holo: 0.3 },
  packs: {
    azul: { cards: 3, guaranteed: null },
    prata: { cards: 3, guaranteed: { rara: 75, epica: 18, lendaria: 5.5, holo: 1.5 } },
    roxo: { cards: 4, guaranteed: { epica: 85, lendaria: 12, holo: 3 } },
    dourado: { cards: 5, guaranteed: { lendaria: 95, holo: 5 } },
    arcoiris: { cards: 5, guaranteed: { holo: 100 } },
  },
  dailyPackMix: { azul: 85, prata: 15 },
  arrivalHours: 1,
  maxPending: Infinity,
  streakRewards: { 3: 'roxo', 7: 'dourado', 30: 'arcoiris' },
  streakCycle: 30,
  ansiedadePacks: ['azul', 'prata', 'roxo'],
  welcomePacks: ['azul', 'azul', 'azul', 'prata', 'roxo'],
};
