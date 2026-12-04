export const RARITIES = ['comum', 'rara', 'epica', 'lendaria', 'holo'];
export const PACK_TYPES = ['azul', 'prata', 'roxo', 'dourado', 'prisma', 'arcoiris'];

export const CONFIG = {
  slotOdds: { comum: 70, rara: 22, epica: 6, lendaria: 1.85, holo: 0.15 },
  packs: {
    azul: { cards: 3, guaranteed: null },
    prata: { cards: 3, guaranteed: { rara: 75, epica: 18, lendaria: 6.25, holo: 0.75 } },
    roxo: { cards: 4, guaranteed: { epica: 85, lendaria: 13.5, holo: 1.5 } },
    dourado: { cards: 5, guaranteed: { lendaria: 97.5, holo: 2.5 } },
    // o melhor pack: 8 cartas, todas as raridades acima do normal e a última pelo menos lendária (holo ≈7% por pack, sem garantia)
    prisma: { cards: 8, slotOdds: { comum: 64, rara: 25, epica: 8, lendaria: 2.4, holo: 0.6 }, guaranteed: { lendaria: 97, holo: 3 } },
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
