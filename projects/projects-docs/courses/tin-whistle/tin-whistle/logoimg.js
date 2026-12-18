// Logo personalizada: imagem (SVG ou PNG) -> máscara -> contornos -> polígonos em mm (u à direita, v para cima).
(function (root) {
  // máscara binária a partir de ImageData (RGBA). invert troca tinta e fundo.
  function maskFrom(img, invert) {
    const { data, width: w, height: h } = img, n = w * h;
    let transp = 0;
    for (let i = 0; i < n; i++) if (data[4 * i + 3] < 250) transp++;
    const useAlpha = transp > n * 0.02;
    const m = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const a = data[4 * i + 3];
      let ink;
      if (useAlpha) ink = a > 128;
      else { const l = 0.299 * data[4 * i] + 0.587 * data[4 * i + 1] + 0.114 * data[4 * i + 2]; ink = l < 128; }
      m[i] = (invert ? !ink : ink) ? 1 : 0;
    }
    return { m, w, h, useAlpha };
  }

  // contornos por "crack following": interior sempre à direita do sentido (y para baixo na tela)
  function traceLoops(m, w, h) {
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : m[y * w + x];
    const W1 = w + 1;
    const out = new Map();   // vértice -> arestas [x1,y1]
    const add = (x0, y0, x1, y1) => { const k = y0 * W1 + x0; let l = out.get(k); if (!l) { l = []; out.set(k, l); } l.push([x1, y1, false]); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!m[y * w + x]) continue;
      if (!at(x, y - 1)) add(x, y, x + 1, y);
      if (!at(x + 1, y)) add(x + 1, y, x + 1, y + 1);
      if (!at(x, y + 1)) add(x + 1, y + 1, x, y + 1);
      if (!at(x - 1, y)) add(x, y + 1, x, y);
    }
    const loops = [];
    for (const [k, list] of out) {
      for (const e0 of list) {
        if (e0[2]) continue;
        const sx = k % W1, sy = (k - sx) / W1;
        const pts = [[sx, sy]];
        let cx = sx, cy = sy, e = e0, guard = 0;
        for (;;) {
          e[2] = true;
          const nx = e[0], ny = e[1];
          const dx = nx - cx, dy = ny - cy;
          cx = nx; cy = ny;
          if (cx === sx && cy === sy) break;
          pts.push([cx, cy]);
          const cand = (out.get(cy * W1 + cx) || []).filter(q => !q[2]);
          if (!cand.length) break;
          if (cand.length === 1) e = cand[0];
          else { // diagonal: prefere virar à direita (mantém as peças separadas)
            let best = cand[0], bs = -9;
            cand.forEach(q => { const ex = q[0] - cx, ey = q[1] - cy; const cr = dx * ey - dy * ex; if (cr > bs) { bs = cr; best = q; } });
            e = best;
          }
          if (++guard > 4e6) break;
        }
        if (pts.length >= 4) loops.push(pts);
      }
    }
    return loops;
  }

  const area2 = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s; };

  function smooth(p, passes) {
    let q = p;
    for (let k = 0; k < passes; k++) {
      const n = q.length, r = new Array(n);
      for (let i = 0; i < n; i++) {
        const a = q[(i + n - 2) % n], b = q[(i + n - 1) % n], c = q[i], d = q[(i + 1) % n], e = q[(i + 2) % n];
        r[i] = [(a[0] + 2 * b[0] + 3 * c[0] + 2 * d[0] + e[0]) / 9, (a[1] + 2 * b[1] + 3 * c[1] + 2 * d[1] + e[1]) / 9];
      }
      q = r;
    }
    return q;
  }
  function dp(pts, eps) {      // Douglas-Peucker em laço fechado
    const n = pts.length; if (n < 8) return pts;
    // divide no ponto mais distante do primeiro
    let far = 0, fd = -1; for (let i = 1; i < n; i++) { const d = (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2; if (d > fd) { fd = d; far = i; } }
    const seg = (a, b) => {
      const A = pts[a], B = pts[b % n], keep = [];
      let md = -1, mi = -1; const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1e-9;
      for (let i = a + 1; i < b; i++) { const P = pts[i % n]; const d = Math.abs((P[0] - A[0]) * dy - (P[1] - A[1]) * dx) / L; if (d > md) { md = d; mi = i; } }
      if (md > eps) return seg(a, mi).concat(seg(mi, b));
      return [a];
    };
    const idx = seg(0, far).concat(seg(far, n)); return idx.map(i => pts[i % n]);
  }

  // polígonos em mm. loops em pixels (y para baixo). R = raio do círculo que contém a logo.
  function toPolys(loops, R, pxEps) {
    if (!loops.length) return { outers: [], holes: [], minStroke: 0, area: 0 };
    let sm = loops.map(l => smooth(l, 2));
    let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
    // caixa só dos contornos externos
    const sg = area2(loops[0]);
    sm.forEach((p, i) => { if (Math.sign(area2(loops[i])) !== Math.sign(area2(loops.reduce((a, b) => Math.abs(area2(a)) > Math.abs(area2(b)) ? a : b)))) return; p.forEach(q => { minx = Math.min(minx, q[0]); maxx = Math.max(maxx, q[0]); miny = Math.min(miny, q[1]); maxy = Math.max(maxy, q[1]); }); });
    const cx = (minx + maxx) / 2, cy = (miny + maxy) / 2;
    let far = 0; sm.forEach(p => p.forEach(q => { far = Math.max(far, Math.hypot(q[0] - cx, q[1] - cy)); }));
    const sc = R / far;
    const big = loops.reduce((a, b) => Math.abs(area2(a)) > Math.abs(area2(b)) ? a : b);
    const outerSign = Math.sign(area2(big));
    let eps = pxEps || 0.6, res;
    for (let t = 0; t < 6; t++) {
      res = sm.map((p, i) => ({ pts: dp(p, eps).map(q => [(q[0] - cx) * sc, -(q[1] - cy) * sc]), hole: Math.sign(area2(loops[i])) !== outerSign }));
      if (res.reduce((s, r) => s + r.pts.length, 0) <= 700) break;
      eps *= 1.6;
    }
    res = res.filter(r => r.pts.length >= 3 && Math.abs(area2(r.pts)) / 2 > 0.01);
    const outers = res.filter(r => !r.hole).map(r => r.pts), holes = res.filter(r => r.hole).map(r => r.pts);
    // tinta e perímetro para estimar a espessura média do traço
    let A = 0, Pm = 0;
    outers.forEach(p => { A += Math.abs(area2(p)) / 2; });
    holes.forEach(p => { A -= Math.abs(area2(p)) / 2; });
    res.forEach(r => { for (let i = 0; i < r.pts.length; i++) { const a = r.pts[i], b = r.pts[(i + 1) % r.pts.length]; Pm += Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    return { outers, holes, minStroke: Pm ? 2 * A / Pm : 0, area: A, scale: sc };
  }

  root.LogoImg = { maskFrom, traceLoops, toPolys };
  if (typeof module !== 'undefined') module.exports = root.LogoImg;
})(typeof window !== 'undefined' ? window : globalThis);
