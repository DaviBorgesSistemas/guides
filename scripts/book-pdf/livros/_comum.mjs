// Utilitários de SVG compartilhados pelas configurações dos livros.
export const box = (x, y, w, h, fill, r = 2.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
export const label = (x, y, t, fill = '#fff', size = 4.6) => `<text x="${x}" y="${y}" font-family="Consolas,monospace" font-size="${size}" fill="${fill}" text-anchor="middle">${t}</text>`;
export const tag = (x, y, w, t, fill, tc = '#fff') => box(x, y, w, 9, fill) + label(x + w / 2, y + 6.2, t, tc);
export const cover = (inner) => `<svg viewBox="0 0 160 112" width="150mm" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
export const motif = (map) => (key) => `<svg viewBox="0 0 160 70" width="110mm" xmlns="http://www.w3.org/2000/svg">${map[key] || ''}</svg>`;
// list: [key, 'Parte N', título, descrição, [arquivos]]; numera os capítulos em sequência
export const parts = (list) => list.map(([key, num, title, desc, files], i, a) => {
  let n = a.slice(0, i).reduce((s, p) => s + p[4].length, 0);
  return { key, num, title, desc, files: files.map((f) => [f, 'Capítulo ' + ++n]) };
});
export const gradient = (a, b, c) => `linear-gradient(160deg, ${a} 0%, ${b} 55%, ${c} 100%)`;
