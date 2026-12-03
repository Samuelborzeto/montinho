import { ALBUMS, isComplete } from './albums.js';
// Capa do álbum: carta extra que só existe depois de completar o álbum.
export const hasCover = (state, album) => isComplete(state, album);
export const coversToReveal = state => ALBUMS.filter(a => isComplete(state, a) && !(state.coversSeen || []).includes(a.id));
export const markCoverSeen = (state, id) => ({ ...state, coversSeen: [...new Set([...(state.coversSeen || []), id])] });
