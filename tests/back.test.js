import { describe, it, expect } from 'vitest';
import { backAction } from '../src/ui/back.js';
describe('botão voltar do Android', () => {
  it('fecha a camada aberta primeiro', () => { expect(backAction({ layer: true, viewAlbum: true, tab: 'colecao' })).toBe('layer'); });
  it('dentro de um álbum volta para a lista da Coleção', () => { expect(backAction({ layer: false, viewAlbum: true, tab: 'colecao' })).toBe('album'); });
  it('em outra aba volta para Coletar', () => { expect(backAction({ layer: false, viewAlbum: false, tab: 'montinho' })).toBe('home'); });
  it('em Coletar minimiza o app', () => { expect(backAction({ layer: false, viewAlbum: false, tab: 'coletar' })).toBe('minimize'); });
});
