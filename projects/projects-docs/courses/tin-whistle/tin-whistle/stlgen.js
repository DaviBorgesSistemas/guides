// ===== Gerador de peças 3D (STL) =====
// Cabeça e bocal: malhas do Qwistle V1.0 (Lindstruments, CC BY-SA), escaladas pelo diâmetro do tubo.
// Corpo, anéis: geometria própria, com os mesmos encaixes. Eixo = Z (boca para cima), frente = +Y. Unidades em mm.
(function (root) {
  const J = root.jscadModeling || (typeof require !== 'undefined' ? require('@jscad/modeling') : null);
  const { polygon, cylinder, cuboid } = J.primitives;
  const { extrudeRotate } = J.extrusions;
  const { union, subtract } = J.booleans;
  const { translate, rotateX, rotateY, rotateZ } = J.transforms;
  const { toPolygons } = J.geometries.geom3;

  function ccw(pts) {
    let a = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
      a += x1 * y2 - x2 * y1;
    }
    return a < 0 ? pts.slice().reverse() : pts;
  }
  function revolve(pts, seg) { return extrudeRotate({ segments: seg }, polygon({ points: ccw(pts) })); }
  function cylY(r, y0, y1, z, seg) {
    const c = cylinder({ radius: r, height: y1 - y0, center: [0, 0, 0], segments: seg });
    return translate([0, (y0 + y1) / 2, z], rotateX(-Math.PI / 2, c));
  }


  // ---- chaves (alavancas) ----
  const KEY = { axle: 2.0, holeD: 2.4, earT: 3.0, gap: 6.6, earW: 8, arm: 6, T: 4.6, blk: 6.4, pad: 1.5, btnR: 6.5, base: 5.0, lvl: 8.0 };
  // dp: distância do eixo ao centro do furo (eixo fica do lado do pé, o botão do lado da cabeça)
  function keyDims(r, Ro) {
    const pr = r + 1.4, cupR = pr + 1.2;
    return { pr, cupR, dp: r + 8, collar: r + 1.6, Ro };
  }
  function keyAssembly(Ro, kd, level) { return { Yp: Ro + KEY.base + level * KEY.lvl }; }
  function keyBodyFeatures(d, kd, lvl, zHole, zPivot, r, seg) {
    // colar (chaminé) em volta do furo, com topo plano em y = Ro; e dois ouvidos com furo para o eixo
    const Ro = d.Ro, Yp = Ro + KEY.base + lvl * KEY.lvl;
    const parts = [];
    parts.push(cylY(kd.collar, Math.sqrt(Math.max(0, Ro * Ro - kd.collar * kd.collar)) - 1.0, Ro, zHole, seg));
    const x0 = KEY.gap / 2, x1 = x0 + KEY.earT;
    [-1, 1].forEach(sg => {
      const y0 = Math.sqrt(Math.max(1, Ro * Ro - x1 * x1)) - 1.2, h = Yp - y0;
      const blk = cuboid({ size: [KEY.earT, h, KEY.earW], center: [sg * (x0 + x1) / 2, y0 + h / 2, zPivot] });
      const top = translate([sg * (x0 + x1) / 2, Yp, zPivot], rotateY(Math.PI / 2, cylinder({ radius: KEY.earW / 2, height: KEY.earT, segments: 48 })));
      parts.push(union(blk, top));
    });
    return { add: parts, Yp,
      sub: translate([0, Yp, zPivot], rotateY(Math.PI / 2, cylinder({ radius: KEY.holeD / 2, height: 2 * x1 + 2, segments: 24 }))) };
  }
  // peça da chave, já na orientação de impressão (copinho para cima, braço deitado)
  function buildKey(d, kd, lvl, uBtn, seg) {
    const Ro = d.Ro, hUp = KEY.base + lvl * KEY.lvl;          // Yp - Ro
    const T = KEY.T, parts = [];
    // eixo no zero local; y local = radial (para fora), u = z local (para a cabeça)
    const arm = cuboid({ size: [KEY.arm, T, uBtn + KEY.blk / 2], center: [0, 0, (uBtn - KEY.blk / 2) / 2 + KEY.blk / 4 * 0] });
    parts.push(translate([0, 0, 0], cuboid({ size: [KEY.arm, T, uBtn + KEY.blk / 2], center: [0, 0, (uBtn - KEY.blk / 2) / 2] })));
    // botão (disco para o dedo) na ponta
    parts.push(translate([0, 0, uBtn], rotateX(Math.PI / 2, cylinder({ radius: KEY.btnR, height: T, segments: 64 }))));
    // copinho: do arm até a borda que encosta no colar
    const yRim = -(hUp) + 0.3, yArm = -T / 2;
    let cup = translate([0, (yRim + yArm) / 2, kd.dp], rotateX(Math.PI / 2, cylinder({ radius: kd.cupR, height: yArm - yRim + 0.2, segments: seg })));
    const rec = translate([0, yRim + 0.6 - 0.01, kd.dp], rotateX(Math.PI / 2, cylinder({ radius: kd.pr + 0.1, height: 1.2 + 0.02, segments: seg })));
    cup = subtract(cup, rec);
    // pino para a mola, embaixo do braço
    const peg = translate([0, -(T / 2 + 1.1) + 0.05, kd.dp + 10 + kd.cupR], rotateX(Math.PI / 2, cylinder({ radius: 1.6, height: 2.3, segments: 24 })));
    let g = union(...parts, cup, peg);
    // furo do eixo (ao longo de x)
    g = subtract(g, rotateY(Math.PI / 2, cylinder({ radius: KEY.holeD / 2, height: KEY.arm + 4, segments: 24 })));
    // y local -> topo de impressão (copinho para cima), u -> y
    return g;
  }

  // suporte avulso (caso B): meia-luva que abraça o tubo já impresso e leva as duas orelhas do eixo.
  // Eixo do tubo = z (é também o eixo de impressão, em pé); radial = y; mesmas orelhas do corpo.
  function buildSaddle(d, kd, lvl, clr) {
    const Ro = d.Ro, Yp = Ro + KEY.base + lvl * KEY.lvl, L = KEY.earW + 1.6, tw = 2.4, seg = d.seg;
    const Ri = Ro + clr, Rout = Ri + tw;
    let g = subtract(cylinder({ radius: Rout, height: L, segments: seg, center: [0, 0, 0] }), cylinder({ radius: Ri, height: L + 2, segments: seg, center: [0, 0, 0] }));
    // abertura embaixo (cobre cerca de 220 graus): o suporte encaixa por pressão e fica preso com epóxi
    const yCut = -0.342 * Ri;
    g = subtract(g, cuboid({ size: [2 * Rout + 4, Rout + 4, L + 4], center: [0, yCut - (Rout + 4) / 2, 0] }));
    const x0 = KEY.gap / 2, x1 = x0 + KEY.earT, ears = [];
    [-1, 1].forEach(sg => {
      const y0 = Math.sqrt(Math.max(1, (Ro + 1.2) * (Ro + 1.2) - x1 * x1)), h = Yp - y0;
      const blk = cuboid({ size: [KEY.earT, h, KEY.earW], center: [sg * (x0 + x1) / 2, y0 + h / 2, 0] });
      const top = translate([sg * (x0 + x1) / 2, Yp, 0], rotateY(Math.PI / 2, cylinder({ radius: KEY.earW / 2, height: KEY.earT, segments: 48 })));
      ears.push(union(blk, top));
    });
    g = union(g, ...ears);
    g = subtract(g, translate([0, Yp, 0], rotateY(Math.PI / 2, cylinder({ radius: KEY.holeD / 2, height: 2 * x1 + 2, segments: 24 }))));
    return { geom: translate([0, 0, L / 2], g), height: L };
  }

  // medidas do Qwistle D (tubo de 13,7 mm), escaladas por s = tubo / 13,7
  const Q = { B0: 13.7, ro: 9.85, rt: 8.35, labium: 20.2, headSock: 12, headTenon: 11.25,
    slideSock: 30.5, slideTenon: 30, bodySock: 13.5, bodyTenon: 13.2, e0: 9 };

  function dims(o) {
    const B = o.bore, s = B / Q.B0;
    const d = { B, R: B / 2, s, seg: o.segments, clr: o.clearance, ringT: o.ringT || 0, split2: !!o.split2, slideExp: !!o.slideExp };
    d.Ro = Q.ro * s; d.Rt = Q.rt * s; d.Rs = d.Rt + d.clr; d.wall = d.Ro - d.R;
    d.Dh = Q.labium * s;                // gume até a face de baixo da cabeça
    d.tlHead = Q.headTenon * s;         // tenão curto que entra na cabeça
    d.sdSlide = Q.slideSock * s; d.tlSlide = Q.slideTenon * s;
    d.sdBody = Q.bodySock * s; d.tlBody = Q.bodyTenon * s;
    d.e0 = Q.e0 * s;                    // tenão à mostra na regulagem de afinação
    return d;
  }

  // peça do corpo: soquete embaixo (sd mm, 0 = sem), tenão em cima (tl mm), furos
  function buildBody(d, s) {
    const { R, Ro, Rt, Rs, seg } = d;
    const m = s.m, tl = s.tl;
    const pts = [];
    pts.push(s.sd > 0 ? [Rs, 0] : [R, 0]);
    pts.push([Ro, 0], [Ro, m], [Rt, m]);
    const sc = d.s, gd = 0.5 * sc, gw = 1.0 * sc, rw = 1.5 * sc;
    let z = m + 2.0 * sc;
    while (z + gw <= m + tl - 2.5 * sc) {
      pts.push([Rt, z], [Rt - gd, z], [Rt - gd, z + gw], [Rt, z + gw]);
      z += gw + rw;
    }
    pts.push([Rt, m + tl - 0.8 * sc], [Rt - 0.8 * sc, m + tl], [R + 0.2, m + tl], [R, m + tl - 0.2]);
    if (s.sd > 0) pts.push([R, s.sd], [Rs, s.sd]);
    let body = revolve(pts, seg);
    const adds = [], subs = [];
    (s.keys || []).forEach(k => { const f = keyBodyFeatures(d, k.kd, k.lvl, k.z, k.zp, k.r, seg); adds.push(...f.add); subs.push(f.sub); });
    if (adds.length) body = union(body, ...adds);
    if (adds.length) body = subtract(body, cylinder({ radius: R, height: m + tl + 2, center: [0, 0, (m + tl) / 2], segments: seg }));
    if (subs.length) body = subtract(body, ...subs);
    if (s.holes.length) body = subtract(body, ...s.holes.map(h => cylY(h.d / 2, 0, Ro + 1, h.z, seg)));
    return body;
  }

  // ---- divide o tubo em peças ----
  // Ordem, de cima para baixo: cabeça | corpo 1 (tenão curto) ... | junta de afinação | corpo com os furos ...
  function planSegments(d, holes, tubeEnd, hmax, extra) {
    const tr = d.ringT, warns = [], segs = [];
    if (d.split2 && holes.length >= 4) {
      // como o Qwistle original: 2 corpos, 3 furos de cima + 3 furos de baixo
      const X0 = d.Dh + tr, k = Math.floor(holes.length / 2);
      const up = holes[k - 1], lo = holes[k];
      const sMin = up.X + up.r + 0.8 + tr + d.sdBody, sMax = lo.X - lo.r - 0.8;   // soquete cabe no vão entre os grupos
      const s = sMin <= sMax ? (sMin + sMax) / 2 : sMax;
      const segA = { start: X0, m: s - tr - X0, tl: d.tlHead, sd: 0, sdNext: d.sdBody };
      const segB = { start: s, m: tubeEnd - s, tl: d.tlBody, sd: 0, sdNext: 0 };
      if (segA.m + segA.tl > hmax || segB.m + segB.tl > hmax) {
        d.split2Fallback = true;   // 2 peças não cabem na altura máxima: usa a divisão automática
      } else {
      segs.push(segA, segB);
      const w2 = [];
      if (s - tr - d.sdBody < up.X + up.r + 0.8) w2.push('O soquete da emenda chega perto do furo ' + k + '. Confira antes de imprimir.');
      if (segA.m + segA.tl > hmax) w2.push(`O corpo de cima passa de ${hmax} mm de altura; aumente o limite se a impressora comportar.`);
      if (segB.m + segB.tl > hmax) w2.push(`O corpo de baixo passa de ${hmax} mm de altura; aumente o limite se a impressora comportar.`);
      for (let i = 0; i < segs.length; i++) segs[i].sd = segs[i].sdNext || 0;
      return { segs, X0, warns: w2 };
      }
    }
    const X0 = d.Dh + tr;                       // ombro do primeiro corpo
    const h1 = holes[0];
    const free = s => holes.concat(extra || []).every(h => (h.X + h.r) < s - tr - d.sdBody - 0.8 || (h.X - h.r) > s + 0.8);
    // fim do trecho acima do primeiro furo (parte de baixo do corpo com o soquete da regulagem)
    const gap = d.slideExp ? d.e0 : tr;   // vão entre as duas peças da emenda longa: sobra de afinação ou só o anel
    let Xb = h1.X - h1.r - 1.5 - gap;
    if (Xb - X0 < d.sdSlide + 8) {
      Xb = X0 + d.sdSlide + 8;
      warns.push('O primeiro furo fica muito perto da cabeça: a junta de afinação invade a região dos furos. Use um tubo mais fino ou outra afinação.');
    }
    let cur = X0, tl = d.tlHead;
    // peças extras antes da junta, se o trecho for mais alto que o limite
    for (let g = 0; g < 8 && (Xb - cur + tl > hmax); g++) {
      let s = cur + tr + hmax - tl;
      s = Math.min(s, Xb - tr - (d.sdSlide + 12));
      if (s <= cur + tr + d.sdBody + 12) break;
      segs.push({ start: cur, m: s - tr - cur, tl, sd: 0 });
      segs[segs.length - 1].sdNext = d.sdBody; // soquete embaixo, para a próxima peça
      cur = s; tl = d.tlBody;
    }
    segs.push({ start: cur, m: Xb - cur, tl, sd: 0, sdNext: d.sdSlide, slide: true });
    // abaixo da regulagem
    cur = Xb + gap; tl = d.tlSlide;
    for (let guard = 0; guard < 12; guard++) {
      const remaining = tubeEnd - cur;
      if (remaining + tl <= hmax || remaining < 0) { segs.push({ start: cur, m: Math.max(remaining, 5), tl, sd: 0, sdNext: 0 }); break; }
      const minM = d.sdBody + 12 + tr;
      let found = null;
      for (let s = cur + tr + hmax - tl; s >= cur + minM; s -= 0.5) { if (free(s) && tubeEnd - s >= 12) { found = s; break; } }
      if (found === null) {
        for (let s = cur + tr + hmax - tl + 0.5; s <= tubeEnd - 12; s += 0.5) { if (free(s)) { found = s; warns.push(`Não há onde emendar sem cortar um furo dentro da altura máxima: uma peça passa de ${hmax} mm.`); break; } }
      }
      if (found === null) { segs.push({ start: cur, m: remaining, tl, sd: 0, sdNext: 0 }); warns.push('Não achei um ponto de emenda livre de furos: o corpo sai em uma peça só, mais alta que o limite.'); break; }
      segs.push({ start: cur, m: found - tr - cur, tl, sd: 0, sdNext: d.sdBody });
      cur = found; tl = d.tlBody;
    }
    // o soquete de cada peça vem do que a peça de cima pede ("sdNext" da peça anterior vira sd da atual? não: o soquete fica embaixo da peça de cima)
    for (let i = 0; i < segs.length; i++) segs[i].sd = segs[i].sdNext || 0;
    if (d.split2Fallback) warns.unshift(`Em 2 peças o corpo passaria de ${hmax} mm de altura; dividi em mais peças para respeitar o limite.`);
    return { segs, X0, warns };
  }

  // ---- malhas do Qwistle ----
  function decode(b64, Type) {
    const bin = atob(b64), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new Type(u.buffer);
  }
  function qwMesh(key, s, extra) {
    const keys = [key].concat(extra || []);
    const verts = [], tris = [];
    keys.forEach(k => {
      const m = (root.QW_MESH || {})[k];
      if (!m) throw new Error('Malha do Qwistle não carregada.');
      const v = decode(m.v, Float32Array), idx = decode(m.i, Uint16Array), off = verts.length;
      for (let i = 0; i < v.length; i += 3) verts.push([-v[i] * s, -v[i + 1] * s, v[i + 2] * s]);  // gira 180° para a janela ficar em +Y
      for (let i = 0; i < idx.length; i += 3) tris.push([idx[i] + off, idx[i + 1] + off, idx[i + 2] + off]);
    });
    return { mesh: true, verts, tris };
  }

  // ---- logo personalizada: disco (cobre o Q) + logo em alto ou baixo relevo, conforme o cilindro da cabeça ----
  const LG = { R0: 9.85, ZC: 17.75, RP: 5.3, RIN: 8.0, H: 0.6, RBASE: 9.5 };
  const logoCache = new Map();
  // fecha furinhos de lascas do booleano: laços curtos de arestas sem par viram leques de triângulos
  function closeHoles(m) {
    const cnt = new Map();
    m.tris.forEach(t => { for (let i = 0; i < 3; i++) { const k = t[i] + '>' + t[(i + 1) % 3]; cnt.set(k, (cnt.get(k) || 0) + 1); } });
    const out = new Map();
    cnt.forEach((c, k) => {
      const [a, b] = k.split('>').map(Number);
      const net = c - (cnt.get(b + '>' + a) || 0);
      for (let n = 0; n < net; n++) { let l = out.get(a); if (!l) { l = []; out.set(a, l); } l.push(b); }
    });
    const used = new Set(); let added = 0;
    for (const [a0, l0] of out) {
      while (l0.length) {
        const loop = [a0]; let cur = l0.pop(), guard = 0, ok = false;
        while (guard++ < 24) {
          if (cur === a0) { ok = true; break; }
          loop.push(cur);
          const nl = out.get(cur); if (!nl || !nl.length) break;
          cur = nl.pop();
        }
        if (ok && loop.length >= 3) { for (let i = 1; i < loop.length - 1; i++) m.tris.push([loop[0], loop[i + 1], loop[i]]); added++; }
      }
    }
    return added;
  }
  function rawHeadGeom() {
    const m = (root.QW_MESH || {}).head;
    const v = decode(m.v, Float32Array), idx = decode(m.i, Uint16Array);
    const P3 = J.geometries.poly3, polys = [];
    for (let i = 0; i < idx.length; i += 3) {
      const pt = k => [v[3 * idx[i + k]], v[3 * idx[i + k] + 1], v[3 * idx[i + k] + 2]];
      polys.push(P3.create([pt(0), pt(1), pt(2)]));
    }
    return J.geometries.geom3.create(polys);
  }
  // devolve { verts, tris, full }: full=true quando já inclui a cabeça inteira (baixo relevo precisa cortar a cabeça)
  function customLogoMesh(cl, mode, s) {
    const key = cl.id + '|' + mode;
    let g = logoCache.get(key);
    if (!g) {
      const { circle } = J.primitives, { extrudeLinear } = J.extrusions, { intersect } = J.booleans, { transform } = J.transforms;
      const { polygon: poly2 } = J.primitives;
      // forma 2D da logo (u à direita, v para cima): união dos contornos externos menos os furos
      let sh = null;
      cl.outers.forEach(p => { const q = poly2({ points: ccw(p) }); sh = sh ? union(sh, q) : q; });
      cl.holes.forEach(p => { sh = subtract(sh, poly2({ points: ccw(p) })); });
      const toWorld = [0, -1, 0, 0, 0, 0, 1, 0, -1, 0, 0, 0, 0, 0, LG.ZC, 1];   // local (u,v,w) -> mundo (x=-w, y=-u, z=ZC+v)
      const SEG = 128;
      const cyl = (r) => cylinder({ radius: r, height: 60, segments: SEG, center: [0, 0, LG.ZC] });
      const slab = (g2) => transform(toWorld, translate([0, 0, 6], extrudeLinear({ height: 8 }, g2)));   // w de 6 a 14
      const prism = slab(sh);
      const disc = slab(circle({ radius: LG.RP, segments: 96 }));
      const patch = intersect(subtract(cyl(LG.R0), cyl(LG.RIN)), disc);
      if (mode === 'lo') {
        // troca o trecho da cabeça sob o disco por um disco novo já com a cova da logo (lados idênticos: sem faces coincidentes na superfície)
        const hole = intersect(subtract(cyl(LG.R0 + 1), cyl(LG.RIN)), disc);
        const pocket = intersect(subtract(cyl(LG.R0 + 1), cyl(LG.R0 - LG.H)), prism);
        g = union(subtract(rawHeadGeom(), hole), subtract(patch, pocket));
      } else {
        const rel = intersect(subtract(cyl(LG.R0 + LG.H), cyl(LG.RBASE)), prism);
        g = union(patch, rel);
      }
      logoCache.set(key, g);
    }
    const m = repair(toPolygons(g), 1e3);   // solda vértices a 1 µm: some com as lascas do booleano
    closeHoles(m);
    return { verts: m.verts.map(v => [-v[0] * s, -v[1] * s, v[2] * s]), tris: m.tris, full: mode === 'lo' };   // mesmo giro de 180° e escala da cabeça
  }
  // cabeça lisa: só o disco que preenche o emblema Q, sem logo nenhuma
  function flatPatchMesh(s) {
    let g = logoCache.get('flat');
    if (!g) {
      const { circle } = J.primitives, { extrudeLinear } = J.extrusions, { intersect } = J.booleans, { transform } = J.transforms;
      const toWorld = [0, -1, 0, 0, 0, 0, 1, 0, -1, 0, 0, 0, 0, 0, LG.ZC, 1];
      const cyl = r => cylinder({ radius: r, height: 60, segments: 128, center: [0, 0, LG.ZC] });
      const disc = transform(toWorld, translate([0, 0, 6], extrudeLinear({ height: 8 }, circle({ radius: LG.RP, segments: 96 }))));
      g = intersect(subtract(cyl(LG.R0), cyl(LG.RIN)), disc);
      logoCache.set('flat', g);
    }
    const m = repair(toPolygons(g), 1e3);
    return { verts: m.verts.map(v => [-v[0] * s, -v[1] * s, v[2] * s]), tris: m.tris };
  }
  function joinMesh(a, b) {
    const off = a.verts.length;
    return { mesh: true, verts: a.verts.concat(b.verts), tris: a.tris.concat(b.tris.map(t => [t[0] + off, t[1] + off, t[2] + off])) };
  }

  function headMesh(opts, s) {
    if (opts.logo === 'none') return qwMesh('head', s, []);
    if (opts.logo === 'flat') return joinMesh(qwMesh('head', s, []), flatPatchMesh(s));
    const lo = opts.logo === 'lo';
    let cl = opts.customLogo;
    if (!cl && lo) { const dp = (root.QW_MESH || {}).logoPoly; if (dp) cl = { id: 'dcb', outers: dp.outers, holes: dp.holes }; }
    if (cl) {
      const m = customLogoMesh(cl, lo ? 'lo' : 'hi', s);
      return m.full ? { mesh: true, verts: m.verts, tris: m.tris } : joinMesh(qwMesh('head', s, []), m);
    }
    return qwMesh('head', s, ['logoHi']);
  }
  // ---- monta todas as peças ----
  function buildAll(R, opts) {
    const d = dims(opts);
    const holes = R.holes.map(h => ({ idx: h.index, X: h.fromLabium, r: h.diameter / 2, d: h.diameter, note: h.note.label }));
    const preWarns = [];
    const keyInfo = [];   // chaves a gerar
    if (opts.keys) {
      let prev = null;
      holes.forEach((h, i) => {
        const k = opts.keys[i];
        if (!k || !k.keyed) return;
        const kd = keyDims(h.r, d.Ro);
        const Xp = h.X + kd.dp;
        let lvl = 0;
        keyInfo.forEach(o => { if (!(k.finger > o.Xp + 3.4 || Xp + 3.4 < o.finger)) lvl = Math.max(lvl, o.lvl + 1); });
        keyInfo.push({ idx: h.idx, hole: h, kd, Xp, finger: k.finger, lvl, uBtn: Xp - k.finger });
      });
      if (d.Ro < 8) preWarns.push('Tubo estreito demais para as chaves impressas (o suporte do eixo não cabe). Use um tubo de pelo menos 16 mm de diâmetro externo.');
    }
    const plan = planSegments(d, holes, R.tubeLength, opts.hmax, keyInfo.map(k => ({ X: k.Xp, r: KEY.earW / 2 + 0.5 })));
    plan.warns.push(...preWarns);
    const warns = plan.warns.slice();
    if (Math.abs(opts.wall - d.wall) > 0.1) warns.push(`A parede usada no cálculo (${opts.wall.toFixed(1)} mm) difere da parede das peças (${d.wall.toFixed(1)} mm). Use o material "Impressão 3D".`);
    if (d.wall < 2.2) warns.push('Tubo estreito: a parede fica fina (menos de 2,2 mm). Imprima com bico de 0,3 mm e confira se as peças ficam firmes.');
    holes.forEach(h => { if (h.X - h.r < plan.X0 + 1.5) warns.push(`O furo ${h.idx} cai dentro da região da cabeça.`); });

    const parts = [], view = [];
    const Hd = 34 * d.s, Wd = 24 * d.s;
    parts.push({ name: '01_cabeca_qwistle', title: 'Cabeça (Qwistle, escalada)', mesh: headMesh(opts, d.s), height: 34 * d.s,
      note: 'Imprimir em pé, camada de 0,1 mm, 100% de preenchimento, sem suporte e sem brim.' });
    parts.push({ name: '02_bocal_windway', title: 'Bocal / windway (Qwistle, escalado)', mesh: qwMesh('windway', d.s), height: 20 * d.s,
      note: 'Colar sobre a cabeça com epóxi ou cola instantânea, sem sujar a janela. Qualidade máxima, sem fiapos no canal de ar.' });

    view.push({ name: 'head', title: 'Cabeça', kind: 'head', mesh: parts[0].mesh, T: [0, 0, -d.Dh], ex: { z: 1, y: 0 } });
    view.push({ name: 'windway', title: 'Bocal (windway)', kind: 'windway', mesh: parts[1].mesh, T: [0, 0, Wd - d.Dh], ex: { z: 2, y: 0 } });
    plan.segs.forEach((sg, i) => {
      const Xbot = sg.start + sg.m;
      const mine = holes.filter(h => h.X > sg.start - 0.01 && h.X < Xbot + 0.01);
      const mk = keyInfo.filter(k => mine.some(h => h.idx === k.idx)).map(k => {
        const zp = Xbot - k.Xp;
        if (zp - KEY.earW / 2 < sg.sd + 1 || zp + KEY.earW / 2 > sg.m + 0) warns.push(`O eixo da chave do furo ${k.idx} cai perto de uma emenda; mude a divisão do corpo ou o limite de altura.`);
        holes.forEach(o => { if (o.idx !== k.idx && Math.abs(o.X - k.Xp) < KEY.earW / 2 + o.r + 1) warns.push(`O suporte da chave do furo ${k.idx} fica colado ao furo ${o.idx}.`); });
        return { kd: k.kd, lvl: k.lvl, z: Xbot - k.hole.X, zp, r: k.hole.r };
      });
      const g = buildBody(d, { m: sg.m, tl: sg.tl, sd: sg.sd, holes: mine.map(h => ({ z: Xbot - h.X, d: h.d })), keys: mk });
      const idxs = mine.map(h => h.idx);
      const label = idxs.length ? `furos ${idxs.join(', ')}` : 'sem furos';
      let nota = i === 0 ? 'Tenão curto no topo: encaixa na cabeça.' : 'Encaixa na peça de cima pelo tenão do topo.';
      if (sg.slide) nota += ' O soquete de baixo recebe o tenão longo da próxima peça: é a regulagem de afinação.';
      if (sg.tl === d.tlSlide) nota = 'Tenão longo no topo: desliza dentro da peça de cima (regulagem de afinação).';
      view.push({ name: 'body' + i, title: `Corpo ${i + 1} (${label})`, kind: 'body', geom: g, T: [0, 0, -Xbot], ex: { z: -i, y: 0 } });
      keyInfo.forEach(k => { if (mine.some(h => h.idx === k.idx)) k.seg = i; });
      parts.push({ name: `${String(i + 3).padStart(2, '0')}_corpo_${i + 1}`, title: `Corpo ${i + 1} (${label})`, geom: g, height: sg.m + sg.tl, note: nota });
    });
    keyInfo.forEach(k => {
      if (k.lvl > 1) warns.push(`A chave do furo ${k.idx} precisa de um terceiro nível: confira se as alavancas não se cruzam.`);
      const rawKey = buildKey(d, k.kd, k.lvl, k.uBtn, d.seg);
      view.push({ name: 'key' + k.idx, title: `Chave do furo ${k.idx}`, kind: 'key', geom: rawKey, T: [0, d.Ro + KEY.base + k.lvl * KEY.lvl, -k.Xp], rx: 0.2, ex: { z: -(k.seg || 0), y: 1 } });
      parts.push({ name: String(parts.length + 1).padStart(2, '0') + '_chave_furo' + k.idx, title: `Chave do furo ${k.idx}`, geom: rotateX(-Math.PI / 2, rawKey),
        height: KEY.T + 12, note: 'Imprimir deitada, com o copinho para cima. Eixo: arame ou prego de 2 mm pelos dois suportes do corpo. Cole um disco de feltro, couro fino ou silicone no copinho. Mola: pedaço de mola de caneta entre o pino de baixo do braço e o tubo, ou elástico fino. Projeto experimental: ajuste na prática.' });
    });
    if (opts.standaloneBase) keyInfo.forEach(k => {
      const sd = buildSaddle(d, k.kd, k.lvl, Math.max(0.15, opts.clearance || 0));
      parts.push({ name: String(parts.length + 1).padStart(2, '0') + '_suporte_avulso_furo' + k.idx, title: `Suporte avulso da chave do furo ${k.idx}`, geom: sd.geom, height: sd.height,
        note: 'Só para flauta já impressa, sem orelhas no corpo (caso B). Imprimir em pé, sem suporte. Encaixa por pressão no tubo, com as orelhas para cima, na posição do eixo da chave (veja LEIA-ME). Cole com epóxi. Se imprimiu o corpo deste gerador, não use esta peça: as orelhas já estão no corpo.' });
    });
    const tr = d.ringT;
    if (tr > 0) {
      const n = plan.segs.length;
      const Rin = d.Rt + 0.2, Rout = d.Ro + 0.6, step = 2 * Rout + 4;
      let rings = null;
      for (let k = 0; k < n; k++) {
        const r = translate([k * step, 0, 0], revolve([[Rin, 0], [Rout, 0], [Rout, tr], [Rin, tr]], d.seg));
        rings = rings ? union(rings, r) : r;
      }
      parts.push({ name: String(parts.length + 1).padStart(2, '0') + '_aneis', title: `Anéis (${n})`, geom: rings, height: tr,
        note: 'Imprimir deitados. Um anel em cada tenão, até o ombro, antes de encaixar as peças.' });
    }
    if (tr > 0) {
      const Rin = d.Rt + 0.2, Rout = d.Ro + 0.6;
      plan.segs.forEach((sg, k) => {
        const ring = revolve([[Rin, 0], [Rout, 0], [Rout, tr], [Rin, tr]], d.seg);
        view.push({ name: 'ring' + k, title: 'Anel ' + (k + 1), kind: 'ring', geom: ring, T: [0, 0, -sg.start], ex: { z: k === 0 ? 0.5 : -(k - 0.5), y: 0 } });
      });
    }
    return { parts, view, dims: d, warns, plan, ringT: tr };
  }

  // ---- reparo de malha: solda vértices e fecha junções em T ----
  function repair(polys, Qs) {
    const Q = Qs || 1e4, cs = 1.0;
    const vmap = new Map(), verts = [];
    const vid = p => {
      const k = Math.round(p[0] * Q) + ',' + Math.round(p[1] * Q) + ',' + Math.round(p[2] * Q);
      let i = vmap.get(k);
      if (i === undefined) { i = verts.length; verts.push([Math.round(p[0] * Q) / Q, Math.round(p[1] * Q) / Q, Math.round(p[2] * Q) / Q]); vmap.set(k, i); }
      return i;
    };
    let faces = [];
    polys.forEach(p => {
      const f = [];
      p.vertices.forEach(v => { const i = vid(v); if (f[f.length - 1] !== i) f.push(i); });
      if (f.length > 1 && f[0] === f[f.length - 1]) f.pop();
      if (f.length >= 3) faces.push(f);
    });
    // grade espacial dos vértices
    const grid = new Map();
    const ck = (x, y, z) => x + ',' + y + ',' + z;
    verts.forEach((v, i) => {
      const k = ck(Math.floor(v[0] / cs), Math.floor(v[1] / cs), Math.floor(v[2] / cs));
      let l = grid.get(k); if (!l) { l = []; grid.set(k, l); } l.push(i);
    });
    const EPS = 2e-3;
    const out = [];
    faces.forEach(f => {
      const nf = [];
      let extra = false;
      for (let e = 0; e < f.length; e++) {
        const ia = f[e], ib = f[(e + 1) % f.length];
        const A = verts[ia], Bv = verts[ib];
        nf.push(ia);
        const dx = Bv[0] - A[0], dy = Bv[1] - A[1], dz = Bv[2] - A[2];
        const L2 = dx * dx + dy * dy + dz * dz;
        if (L2 < 1e-12) continue;
        const x0 = Math.floor((Math.min(A[0], Bv[0]) - EPS) / cs), x1 = Math.floor((Math.max(A[0], Bv[0]) + EPS) / cs);
        const y0 = Math.floor((Math.min(A[1], Bv[1]) - EPS) / cs), y1 = Math.floor((Math.max(A[1], Bv[1]) + EPS) / cs);
        const z0 = Math.floor((Math.min(A[2], Bv[2]) - EPS) / cs), z1 = Math.floor((Math.max(A[2], Bv[2]) + EPS) / cs);
        const hits = [];
        for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
          const l = grid.get(ck(x, y, z)); if (!l) continue;
          for (const ip of l) {
            if (ip === ia || ip === ib) continue;
            const P = verts[ip];
            const t = ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy + (P[2] - A[2]) * dz) / L2;
            if (t <= 1e-6 || t >= 1 - 1e-6) continue;
            const qx = A[0] + t * dx - P[0], qy = A[1] + t * dy - P[1], qz = A[2] + t * dz - P[2];
            if (qx * qx + qy * qy + qz * qz < EPS * EPS) hits.push([t, ip]);
          }
        }
        if (hits.length) { hits.sort((a, b) => a[0] - b[0]); hits.forEach(h => nf.push(h[1])); extra = true; }
      }
      out.push({ f: nf, extra });
    });
    // triangulação
    const tris = [];
    out.forEach(({ f, extra }) => {
      if (f.length === 3) { tris.push([f[0], f[1], f[2]]); return; }
      if (!extra) { for (let i = 1; i < f.length - 1; i++) tris.push([f[0], f[i], f[i + 1]]); return; }
      let cx = 0, cy = 0, cz = 0;
      f.forEach(i => { cx += verts[i][0]; cy += verts[i][1]; cz += verts[i][2]; });
      const c = verts.length; verts.push([cx / f.length, cy / f.length, cz / f.length]);
      for (let i = 0; i < f.length; i++) tris.push([c, f[i], f[(i + 1) % f.length]]);
    });
    return { verts, tris };
  }

  // ---- STL binário ----
  function toSTL(geom) {
    const { verts, tris } = repair(toPolygons(geom));
    return trisToSTL(verts, tris);
  }
  function trisToSTL(verts, tris) {
    const buf = new ArrayBuffer(84 + tris.length * 50);
    const dv = new DataView(buf);
    const head = 'Calculadora de Tin Whistle - STL binario';
    for (let i = 0; i < head.length; i++) dv.setUint8(i, head.charCodeAt(i));
    let n = 0, o = 84;
    tris.forEach(t => {
      const a = verts[t[0]], b = verts[t[1]], c = verts[t[2]];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2];
      let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-9) return;               // triângulo degenerado
      nx /= l; ny /= l; nz /= l;
      [nx, ny, nz, ...a, ...b, ...c].forEach(f => { dv.setFloat32(o, f, true); o += 4; });
      dv.setUint16(o, 0, true); o += 2; n++;
    });
    dv.setUint32(80, n, true);
    return new Uint8Array(buf, 0, 84 + n * 50);
  }

  function volume(geom) {
    let vol = 0;
    toPolygons(geom).forEach(p => {
      const v = p.vertices;
      for (let i = 1; i < v.length - 1; i++) {
        const a = v[0], b = v[i], c = v[i + 1];
        vol += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
      }
    });
    return Math.abs(vol);
  }

  // ---- ZIP sem compressão ----
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zipStore(files) {
    const enc = new TextEncoder();
    const chunks = [], central = [];
    let offset = 0;
    files.forEach(f => {
      const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
      lh.setUint16(8, 0, true); lh.setUint16(10, 0, true); lh.setUint16(12, 0x21, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true);
      lh.setUint16(26, nm.length, true); lh.setUint16(28, 0, true);
      chunks.push(new Uint8Array(lh.buffer), nm, f.data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
      ch.setUint16(10, 0, true); ch.setUint16(12, 0, true); ch.setUint16(14, 0x21, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, sz, true); ch.setUint32(24, sz, true);
      ch.setUint16(28, nm.length, true); ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), nm);
      offset += 30 + nm.length + sz;
    });
    let csize = 0; central.forEach(c => csize += c.length);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, csize, true); end.setUint32(16, offset, true);
    const all = [...chunks, ...central, new Uint8Array(end.buffer)];
    let total = 0; all.forEach(c => total += c.length);
    const out = new Uint8Array(total); let p = 0;
    all.forEach(c => { out.set(c, p); p += c.length; });
    return out;
  }

  // triângulos soltos para o visualizador 3D: { pos: Float32Array (x,y,z por vértice), n: nº de triângulos }
  function previewTris(v) {
    const out = [];
    if (v.mesh) { v.mesh.tris.forEach(t => { out.push(v.mesh.verts[t[0]], v.mesh.verts[t[1]], v.mesh.verts[t[2]]); }); }
    else toPolygons(v.geom).forEach(p => { const w = p.vertices; for (let i = 1; i < w.length - 1; i++) out.push(w[0], w[i], w[i + 1]); });
    const pos = new Float32Array(out.length * 3);
    out.forEach((p, i) => { pos[3 * i] = p[0]; pos[3 * i + 1] = p[1]; pos[3 * i + 2] = p[2]; });
    return pos;
  }
  // ---- STL e volume de malhas prontas ----
  function meshSTL(m) { return trisToSTL(m.verts, m.tris); }
  function meshVolume(m) {
    let vol = 0;
    m.tris.forEach(t => {
      const a = m.verts[t[0]], b = m.verts[t[1]], c = m.verts[t[2]];
      vol += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
    });
    return Math.abs(vol);
  }
  function partSTL(p) { return p.mesh ? meshSTL(p.mesh) : toSTL(p.geom); }
  function partVolume(p) { return p.mesh ? meshVolume(p.mesh) : volume(p.geom); }
  const api = { buildAll, previewTris, toSTL, volume, partSTL, partVolume, zipStore, dims };
  if (typeof module !== 'undefined') module.exports = api; else root.StlGen = api;
})(typeof window !== 'undefined' ? window : globalThis);
