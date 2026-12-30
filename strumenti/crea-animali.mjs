// Scolpisce i 20 animali e li salva in ../modelli. Uso: node strumenti/crea-animali.mjs [nome…]
// Ogni animale è un insieme di forme morbide fuse insieme (campo di distanza), con colori e ossa.
import { gzipSync } from 'node:zlib';
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
const OUT = new URL('../modelli/', import.meta.url); mkdirSync(OUT, { recursive: true });
let STEP = .034; // .034 = modello dettagliato, .054 = versione leggera (.lo) per isola e schede

/* ---------- matematica ---------- */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => a.map(v => v * s);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), nor = a => mul(a, 1 / (len(a) || 1));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) };
const hex = h => typeof h === 'string' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255) : h;
function rotM([x, y, z]) { // Rz*Ry*Rx
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
  return [cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx, sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx, -sy, cy * sx, cy * cx];
}
const mT = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
const mV = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];

/* ---------- forme ---------- */
// E: ellissoide. C: capsula conica. Con {m:1} la forma è specchiata a sinistra (osso …L → …R).
const E = (b, c, r, col, o = {}) => ({ t: 0, b, c, r, col: hex(col), k: .07, ...o });
const C = (b, a, z, r1, r2, col, o = {}) => ({ t: 1, b, a, z, r1, r2, col: hex(col), k: .07, ...o });
const flipB = b => b.replace(/L$/, 'R');
const flip = p => p.t ? { ...p, b: flipB(p.b), a: [-p.a[0], p.a[1], p.a[2]], z: [-p.z[0], p.z[1], p.z[2]] } : { ...p, b: flipB(p.b), c: [-p.c[0], p.c[1], p.c[2]], rot: p.rot && [p.rot[0], -p.rot[1], -p.rot[2]] };
const mirror = l => l.flatMap(p => p.m ? [p, flip(p)] : [p]);
function dist(p, q) {
  if (q.t) { const d = sub(q.z, q.a), h = clamp(dot(sub(p, q.a), d) / dot(d, d), 0, 1); return len(sub(p, add(q.a, mul(d, h)))) - mix(q.r1, q.r2, h) }
  let v = sub(p, q.c); if (q.M) v = mT(q.M, v);
  const a = Math.hypot(v[0] / q.r[0], v[1] / q.r[1], v[2] / q.r[2]), b = Math.hypot(v[0] / q.r[0] ** 2, v[1] / q.r[1] ** 2, v[2] / q.r[2] ** 2);
  return b ? a * (a - 1) / b : -Math.min(...q.r);
}
const field = pr => p => { let d = 9; for (const q of pr) { const e = dist(p, q), h = Math.max(q.k - Math.abs(d - e), 0) / q.k; d = Math.min(d, e) - h * h * q.k / 4 } return d };
const grad = (f, p, e = .004) => nor([f([p[0] + e, p[1], p[2]]) - f([p[0] - e, p[1], p[2]]), f([p[0], p[1] + e, p[2]]) - f([p[0], p[1] - e, p[2]]), f([p[0], p[1], p[2] + e]) - f([p[0], p[1], p[2] - e])]);
const trace = (f, o, d) => { let p = o; for (let i = 0; i < 90; i++) { const s = f(p); if (s < .001) break; p = add(p, mul(d, s * .8)) } return p };

/* ---------- maglia ---------- */
function mesh(f, lo, hi) {
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / STEP) + 1), id = (x, y, z) => x + n[0] * (y + n[1] * z);
  const g = new Float32Array(n[0] * n[1] * n[2]);
  for (let z = 0; z < n[2]; z++)for (let y = 0; y < n[1]; y++)for (let x = 0; x < n[0]; x++)g[id(x, y, z)] = f([lo[0] + x * STEP, lo[1] + y * STEP, lo[2] + z * STEP]);
  const vi = new Int32Array(g.length).fill(-1), V = [], I = [];
  for (let z = 0; z < n[2] - 1; z++)for (let y = 0; y < n[1] - 1; y++)for (let x = 0; x < n[0] - 1; x++) {
    let s = [0, 0, 0], c = 0;
    for (let e = 0; e < 12; e++) {
      const ax = e >> 2, u = e & 1, v = e >> 1 & 1, a = [0, 0, 0]; a[(ax + 1) % 3] = u; a[(ax + 2) % 3] = v; const b = a.slice(); b[ax] = 1;
      const ga = g[id(x + a[0], y + a[1], z + a[2])], gb = g[id(x + b[0], y + b[1], z + b[2])];
      if (ga < 0 !== gb < 0) { const t = ga / (ga - gb); s = add(s, mix3(a, b, t)); c++ }
    }
    if (c) { vi[id(x, y, z)] = V.length; V.push([lo[0] + (x + s[0] / c) * STEP, lo[1] + (y + s[1] / c) * STEP, lo[2] + (z + s[2] / c) * STEP]) }
  }
  for (let z = 1; z < n[2] - 1; z++)for (let y = 1; y < n[1] - 1; y++)for (let x = 1; x < n[0] - 1; x++)for (let ax = 0; ax < 3; ax++) {
    const a = [x, y, z], b = a.slice(); b[ax]++; const ga = g[id(...a)] < 0, gb = g[id(...b)] < 0; if (ga === gb) continue;
    const u = [0, 0, 0], v = [0, 0, 0]; u[(ax + 1) % 3] = 1; v[(ax + 2) % 3] = 1;
    const q = [vi[id(x - u[0] - v[0], y - u[1] - v[1], z - u[2] - v[2])], vi[id(x - v[0], y - v[1], z - v[2])], vi[id(...a)], vi[id(x - u[0], y - u[1], z - u[2])]];
    if (q.includes(-1)) continue; if (!ga) q.reverse(); I.push(q[0], q[1], q[2], q[0], q[2], q[3]);
  }
  for (let i = 0; i < V.length; i++)for (let k = 0; k < 4; k++)V[i] = sub(V[i], mul(grad(f, V[i]), f(V[i]) * .8));
  return { V, I };
}

