export const RARITIES = ['comum', 'rara', 'epica', 'lendaria', 'holo'];
export const PACK_TYPES = ['azul', 'prata', 'roxo', 'dourado', 'prisma', 'arcoiris'];

export const CONFIG = {
  slotOdds: { comum: 70, rara: 22, epica: 6, lendaria: 1.85, holo: 0.15 },
  packs: {
    azul: { cards: 3, guaranteed: null },
    prata: { cards: 3, guaranteed: { rara: 75, epica: 18, lendaria: 6.25, holo: 0.75 } },
    roxo: { cards: 4, guaranteed: { epica: 85, lendaria: 13.5, holo: 1.5 } },
    dourado: { cards: 5, guaranteed: { lendaria: 97.5, holo: 2.5 } },
    // sem garantia: mais cartas, quase todas comuns, e holo um pouco mais fácil que nos outros (≈6% por pack)
    prisma: { cards: 8, slotOdds: { comum: 75, rara: 20, epica: 3.5, lendaria: 0.9, holo: 0.6 }, guaranteed: { rara: 80, epica: 14, lendaria: 4, holo: 2 } },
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
