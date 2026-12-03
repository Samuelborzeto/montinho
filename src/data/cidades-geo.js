// Coordenadas aproximadas (lat, lon) de cada lugar do álbum Cidades, para o mapa.
export const PLACES = {
  'Agra, Índia': [27.18, 78.04], 'Cusco, Peru': [-13.16, -72.55], 'Paris, França': [48.86, 2.35], 'Roma, Itália': [41.89, 12.49],
  'Pequim, China': [39.9, 116.4], 'Gizé, Egito': [29.98, 31.13], 'Rio de Janeiro, Brasil': [-22.91, -43.2], 'Nova York, EUA': [40.71, -74.0],
  'Barcelona, Espanha': [41.39, 2.17], 'Sydney, Austrália': [-33.86, 151.21], "Ma'an, Jordânia": [30.33, 35.44], 'Siem Reap, Camboja': [13.41, 103.87],
  'Atenas, Grécia': [37.97, 23.73], 'Dubai, Emirados Árabes': [25.2, 55.27], 'Foz do Iguaçu, Brasil': [-25.69, -54.44], 'Iucatã, México': [20.68, -88.57],
  'Salvador, Brasil': [-12.97, -38.51], 'Londres, Reino Unido': [51.5, -0.12], 'São Francisco, EUA': [37.77, -122.42], 'Pisa, Itália': [43.72, 10.4],
  'Moscou, Rússia': [55.75, 37.62], 'Berlim, Alemanha': [52.52, 13.4], 'Vaticano': [41.9, 12.45], 'Granada, Espanha': [37.18, -3.6],
  'Baviera, Alemanha': [47.56, 10.75], 'Manaus, Brasil': [-3.12, -60.02], 'Brasília, Brasil': [-15.79, -47.88], 'Singapura': [1.28, 103.86],
  'Lisboa, Portugal': [38.72, -9.14], 'Shizuoka, Japão': [35.36, 138.73], 'São Paulo, Brasil': [-23.55, -46.63], 'Belém, Brasil': [-1.46, -48.5],
  'Florianópolis, Brasil': [-27.6, -48.55], 'Curitiba, Brasil': [-25.43, -49.27], 'Belo Horizonte, Brasil': [-19.92, -43.94], 'Minas Gerais, Brasil': [-20.39, -43.5],
  'Pernambuco, Brasil': [-8.01, -34.86], 'Porto Alegre, Brasil': [-30.03, -51.23], 'Madri, Espanha': [40.42, -3.7], 'Veneza, Itália': [45.44, 12.32],
  'Praga, Tchéquia': [50.08, 14.42], 'Bruxelas, Bélgica': [50.85, 4.35], 'Copenhague, Dinamarca': [55.68, 12.57], 'Los Angeles, EUA': [34.1, -118.33],
  'Seattle, EUA': [47.62, -122.35], 'Toronto, Canadá': [43.65, -79.38], 'Buenos Aires, Argentina': [-34.6, -58.38], 'Cidade do México, México': [19.43, -99.13],
  'Istambul, Turquia': [41.01, 28.98],
};
// lugares que não batem com o texto do card
export const BY_CARD = { 'cid-055': ['Paraty, Brasil', [-23.22, -44.72]], 'cid-054': ['Ouro Preto, Brasil', [-20.39, -43.5]], 'cid-056': ['Olinda, Brasil', [-8.01, -34.86]], 'cid-016': ['Chichén Itzá, México', [20.68, -88.57]], 'cid-029': ['Füssen, Alemanha', [47.56, 10.75]], 'cid-036': ['Monte Fuji, Japão', [35.36, 138.73]], 'cid-011': ['Petra, Jordânia', [30.33, 35.44]] };

export function geoGroups(cards) {
  const groups = new Map();
  for (const c of cards) {
    const [label, ll] = BY_CARD[c.id] || [c.place, PLACES[c.place]];
    if (!ll) continue;
    const k = label;
    if (!groups.has(k)) groups.set(k, { label, lat: ll[0], lon: ll[1], cards: [] });
    groups.get(k).cards.push(c);
  }
  return [...groups.values()];
}