/* ---------- da scheda ad animale ---------- */
function build(name, A, lo_ = '') {
  STEP = lo_ ? .054 : .034;
  const pr = mirror(A.p).map(q => q.rot ? { ...q, M: rotM(q.rot) } : q), f = field(pr);
  const lo = [9, 9, 9], hi = [-9, -9, -9];
  for (const q of pr) for (const [c, r] of q.t ? [[q.a, q.r1], [q.z, q.r2]] : [[q.c, Math.max(...q.r)]]) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], c[i] - r - .1); hi[i] = Math.max(hi[i], c[i] + r + .1) }
  const { V, I } = mesh(f, lo, hi);
  const bones = []; for (const [b, par, ...pos] of A.bones) { bones.push([b, par, pos]); if (/L$/.test(b)) bones.push([flipB(b), flipB(par), [-pos[0], pos[1], pos[2]]]) }
  const bi = Object.fromEntries(bones.map((b, i) => [b[0], i]));
  const P = [], N = [], K = [], G = [], SI = [], SW = [], T = I.slice();
  for (const p of V) {
    const n = grad(f, p), w = {}, cw = []; let cs = 0, col = [0, 0, 0], top = '', tw = 0;
    for (const q of pr) {
      const d = Math.max(0, dist(p, q)), a = Math.exp(-d / .045), c = Math.exp(-d / .012);
      if (!(q.b in bi)) throw Error(name + ': osso mancante ' + q.b);
      w[q.b] = (w[q.b] || 0) + a; col = add(col, mul(q.col, c)); cs += c; if (c > tw) { tw = c; top = q.b }
    }
    col = mul(col, 1 / (cs || 1));
    for (const q of A.paintE || []) { const d = dist(p, q); col = mix3(col, q.col, 1 - smooth(-.012, .012, d)) }
    if (A.paint) col = A.paint(p, col, top, n) || col;
    let ao = 1; for (const [h, s] of [[.05, 3], [.12, 1.7], [.24, .8]]) ao -= Math.max(0, h - f(add(p, mul(n, h)))) * s;
    ao = clamp(ao, .5, 1); ao = mix(ao, 1, .25);
    col = [col[0] * ao, col[1] * mix(ao, 1, -.05), col[2] * ao].map(v => clamp(v, 0, 1));
    const ws = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), t = ws.reduce((s, x) => s + x[1], 0);
    P.push(...p); N.push(...n); K.push(...col); G.push(0);
    for (let i = 0; i < 4; i++) { SI.push(ws[i] ? bi[ws[i][0]] : 0); SW.push(ws[i] ? ws[i][1] / t : 0) }
  }
  // Dettagli lucidi (occhi, naso, bocca…) aggiunti alla stessa maglia.
  const put = (p, n, col, b, g) => { P.push(...p); N.push(...n); K.push(...col); G.push(g); SI.push(bi[b], 0, 0, 0); SW.push(1, 0, 0, 0) };
  const ball = (b, c, r, col, o = {}) => {
    const M = rotM(o.rot || [0, 0, 0]), s = P.length / 3, q = lo_ ? .7 : 1, U = Math.max(5, Math.round((o.u || 14) * q)), W = Math.max(4, Math.round((o.v || 10) * q)); col = hex(col);
    for (let j = 0; j <= W; j++)for (let i = 0; i <= U; i++) { const a = j / W * Math.PI, e = i / U * 2 * Math.PI, d = [Math.sin(a) * Math.cos(e), Math.cos(a), Math.sin(a) * Math.sin(e)]; put(add(c, mV(M, [d[0] * r[0], d[1] * r[1], d[2] * r[2]])), nor(mV(M, [d[0] / r[0], d[1] / r[1], d[2] / r[2]])), col, b, o.g ?? 1) }
    for (let j = 0; j < W; j++)for (let i = 0; i < U; i++) { const a = s + j * (U + 1) + i, d = a + U + 1; T.push(a, a + 1, d, a + 1, d + 1, d) }
  };
  const tube = (b, pts, r, col, g = .3) => { for (let i = 0; i < pts.length - 1; i++) { const n = lo_ ? 2 : 3; for (let k = 0; k < n; k++)ball(b, mix3(pts[i], pts[i + 1], k / n), [r, r, r], col, { u: 6, v: 4, g }) } };
  const front = (x, y) => trace(f, [x, y, 3], [0, 0, -1]);
  const e = A.eye, eyes = [];
  bones.push(['eyeL', 'head', null], ['eyeR', 'head', null]); bi.eyeL = bones.length - 2; bi.eyeR = bones.length - 1;
  for (const s of [1, -1]) {
    const b = s > 0 ? 'eyeL' : 'eyeR', q = e.at ? [s * e.at[0], e.at[1], e.at[2]] : front(s * e.x, e.y), n = e.at ? nor([s * (e.out || .1), 0, 1]) : grad(f, q), r = e.r;
    const c = sub(q, mul(n, r * .45)), ya = Math.atan2(n[0], n[2]) * .8, rot = [0, ya, 0];
    bones[bi[b]][2] = c; eyes.push(q);
    if (e.white) ball(b, sub(c, mul(n, r * .1)), [r * 1.35, r * 1.45, r * .92], e.white, { rot, g: .7 });
    ball(b, c, [r * .92, r * 1.12, r], e.col || '#231815', { rot, u: 18, v: 12 });
    const h = add(c, mul(n, r * .8)); ball(b, add(h, [r * .28, r * .42, r * .04]), [r * .3, r * .32, r * .2], '#ffffff', { rot, g: .6, u: 8, v: 6 });
    ball(b, add(h, [-r * .3, -r * .4, r * .04]), [r * .15, r * .15, r * .12], '#ffffff', { rot, g: .6, u: 6, v: 5 });
  }
  if (e.blush) for (const s of [1, -1]) { const q = front(s * e.blush[0], e.blush[1]), n = grad(f, q); ball('head', sub(q, mul(n, .012)), [.07, .042, .022], e.blush[2] || '#ff9d9d', { rot: [0, Math.atan2(n[0], n[2]), 0], g: 0 }) }
  if (A.nose) { const [y, rx, ry, col, x0] = A.nose; for (const s of x0 ? [1, -1] : [0]) { const q = front(s * x0 || 0, y); ball('head', add(q, [0, 0, -.012]), [rx, ry, .04], col) } }
  if (A.mouth) { const [y, w, d, kind] = A.mouth, pt = (x, yy) => add(front(x, yy), [0, 0, .001]), L = [];
    if (kind === 'w') { for (const s of [1, -1]) tube('head', [0, .25, .5, .75, 1].map(t => pt(s * w * t, y - d * Math.sin(t * Math.PI))), .009, '#4a2c2a'); if (A.nose) tube('head', [pt(0, y), pt(0, A.nose[0])], .008, '#4a2c2a') }
    else { for (let t = -1; t <= 1.01; t += .2)L.push(pt(w * t, y - d * (1 - t * t))); tube('head', L, .011, '#4a2c2a') } }
  for (const b of A.balls || []) for (const q of b.m ? [b, { ...b, b: flipB(b.b), c: [-b.c[0], b.c[1], b.c[2]], rot: b.rot && [b.rot[0], -b.rot[1], -b.rot[2]] }] : [b]) ball(q.b, q.on ? add(front(q.c[0], q.c[1]), [0, 0, q.on]) : q.c, q.r, q.col, { rot: q.rot, g: q.g ?? .5 });

  const nv = P.length / 3; if (nv > 65535) throw Error('troppi vertici');
  const pad = n => n + 3 & ~3, sz = [nv * 6, nv * 3, nv * 4, nv * 4, nv * 4, T.length * 2].map(pad), buf = Buffer.alloc(12 + sz.reduce((a, b) => a + b));
  buf.writeUInt32LE(nv, 0); buf.writeUInt32LE(T.length, 4); buf.writeUInt32LE(I.length, 8); let o = 12;
  P.forEach((v, i) => buf.writeInt16LE(Math.round(v * 8192), o + i * 2)); o += sz[0];
  N.forEach((v, i) => buf.writeInt8(Math.round(clamp(v, -1, 1) * 127), o + i)); o += sz[1];
  for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++)buf[o + i * 4 + k] = Math.round(K[i * 3 + k] * 255); buf[o + i * 4 + 3] = Math.round(G[i] * 255) } o += sz[2];
  SI.forEach((v, i) => buf[o + i] = v); o += sz[3];
  for (let i = 0; i < nv; i++) { let s = 0; for (let k = 3; k > 0; k--) { const v = Math.round(SW[i * 4 + k] * 255); buf[o + i * 4 + k] = v; s += v } buf[o + i * 4] = 255 - s } o += sz[4];
  T.forEach((v, i) => buf.writeUInt16LE(v, o + i * 2));
  writeFileSync(new URL(name + lo_ + '.bin.gz', OUT), gzipSync(buf, { level: 9 }));
  // Punti di aggancio dei cosmetici.
  const h = A.head, top = trace(f, [0, 4, h.c[2] + (h.hz || 0)], [0, -1, 0]), bk = A.back;
  const R = v => Math.round(v * 1000) / 1000, rr = a => a.map(R);
  console.log(name.padEnd(10), nv, 'vertici', (buf.length / 1024 | 0) + ' KB');
  return { gait: A.gait, bones: bones.map(b => [b[0], b[1], rr(b[2])]), tall: R(hi[1] - .1), wide: R(Math.max(hi[0], -lo[0]) - .1), long: [R(lo[2] + .1), R(hi[2] - .1)],
    at: { hat: { p: rr(add(top, [0, h.hy || 0, 0])), s: R(h.r / .4), rx: h.hrx || 0 }, eyes: { p: rr(mul(add(eyes[0], eyes[1]), .5)), w: R(Math.abs(eyes[0][0])), r: e.r * (e.white ? 1.3 : 1) , d: R(front(0, mix(eyes[0][1], eyes[1][1], .5))[2]) }, neck: A.neck, back: bk } };
}

/* ---------- modelli base ---------- */
const DARK = '#2b2426';
// Quadrupede cucciolo: testa grande, corpo corto. o = colori e misure.
function quad(o) {
  const b = o.body, u = o.under || b, l = o.leg || b, foot = o.foot || l, hy = o.hy || 0, hz = o.hz || 0, lr = o.lr || .1, hr = o.hr || [.42, .37, .37], H = [0, 1.03 + hy, .3 + hz];
  return {
    H, gait: 'quad', head: { c: H, r: hr[0] }, neck: { p: [0, .73, .17], r: .285, rx: .5 }, back: { p: [0, .82, -.2], rx: -1.25, s: 1 },
    bones: [['body', 'root', 0, .5, -.12], ['head', 'body', 0, .78 + hy * .6, .16 + hz * .6], ['legFL', 'body', .18, .42, .14], ['legBL', 'body', .19, .42, -.38], ['tail', 'body', 0, .58, -.52], ['tail2', 'tail', ...(o.tail2 || [0, .8, -.72])], ['earL', 'head', ...(o.ear || [.27, 1.3 + hy, .25 + hz])]],
    p: [E('body', [0, .52, -.14], o.br || [.31, .29, .42], b), E('body', [0, .54, .1], [.27, .28, .25], o.chest || b), E('body', [0, .4, -.1], [.24, .2, .34], u, { k: .05 }),
      C('head', [0, .62, .1], [0, .86 + hy, .2 + hz], .22, .2, b, { k: .1 }), E('head', H, hr, o.face || b),
      C('legFL', [.18, .42, .14], [.185, .1, .16], lr * 1.12, lr, l, { m: 1 }), E('legFL', [.187, .075, .195], [lr * 1.12, .075, lr * 1.32], foot, { m: 1, k: .04 }),
      C('legBL', [.19, .42, -.36], [.2, .1, -.38], lr * 1.3, lr, l, { m: 1 }), E('legBL', [.2, .075, -.35], [lr * 1.12, .075, lr * 1.32], foot, { m: 1, k: .04 })],
  };
}
// Bipede cucciolo.
function bip(o) {
  const b = o.body, hr = o.hr || [.42, .38, .37], H = [0, 1.14 + (o.hy || 0), .04], f = o.foot || b;
  return {
    H, gait: 'bip', head: { c: H, r: hr[0] }, neck: { p: [0, .8, .02], r: .27, rx: .12 }, back: { p: [0, .62, -.3], rx: 0, s: 1 },
    bones: [['body', 'root', 0, .45, 0], ['head', 'body', 0, .82, .02], ['legBL', 'body', .17, .24, 0], ['armL', 'body', .29, .68, .03], ['tail', 'body', 0, .3, -.26], ['tail2', 'tail', ...(o.tail2 || [0, .3, -.6])], ['earL', 'head', ...(o.ear || [.28, 1.42, .02])]],
    p: [E('body', [0, .5, 0], o.br || [.32, .37, .28], b), E('head', H, hr, o.face || b), E('body', [0, .8, .01], [.2, .14, .18], b, { k: .1 }),
      E('legBL', [.17, .2, .02], [.13, .17, .14], b, { m: 1 }), E('legBL', [.18, .065, .1], [.125, .065, .18], f, { m: 1, k: .04 })],
  };
}
const arm = (col, hand = col, o = {}) => [C('armL', [.28, .68, .03], [.42, .44, .12], .085, .075, col, { m: 1, k: .05, ...o }), E('armL', [.43, .42, .13], [.085, .085, .085], hand, { m: 1, k: .03 })];
const cone = (b, c, r, rot, col, o = {}) => E(b, c, r, col, { rot, m: 1, k: .05, ...o });

/* ---------- schede ---------- */
const S = {};
{ const a = S.cane = quad({ body: '#e2a867', face: '#e2a867', under: '#fff3df', chest: '#fff3df', foot: '#fff3df', ear: [.34, 1.24, .26], tail2: [0, .86, -.66] });
  a.p.push(E('head', [0, .93, .62], [.19, .145, .15], '#fff3df', { k: .06 }), E('head', [0, 1.2, .52], [.08, .2, .13], '#fff3df', { k: .04 }), E('earL', [.42, 1.05, .28], [.1, .25, .15], '#8a5430', { m: 1, k: .035, rot: [0, 0, .22] }), C('tail', [0, .6, -.5], [0, .8, -.66], .08, .075, '#e2a867'), C('tail2', [0, .8, -.66], [0, .97, -.6], .075, .06, '#fff3df'));
  a.paintE = [E('', [.2, 1.12, .58], [.14, .17, .2], '#8a5430')]; a.eye = { x: .19, y: 1.1, r: .068, blush: [.3, .95] }; a.nose = [1.0, .06, .042, DARK]; a.mouth = [.915, .07, .035, 'w']; a.balls = [{ b: 'head', c: [0, .845], on: -.012, r: [.045, .05, .025], col: '#f27b86' }] }
{ const a = S.gatto = quad({ body: '#8f9bb0', under: '#ffffff', chest: '#ffffff', foot: '#ffffff', tail2: [0, .84, -.78], lr: .088 });
  a.p.push(E('head', [.085, .925, .6], [.11, .09, .1], '#ffffff', { m: 1, k: .04 }), cone('earL', [.25, 1.4, .27], [.125, .2, .07], [.1, .15, -.3], '#8f9bb0'), C('tail', [0, .6, -.5], [0, .74, -.76], .065, .06, '#8f9bb0'), C('tail2', [0, .74, -.76], [.05, 1.1, -.74], .06, .052, '#66718a'));
  a.paintE = mirror([cone('', [.25, 1.385, .33], [.075, .14, .06], [.1, .15, -.3], '#ffb3bd')]).map(q => ({ ...q, M: rotM(q.rot) }));
  a.paint = (p, c, b) => { if (b === 'head' && p[1] > 1.2 && p[2] > .1 && Math.abs(p[0]) < .2 && Math.abs((Math.abs(p[0]) + .001) % .105 - .0) < .026) return hex('#66718a'); if (b === 'body' && p[1] > .56 && Math.sin(p[2] * 30) > .55) return hex('#66718a') };
  a.eye = { x: .19, y: 1.08, r: .072, col: '#1f3a2c', blush: [.31, .94] }; a.nose = [.985, .038, .026, '#f0808c']; a.mouth = [.945, .07, .035, 'w'] }
{ const a = S.coniglio = quad({ body: '#fbf6f1', under: '#ffffff', ear: [.13, 1.36, .22], lr: .1, tail2: [0, .66, -.6] }); a.gait = 'hop';
  a.p.push(E('head', [.075, .915, .6], [.1, .08, .09], '#ffffff', { m: 1, k: .05 }), E('earL', [.17, 1.68, .18], [.095, .36, .065], '#fbf6f1', { m: 1, k: .05, rot: [-.12, .1, -.16] }), E('tail', [0, .6, -.56], [.12, .12, .12], '#ffffff', { k: .03 }));
  a.paintE = mirror([E('', [.175, 1.7, .245], [.052, .28, .06], '#ffb6c1', { m: 1, rot: [-.12, .1, -.16] })]).map(q => ({ ...q, M: rotM(q.rot) }));
  a.eye = { x: .2, y: 1.07, r: .068, col: '#4a1f2b', blush: [.31, .93] }; a.nose = [.985, .036, .026, '#f0808c']; a.mouth = [.945, .06, .03, 'w']; a.balls = [{ b: 'head', c: [0, .87], on: -.012, r: [.032, .038, .02], col: '#ffffff' }]; a.head.hz = .02 }
{ const a = S.volpe = quad({ body: '#f07f35', under: '#fff4e6', chest: '#fff4e6', leg: '#f07f35', foot: '#3b2a2a', tail2: [0, .7, -.8], lr: .088 });
  a.p.push(E('head', [0, .92, .62], [.13, .1, .2], '#fff4e6', { k: .08 }), E('head', [.24, .92, .42], [.17, .15, .16], '#fff4e6', { m: 1, k: .06 }), cone('earL', [.27, 1.42, .25], [.135, .23, .07], [.05, .2, -.3], '#f07f35'), E('tail', [0, .62, -.68], [.13, .13, .22], '#f07f35', { rot: [.5, 0, 0] }), E('tail2', [0, .84, -.9], [.17, .2, .18], '#f07f35', { k: .1 }), E('tail2', [0, 1.03, -.93], [.1, .13, .1], '#fff4e6', { k: .06 }));
  a.paintE = mirror([cone('', [.27, 1.4, .31], [.08, .16, .06], [.05, .2, -.3], '#3b2a2a')]).map(q => ({ ...q, M: rotM(q.rot) }));
  a.paint = (p, c, b) => /^leg/.test(b) && p[1] < .2 ? hex('#3b2a2a') : null; a.eye = { x: .19, y: 1.1, r: .066 }; a.nose = [.965, .048, .036, DARK]; a.mouth = [.89, .06, .025, 'w'] }
{ const K = '#2f2d33', a = S.panda = quad({ body: '#ffffff', chest: K, leg: K, foot: K, br: [.35, .32, .42], ear: [.3, 1.33, .2], hr: [.44, .39, .37], lr: .115 });
  a.p.push(E('head', [0, .92, .6], [.15, .11, .12], '#ffffff', { k: .07 }), E('earL', [.32, 1.36, .22], [.125, .125, .08], K, { m: 1, k: .03 }), E('tail', [0, .6, -.55], [.09, .09, .08], '#ffffff', { k: .04 }));
  a.paintE = mirror([E('', [.2, 1.07, .62], [.105, .135, .2], K, { m: 1, rot: [0, 0, .5] })]).map(q => ({ ...q, M: rotM(q.rot) }));
  a.eye = { x: .19, y: 1.09, r: .062, blush: [.33, .93] }; a.nose = [.975, .05, .034, K]; a.mouth = [.915, .06, .03, 'w'] }
{ const M = '#a8551f', a = S.leone = quad({ body: '#f6bf55', under: '#ffe6ad', foot: '#ffe6ad', tail2: [0, .82, -.78], ear: [.3, 1.34, .3] });
  for (let i = 0; i < 13; i++) { const t = i / 13 * 2 * Math.PI, s = Math.sin(t), c = Math.cos(t); a.p.push(E('head', [s * .45, 1.0 + c * .42, .14], [.19, .19, .2], i % 2 ? M : '#bb6427', { k: .035 })) }
  a.p.push(E('head', [0, .98, .05], [.44, .42, .24], M, { k: .06 }), E('head', [.08, .92, .61], [.115, .09, .1], '#ffe6ad', { m: 1, k: .04 }), E('earL', [.27, 1.35, .33], [.09, .09, .06], '#f6bf55', { m: 1, k: .03 }), C('tail', [0, .58, -.5], [0, .74, -.76], .05, .045, '#f6bf55'), C('tail2', [0, .74, -.76], [0, .95, -.8], .045, .04, '#f6bf55'), E('tail2', [0, 1.0, -.8], [.09, .12, .09], M, { k: .03 }));
  a.head.r = .46; a.neck = { p: [0, .62, .22], r: .36, rx: .65 }; a.eye = { x: .18, y: 1.09, r: .064, blush: [.29, .95] }; a.nose = [.985, .055, .038, '#7a3b2a']; a.mouth = [.935, .075, .035, 'w'] }
{ const g = '#7ccb52', y = '#eaf6b8', a = S.rana = quad({ body: g, under: y, chest: y, foot: '#5fae3b', hr: [.48, .31, .39], hy: -.16, br: [.34, .26, .38], tail2: [0, .4, -.6] }); a.gait = 'hop';
  a.p.push(E('head', [.25, 1.14, .34], [.15, .15, .15], g, { m: 1, k: .05 }), E('legBL', [.33, .24, -.3], [.14, .2, .24], g, { m: 1, k: .06 }), E('legBL', [.36, .06, -.12], [.13, .05, .19], '#5fae3b', { m: 1, k: .03 }), E('head', [0, .76, .42], [.38, .14, .24], y, { k: .05 }));
  a.eye = { at: [.26, 1.17, .47], r: .088, white: '#ffffff', out: .2, blush: [.34, .9, '#ff9f8f'] }; a.mouth = [.86, .27, .05, 'u']; a.balls = [{ b: 'head', c: [.045, .96], on: -.006, r: [.012, .012, .012], col: '#467f2c', m: 1 }]; a.neck = { p: [0, .58, .12], r: .33, rx: .45 }; a.head.r = .4; a.paint = (p, c, b, n) => b === 'body' && n[1] > .35 && Math.hypot((p[0] * 6 + 9.5) % 1 - .5, (p[2] * 5 + 9) % 1 - .5) < .2 ? hex('#5fae3b') : null }
{ const W = '#fdfaff', a = S.unicorno = quad({ body: W, under: '#f3ebff', foot: '#c9a7f0', ear: [.24, 1.4, .2], tail2: [0, .62, -.78], hy: .06, lr: .09 }), R = ['#ff8fb8', '#ffb86b', '#ffe066', '#8fe3a1', '#7fc8ff', '#b79bff'];
  a.p.push(E('head', [0, .95, .6], [.17, .14, .17], '#ffe3ee', { k: .09 }), cone('earL', [.25, 1.47, .22], [.075, .14, .05], [0, .1, -.3], W), C('head', [0, 1.42, .45], [0, 1.74, .56], .062, .014, '#ffcf4a', { k: .02 }));
  for (let i = 0; i < 6; i++) { const t = i / 5; a.p.push(E(i < 4 ? 'head' : 'body', [0, 1.5 - t * .78, .24 - Math.sin(t * 2.6) * .32 - t * .08], [.105, .14, .13], R[i], { k: .03 })); a.p.push(E(i < 3 ? 'tail' : 'tail2', [0, .66 - Math.max(0, t - .2) * .52 + t * .06, -.56 - Math.sin(t * 1.9) * .26], [.09, .1, .1], R[i], { k: .035 })) }
  a.p.push(E('head', [.12, 1.42, .47], [.13, .08, .1], R[0], { k: .03, rot: [0, 0, -.4] }), E('head', [.23, 1.33, .47], [.09, .09, .08], R[4], { k: .03 }));
  a.paint = (p, c, b) => p[1] > 1.45 && p[2] > .42 && Math.abs(p[0]) < .06 ? (Math.sin(p[1] * 62 + p[0] * 22) > .2 ? hex('#ffe9a3') : hex('#f6b93b')) : null;
  a.eye = { x: .2, y: 1.13, r: .07, col: '#3b2a66', blush: [.31, .97] }; a.nose = [.965, .014, .014, '#d98fb0', .05]; a.mouth = [.9, .06, .028, 'u']; a.head.hz = -.1; a.head.hy = -.03; a.neck.p = [0, .75, .17] }
{ const g = '#35b3a4', Y = '#ffe39a', O = '#ff8f4a', a = S.drago = bip({ body: g, tail2: [0, .2, -.66], br: [.34, .38, .3], foot: g, ear: [.3, 1.4, 0] });
  a.bones.push(['wingL', 'body', .14, .78, -.24]);
  a.p.push(...arm(g), E('head', [0, 1.02, .34], [.24, .16, .19], g, { k: .09 }), E('body', [0, .46, .09], [.24, .31, .24], Y, { k: .02 }), C('head', [.2, 1.42, -.02], [.29, 1.7, -.12], .06, .025, Y, { m: 1, k: .03 }), E('earL', [.42, 1.2, -.02], [.14, .07, .045], O, { m: 1, k: .03, rot: [0, .4, .45] }),
    C('tail', [0, .28, -.2], [0, .16, -.58], .17, .11, g, { k: .1 }), C('tail2', [0, .16, -.58], [0, .24, -.9], .1, .045, g), E('tail2', [0, .33, -.96], [.12, .13, .05], O, { k: .03 }),
    C('wingL', [.12, .78, -.27], [.5, 1.12, -.42], .045, .035, g, { m: 1, k: .03 }), E('wingL', [.37, .89, -.37], [.24, .19, .035], O, { m: 1, k: .03, rot: [0, .35, .55] }), E('wingL', [.5, .98, -.41], [.11, .2, .032], O, { m: 1, k: .03, rot: [0, .35, -.1] }));
  for (const [b, y, z, s] of [['head', 1.52, -.02, 1], ['head', 1.42, -.24, 1.1], ['head', 1.2, -.36, 1], ['body', .82, -.27, 1], ['body', .58, -.3, 1], ['tail', .38, -.42, .9], ['tail2', .27, -.68, .7]]) a.p.push(E(b, [0, y, z], [.035, .1 * s, .08 * s], O, { k: .025 }));
  a.paint = (p, c, b, n) => b === 'body' && p[2] > .2 && n[2] > .3 && Math.abs(p[0]) < .22 && Math.sin(p[1] * 48) > .8 ? hex('#efc56d') : null;
  a.eye = { x: .19, y: 1.2, r: .074, blush: [.31, 1.04] }; a.nose = [1.1, .016, .014, '#1f7d72', .07]; a.mouth = [.99, .14, .04, 'u']; a.balls = [{ b: 'head', c: [.09, .965], on: -.01, r: [.018, .03, .016], col: '#ffffff', m: 1 }]; a.head.hz = .06; a.head.hy = -.02; a.back = { p: [0, .62, -.32], rx: 0, s: 1 } }
{ const g = '#8ccf5a', Y = '#f4f3b0', D = '#4d9a45', a = S.dinosauro = bip({ body: g, hr: [.4, .35, .38], br: [.34, .38, .32], tail2: [0, .2, -.7] });
  a.p.push(E('head', [0, 1.06, .34], [.3, .21, .26], g, { k: .1 }), E('body', [0, .46, .1], [.24, .3, .25], Y, { k: .02 }), C('armL', [.26, .66, .14], [.33, .56, .32], .06, .055, g, { m: 1, k: .04 }), C('tail', [0, .3, -.2], [0, .16, -.62], .2, .13, g, { k: .1 }), C('tail2', [0, .16, -.62], [0, .2, -1.02], .12, .05, g));
  for (const [b, y, z, s] of [['head', 1.5, .02, .9], ['head', 1.4, -.2, 1.15], ['head', 1.18, -.34, 1.15], ['body', .84, -.28, 1.2], ['body', .58, -.33, 1.2], ['tail', .4, -.48, 1], ['tail2', .29, -.74, .8], ['tail2', .25, -.94, .6]]) a.p.push(E(b, [0, y, z], [.045, .12 * s, .1 * s], '#ff9b57', { k: .025 }));
  a.paint = (p, c, b, n) => /head|body|tail/.test(b) && c[0] < .7 && n[2] < .5 && n[1] > -.2 && Math.hypot((p[1] * 4.1 + 9.2) % 1 - .5, (p[2] * 4.1 + 9.7) % 1 - .5) < .21 ? hex(D) : null;
  a.eye = { x: .22, y: 1.25, r: .07, blush: [.36, 1.05] }; a.nose = [1.16, .016, .014, D, .08]; a.mouth = [1.0, .2, .045, 'u']; a.balls = [.07, .16].map(x => ({ b: 'head', c: [x, 1.0 - .04 * (1 - (x / .2) ** 2) - .02], on: -.012, r: [.02, .028, .018], col: '#ffffff', m: 1 })); a.head.hz = .08; a.head.hy = -.02; a.back = { p: [0, .62, -.36], rx: 0, s: 1 } }
{ const n = '#34456b', a = S.pinguino = bip({ body: n, foot: '#ffa733', br: [.36, .42, .31], hr: [.4, .36, .35], hy: -.04 }); a.gait = 'waddle';
  a.p.push(E('body', [0, .46, .07], [.29, .36, .27], '#ffffff', { k: .02 }), E('head', [.13, 1.05, .14], [.2, .22, .25], '#ffffff', { m: 1, k: .03 }), E('head', [0, 1.03, .4], [.095, .05, .12], '#ffa733', { k: .02 }), E('armL', [.38, .52, .02], [.055, .24, .12], n, { m: 1, k: .03, rot: [0, 0, .28] }), E('tail', [0, .16, -.3], [.1, .05, .12], n), E('head', [0, 1.46, .0], [.035, .1, .05], n, { k: .04, rot: [-.5, 0, 0] }));
  a.eye = { x: .16, y: 1.14, r: .062, blush: [.27, 1.0] }; a.head.hy = -.05; a.head.hz = .02; a.back.p = [0, .62, -.31] }
{ const n = '#a9713f', a = S.gufo = bip({ body: n, foot: '#f5a53a', br: [.37, .42, .32], hr: [.43, .37, .35], hy: -.08, ear: [.27, 1.36, 0] }); a.gait = 'waddle';
  a.p.push(E('body', [0, .46, .08], [.28, .34, .27], '#f7e3bf', { k: .02 }), E('head', [.165, 1.08, .19], [.19, .2, .19], '#fff1d6', { m: 1, k: .02 }), E('head', [0, .98, .39], [.05, .08, .07], '#f5a53a', { k: .015 }), cone('earL', [.3, 1.4, .03], [.08, .17, .06], [0, 0, -.45], '#7d4f29'), E('armL', [.38, .52, 0], [.07, .28, .18], '#7d4f29', { m: 1, k: .03, rot: [0, 0, .2] }), E('tail', [0, .17, -.3], [.13, .05, .15], '#7d4f29'));
  a.paint = (p, c, b, m) => b === 'body' && p[2] > .22 && m[2] > .4 && Math.abs(p[0]) < .24 && p[1] < .68 && Math.hypot((p[0] * 7 + (Math.floor(p[1] * 9) % 2) * .5 + 9.5) % 1 - .5, (p[1] * 9) % 1 - .5) < .24 ? hex('#cf9a5e') : null;
  a.eye = { x: .165, y: 1.09, r: .085, white: '#ffc93c' }; a.back.p = [0, .62, -.32]; a.head.hz = .02 }
{ const n = '#9a6440', a = S.orso = quad({ body: n, under: '#c99a6b', br: [.35, .32, .43], lr: .115, hr: [.43, .38, .37], foot: '#7d4d2f' });
  a.p.push(E('head', [0, .92, .61], [.17, .125, .13], '#e8c79c', { k: .05 }), E('earL', [.31, 1.35, .22], [.125, .125, .08], n, { m: 1, k: .03 }), E('tail', [0, .6, -.56], [.09, .09, .08], n, { k: .04 }));
  a.paintE = mirror([E('', [.31, 1.35, .3], [.07, .07, .05], '#e8c79c', { m: 1 })]); a.eye = { x: .19, y: 1.1, r: .062, blush: [.31, .95, '#e88a78'] }; a.nose = [.985, .062, .042, DARK]; a.mouth = [.915, .065, .032, 'w'] }
{ const O = '#f79b3c', K = '#3a2a28', a = S.tigre = quad({ body: O, under: '#ffffff', foot: '#ffffff', tail2: [0, .84, -.78] });
  a.p.push(E('head', [.085, .92, .6], [.12, .1, .1], '#ffffff', { m: 1, k: .04 }), E('head', [.27, .9, .36], [.15, .13, .15], '#ffffff', { m: 1, k: .05 }), E('earL', [.29, 1.36, .24], [.115, .115, .07], O, { m: 1, k: .03 }), C('tail', [0, .6, -.5], [0, .76, -.76], .062, .058, O), C('tail2', [0, .76, -.76], [.04, 1.08, -.76], .058, .055, O));
  a.paintE = mirror([E('', [.29, 1.36, .31], [.065, .065, .05], '#ffffff', { m: 1 })]);
  a.paint = (p, c, b) => { const x = Math.abs(p[0]); if (c[2] > .55) return null; if (b === 'body' && p[1] > .36 && Math.sin(p[2] * 27 + x * 5) > .55 - Math.max(0, .5 - p[1])) return hex(K); if (/^leg/.test(b) && Math.sin(p[1] * 42) > .6 && x > .2) return hex(K); if (/tail/.test(b) && Math.sin((p[1] - p[2]) * 30) > .35) return hex(K);
    if (b === 'head') { if (p[2] > .15 && p[1] > 1.2 && (x < .022 && p[1] < 1.38 || Math.abs(p[1] - 1.24 - x * .25) < .02 && x < .15 || Math.abs(p[1] - 1.32 - x * .25) < .02 && x < .12)) return hex(K); if (x > .33 && [1.0, 1.1, 1.2].some(y => Math.abs(p[1] - y + (x - .33) * .4) < .023)) return hex(K); if (p[2] < .1 && Math.sin(p[1] * 34) > .5) return hex(K) } };
  a.eye = { x: .185, y: 1.09, r: .064, blush: [.3, .95] }; a.nose = [.985, .05, .035, '#e2727c']; a.mouth = [.935, .075, .035, 'w'] }
{ const K = '#3a3436', a = S.mucca = quad({ body: '#ffffff', foot: '#5b4a48', ear: [.4, 1.2, .24], tail2: [0, .5, -.68], br: [.34, .31, .43] });
  a.p.push(E('head', [0, .88, .6], [.22, .15, .15], '#ffb9bd', { k: .05 }), E('earL', [.48, 1.18, .22], [.15, .075, .06], K, { m: 1, k: .04, rot: [0, .2, -.25] }), C('head', [.17, 1.36, .24], [.26, 1.53, .24], .055, .03, '#f1dfb8', { m: 1, k: .02 }), C('tail', [0, .62, -.52], [0, .46, -.68], .035, .03, '#ffffff'), C('tail2', [0, .46, -.68], [0, .34, -.7], .03, .03, '#ffffff'), E('tail2', [0, .28, -.7], [.06, .09, .06], K, { k: .02 }));
  a.paintE = [E('', [.25, 1.16, .5], [.2, .23, .3], K), E('', [-.3, .62, -.2], [.18, .16, .19], K), E('', [.28, .54, -.4], [.16, .2, .15], K), E('', [.1, .84, -.05], [.16, .1, .13], K), E('', [-.3, 1.3, .05], [.17, .16, .2], K)];
  a.eye = { x: .19, y: 1.12, r: .066, blush: null }; a.nose = [.93, .022, .03, '#d9777f', .085]; a.mouth = [.835, .08, .03, 'u']; a.head.hy = -.02 }
{ const n = '#8d5a3a', F = '#f6d2a8', a = S.scimmia = bip({ body: n, foot: F, ear: [.42, 1.14, 0], tail2: [0, .32, -.6], br: [.29, .36, .26] });
  a.p.push(...arm(n, F), E('head', [.12, 1.2, .2], [.18, .18, .19], F, { m: 1, k: .03 }), E('head', [0, 1.03, .26], [.24, .17, .18], F, { k: .05 }), E('earL', [.47, 1.14, .0], [.125, .14, .06], n, { m: 1, k: .03 }), E('body', [0, .47, .09], [.2, .27, .2], F, { k: .02 }), E('head', [0, 1.51, .03], [.07, .09, .07], n, { k: .05 }),
    C('tail', [0, .24, -.22], [0, .22, -.52], .05, .045, n), C('tail', [0, .22, -.52], [0, .46, -.72], .045, .045, n), C('tail2', [0, .46, -.72], [0, .74, -.64], .045, .04, n), C('tail2', [0, .74, -.64], [0, .7, -.48], .04, .035, n));
  a.paintE = mirror([E('', [.48, 1.14, .06], [.075, .09, .05], F, { m: 1 })]); a.eye = { x: .145, y: 1.2, r: .066, blush: [.28, 1.05] }; a.nose = [1.1, .014, .014, '#8d5a3a', .03]; a.mouth = [1.02, .11, .045, 'u']; a.head.hy = -.06; a.back.p = [0, .62, -.27] }
{ const Y = '#ffd466', a = S.giraffa = quad({ body: Y, under: '#fff0c4', foot: '#8a5a3a', hy: .42, hz: .06, hr: [.35, .32, .33], ear: [.33, 1.62, .3], tail2: [0, .46, -.64], br: [.29, .28, .38], lr: .085 });
  a.bones[1] = ['head', 'body', 0, 1.2, .26];
  a.p.push(C('body', [0, .62, .06], [0, 1.1, .24], .2, .15, Y, { k: .1 }), C('head', [0, 1.1, .24], [0, 1.35, .32], .15, .15, Y), E('head', [0, 1.34, .62], [.17, .125, .15], '#ffe9b0', { k: .07 }), E('earL', [.4, 1.6, .3], [.13, .065, .05], Y, { m: 1, k: .04, rot: [0, .2, .3] }), C('head', [.12, 1.72, .32], [.15, 1.92, .3], .035, .03, Y, { m: 1, k: .03 }), E('head', [.152, 1.95, .3], [.058, .058, .058], '#8a5a3a', { m: 1, k: .015 }), C('tail', [0, .6, -.48], [0, .42, -.64], .032, .028, Y), E('tail2', [0, .36, -.66], [.05, .08, .05], '#8a5a3a', { k: .02 }));
  a.paint = (p, c, b, n) => { if (b.startsWith('ear') || p[1] > 1.4 && p[2] > .36 || p[1] < .24 || c[2] > .6 || p[1] > 1.7) return null; const q = p.map(v => v * 5.2 + 20); let d1 = 9, d2 = 9; for (let i = -1; i < 2; i++)for (let j = -1; j < 2; j++)for (let k = -1; k < 2; k++) { const g = [Math.floor(q[0]) + i, Math.floor(q[1]) + j, Math.floor(q[2]) + k], h = s => { const v = Math.sin(g[0] * 127.1 + g[1] * 311.7 + g[2] * 74.7 + s * 53.3) * 43758.5; return v - Math.floor(v) }, d = Math.hypot(g[0] + .15 + h(1) * .7 - q[0], g[1] + .15 + h(2) * .7 - q[1], g[2] + .15 + h(3) * .7 - q[2]); if (d < d1) { d2 = d1; d1 = d } else if (d < d2) d2 = d } return d2 - d1 > .17 ? hex('#c97a3a') : null };
  a.eye = { x: .175, y: 1.53, r: .064, blush: [.27, 1.39] }; a.nose = [1.38, .014, .016, '#b9803f', .05]; a.mouth = [1.31, .075, .03, 'u']; a.neck = { p: [0, .98, .19], r: .19, rx: .35 }; a.head.hy = -.02 }
{ const g = '#8fcf7a', a = S.tartaruga = quad({ body: g, under: '#f3e7b3', hr: [.36, .33, .34], hy: -.13, hz: .16, br: [.3, .22, .38], lr: .105, tail2: [0, .3, -.66] });
  a.p.push(E('body', [0, .58, -.18], [.45, .37, .5], '#b9743f', { k: .02 }), E('body', [0, .42, -.18], [.49, .085, .54], '#e8c27a', { k: .03 }), C('tail', [0, .32, -.6], [0, .28, -.78], .06, .03, g));
  a.paint = (p, c, b) => { if (b !== 'body' || p[1] < .5 || c[1] > .62) return null; const x = p[0] * 3.4, z = (p[2] + .18) * 3.4, r = Math.hypot(x, z), t = Math.atan2(z, x); return r < .74 ? (r > .66 ? hex('#8a5128') : hex('#d18a4c')) : Math.abs(Math.sin(t * 3)) < .09 ? hex('#8a5128') : null };
  a.eye = { x: .17, y: .97, r: .066, blush: [.27, .83] }; a.nose = [.89, .012, .012, '#5d9c4c', .035]; a.mouth = [.81, .11, .04, 'u']; a.neck = { p: [0, .64, .3], r: .235, rx: .7 }; a.back = { p: [0, .94, -.2], rx: -1.35, s: .9 } }
{ const c = '#f0768f', L = '#ffc2cb', a = S.polpo = bip({ body: c, hr: [.46, .43, .41], hy: -.16 }); a.gait = 'slide'; a.head.r = .42;
  a.bones = [['body', 'root', 0, .4, 0], ['head', 'body', 0, .55, 0], ['tail', 'body', 0, .3, -.2], ['tail2', 'tail', 0, .1, -.4], ['earL', 'head', .3, 1.2, 0]]; a.p = [E('head', [0, .95, 0], [.45, .46, .42], c), E('body', [0, .5, 0], [.33, .24, .31], c, { k: .12 })];
  for (let i = 0; i < 8; i++) { const t = (i + .5) / 8 * 2 * Math.PI, s = Math.sin(t), z = Math.cos(t), B = 't' + i; a.bones.push([B, 'body', s * .22, .36, z * .22]); a.p.push(C(B, [s * .2, .38, z * .2], [s * .42, .13, z * .42], .115, .09, c, { k: .05 }), C(B, [s * .42, .13, z * .42], [s * .64, .1, z * .64], .09, .055, c, { k: .05 }), E(B, [s * .69, .15, z * .69], [.055, .06, .055], c, { k: .05 })) }
  a.paint = (p, k, b, n) => /^t\d/.test(b) && n[1] < -.15 ? hex(L) : b === 'head' && p[1] > 1.12 && [[.22, 1.3, .2, .07], [-.28, 1.22, .18, .055], [.05, 1.4, -.1, .08], [-.12, 1.36, .22, .035], [.3, 1.2, -.18, .07], [-.24, 1.3, -.14, .06]].some(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < q[3] + .03) ? hex('#d9566f') : null;
  a.eye = { x: .19, y: .95, r: .08, blush: [.31, .8, '#ff5f7d'] }; a.mouth = [.8, .07, .035, 'u']; a.neck = { p: [0, .56, 0], r: .345, rx: .05 }; a.back = { p: [0, .72, -.37], rx: .1, s: 1 } }
{ const g = '#93a9c4', a = S.elefante = quad({ body: g, under: '#b9c9dc', br: [.36, .33, .43], lr: .125, hr: [.4, .37, .35], ear: [.3, 1.1, .16], tail2: [0, .46, -.64] });
  a.bones.push(['trunk', 'head', 0, .94, .6], ['trunk2', 'trunk', 0, .64, .74]);
  a.p.push(E('earL', [.52, 1.06, .13], [.25, .29, .05], g, { m: 1, k: .05, rot: [0, -.35, .1] }), C('head', [0, 1.0, .5], [0, .9, .64], .13, .115, g, { k: .06 }), C('trunk', [0, .9, .64], [0, .64, .74], .11, .085, g), C('trunk2', [0, .64, .74], [0, .54, .9], .083, .072, g), C('trunk2', [0, .54, .9], [0, .66, 1.02], .072, .068, g), C('head', [.15, .86, .55], [.19, .78, .7], .038, .022, '#fffaf0', { m: 1, k: .015 }), C('tail', [0, .6, -.52], [0, .42, -.64], .03, .026, g), E('tail2', [0, .36, -.65], [.045, .07, .045], '#5c6f88', { k: .02 }));
  a.paintE = mirror([E('', [.52, 1.05, .2], [.17, .2, .07], '#ffc4cb', { m: 1, rot: [0, -.35, .1] })]).map(q => ({ ...q, M: rotM(q.rot) }));
  a.paint = (p, c, b) => /^leg/.test(b) && p[1] < .07 && p[2] > (b.startsWith('legF') ? .27 : -.27) ? hex('#dfe8f2') : null; a.eye = { x: .2, y: 1.1, r: .064, blush: [.3, .96] } }

const ORDER = ['cane', 'gatto', 'coniglio', 'volpe', 'panda', 'leone', 'rana', 'unicorno', 'drago', 'dinosauro', 'pinguino', 'gufo', 'orso', 'tigre', 'mucca', 'scimmia', 'giraffa', 'tartaruga', 'polpo', 'elefante'];
const mf = new URL('animali.json', OUT), only = process.argv.slice(2), meta = existsSync(mf) ? JSON.parse(readFileSync(mf)) : {};
for (const n of ORDER) if (!only.length || only.includes(n)) { meta[n] = build(n, S[n]); build(n, S[n], '.lo') }
writeFileSync(mf, JSON.stringify(Object.fromEntries(ORDER.map(n => [n, meta[n]]))));
