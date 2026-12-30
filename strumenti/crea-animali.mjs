// Scolpisce gli animali e le creature e li salva in ../modelli. Uso: node strumenti/crea-animali.mjs [nome…]
// Con --misure rifà solo i punti di aggancio degli accessori, senza toccare i modelli.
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
// R: scatola dagli spigoli tondi, r = mezze misure, rr = quanto è tonda.
const R = (b, c, r, col, o = {}) => ({ t: 2, b, c, r, rr: .05, col: hex(col), k: .07, ...o });
const flip = p => p.t === 1 ? { ...p, b: flipB(p.b), a: [-p.a[0], p.a[1], p.a[2]], z: [-p.z[0], p.z[1], p.z[2]] } : { ...p, b: flipB(p.b), c: [-p.c[0], p.c[1], p.c[2]], rot: p.rot && [p.rot[0], -p.rot[1], -p.rot[2]] };
const mirror = l => l.flatMap(p => p.m ? [p, flip(p)] : [p]);
function dist(p, q) {
  if (q.t === 1) { const d = sub(q.z, q.a), h = clamp(dot(sub(p, q.a), d) / dot(d, d), 0, 1); return len(sub(p, add(q.a, mul(d, h)))) - mix(q.r1, q.r2, h) }
  let v = sub(p, q.c); if (q.M) v = mT(q.M, v);
  if (q.t) { const e = v.map((x, i) => Math.abs(x) - q.r[i] + q.rr); return Math.hypot(...e.map(x => Math.max(x, 0))) + Math.min(0, Math.max(...e)) - q.rr }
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
  for (const q of pr) for (const [c, r] of q.t === 1 ? [[q.a, q.r1], [q.z, q.r2]] : [[q.c, Math.max(...q.r)]]) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], c[i] - r - .1); hi[i] = Math.max(hi[i], c[i] + r + .1) }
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
    // Il disegno si legge in più punti vicini: così macchie e strisce hanno il bordo morbido e non a scalini.
    if (A.paint) { const h = STEP * .45, c0 = col; col = mul([[0, 0, 0], [h, 0, 0], [-h, 0, 0], [0, h, 0], [0, -h, 0], [0, 0, h], [0, 0, -h]].reduce((s, d) => add(s, A.paint(add(p, d), c0, top, n) || c0), [0, 0, 0]), 1 / 7) }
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

/* ---------- misure per gli accessori ---------- */
// Tutto quello che serve a zoo3d.js per adattare da solo cappelli, collane e oggetti da schiena a ogni corpo.
const NECK = { balena: { p: [0, .5, -.1], rx: 1.0 }, slime: { p: [0, .37, 0], rx: .2 }, robot: { p: [0, .73, 0], rx: .3, w: .29, l: .3 }, coccinella: { p: [0, .5, .2], rx: 1.05 }, fantasma: { p: [0, .62, 0], rx: .12 }, polpo: { p: [0, .54, 0], rx: .1 }, leone: { p: [0, .62, .22], rx: .65, w: .36, l: .36 }, unicorno: { p: [0, .74, .155], rx: .5, w: .25, l: .25 }, zebra: { p: [0, .74, .155], rx: .5, w: .25, l: .25 } };
function misure(name, A) {
  const pr = mirror(A.p).map(q => q.rot ? { ...q, M: rotM(q.rot) } : q), R = v => Math.round(v * 1000) / 1000, vol = q => q.t === 1 ? 0 : q.r[0] * q.r[1] * q.r[2], mid = q => q.r.slice().sort((a, b) => a - b)[1], thin = q => q.t === 1 ? Math.min(q.r1, q.r2) < .07 : Math.min(...q.r) < .056;
  const heads = pr.filter(q => q.b === 'head').sort((a, b) => vol(b) - vol(a)), sk = heads[0], stalk = !!A.eye.at;
  // Orecchie, corna, antenne, ciuffi e occhi sporgenti, ciascuno come capsula [da, a, raggi].
  const ap = [], isAp = new Set();
  for (const q of pr) {
    if (!/^(head|ear)/.test(q.b) || q === sk) continue; let a, z, r1, r2;
    if (q.t === 1) [a, z, r1, r2] = [q.a, q.z, q.r1, q.r2]; else { if (q.b === 'head' && mid(q) > .085 && !stalk) continue; const i = q.r.indexOf(Math.max(...q.r)), u = [0, 0, 0], m = mid(q) * .85; u[i] = Math.max(0, q.r[i] - m * .6); const d = q.M ? mV(q.M, u) : u; [a, z, r1, r2] = [sub(q.c, d), add(q.c, d), m, m] }
    if (Math.max(a[1] + r1, z[1] + r2) < sk.c[1] + sk.r[1] * .72 || (stalk && Math.min(a[1], z[1]) < sk.c[1])) continue; isAp.add(q); ap.push([...a, ...z, r1, r2].map(v => Math.round(v * 100) / 100));
  }
  // Profilo della testa dall’alto: altezza al centro e a .2 di lato, da .35 dietro a .35 davanti.
  const fs = field(pr.filter(q => q.b === 'head' && !isAp.has(q) && !(q.t !== 1 && Math.min(...q.r) < .05 && q !== sk))), hz = [], hx = [];
  const down = (x, z) => { const p = trace(fs, [x, 3, z], [0, -1, 0]); return p[1] > .1 && fs(p) < .02 ? p[1] : 0 };
  for (let i = -7; i <= 7; i++) { hz.push(R(down(0, sk.c[2] + i * .05))); hx.push(R(down(.2, sk.c[2] + i * .05))) }
  const side = z => { const p = trace(fs, [2, sk.c[1], z], [-1, 0, 0]); return fs(p) < .02 ? Math.max(0, p[0]) : 0 };
  // Collo: sezione del corpo nel piano del collare.
  const nk = { ...A.neck, ...(NECK[name] || {}) }, fb = field(pr.filter(q => /^(body|head)$/.test(q.b) && !thin(q))), M = rotM([nk.rx, 0, 0]), ray = (t, c = nk.p) => { const d = mV(M, [Math.sin(t), 0, Math.cos(t)]); let k = 0; while (k < 1.2 && fb(add(c, mul(d, k))) < 0) k += .004; return k };
  let c = nk.p; for (let i = 0; i < 4; i++) { const k = (ray(0, c) - ray(Math.PI, c)) / 2; if (!nk.w && (NECK[name] || Math.abs(k) < .12)) c = add(c, mV(M, [0, 0, k])) }
  const cap = v => NECK[name] ? v : clamp(v, nk.r * .8, nk.r * 1.22), rw = nk.w || cap(Math.max(ray(Math.PI / 2, c), ray(Math.PI / 4, c) * .92)), rl = nk.l || cap((ray(0, c) + ray(Math.PI, c)) / 2);
  // Inclinazione del petto sotto il collare: i ciondoli ci si appoggiano.
  const F = add(c, mV(M, [0, 0, rl])), q = Math.min(.2, F[1] * .5), pz = trace(fb, [0, F[1] - q, 2], [0, 0, -1])[2], tilt = clamp(Math.atan2(pz - F[2], q), 0, .6); // se il petto rientra il ciondolo pende dritto
  // Schiena: punto e pendenza veri della superficie.
  const bk = A.back, fk = field(pr.filter(q => (q.b === 'body' || /polpo|slime/.test(name) && q.b === 'head') && !thin(q))), flat = bk.rx < -.8, th0 = -bk.rx, on = [0, Math.sin(th0), -Math.cos(th0)], up = [0, Math.cos(th0), Math.sin(th0)], p0 = flat ? [0, bk.p[1], Math.min(bk.p[2], -.24)] : bk.p, hit = u => trace(fk, add(p0, add(mul(on, 1.5), mul(up, u))), mul(on, -1));
  const h = (flat ? [-.2, -.1, 0] : [-.13, 0, .13]).map(hit), a = h[0], z = h[2], th = Math.atan2(z[2] - a[2], z[1] - a[1]), cp = h[flat ? 2 : 1], tl = pr.filter(q => /^tail/.test(q.b)), ft = tl.length ? field(tl) : () => 9;
  let L = .82; if (!flat) for (let y = cp[1]; y > .05; y -= .02) { const p = trace(ft, [0, y, -2.5], [0, 0, 1]); if (ft(p) < .02 && p[2] < cp[2] - .06) { L = clamp(cp[1] + .22 - y - .03, .42, .82); break } }
  // Dorso dei quadrupedi a fette: [z, altezza, raggi a 0, .3, .6, .9, 1.2 radianti dall’asse ya]. I mantelli ci si appoggiano sopra.
  const dr = [], ya = cp[1] - .3, fa = field(pr.filter(q => /^(body|leg)/.test(q.b))); if (flat) for (let i = 0; i < 9; i++) {
    const zz = cp[2] + .15 - i * .08, p = trace(fk, [0, 3, zz], [0, -1, 0]); if (fk(p) > .02 || p[1] < cp[1] - .3) break;
    dr.push([zz, Math.min(p[1], i > 1 ? 9 : cp[1] + .06), ...[0, .3, .6, .9, 1.2].map(a => Math.max(...[-.04, 0, .04].flatMap(e => [-.1, 0, .1].map(b => { const d = [Math.sin(a + b), Math.cos(a + b), 0], o = [0, ya, zz + e]; const h = trace(fa, add(o, mul(d, i < 2 && a < .5 ? .46 : 1.2)), mul(d, -1)); return fa(h) < .02 ? Math.max(.05, h[0] * d[0] + (h[1] - ya) * d[1]) : .05 }))))].map(R));
  }
  // Quanto è largo il corpo ogni 10 cm di altezza, dove si appoggiano i giochi.
  const fl = field(pr), wd = Array.from({ length: 17 }, (_, i) => R(Math.max(...[-.05, .05, .15, .25, .35, .45, .55, .65].map(z => { const p = trace(fl, [3, .05 + i * .1, z], [-1, 0, 0]); return fl(p) < .02 ? p[0] : 0 }))));
  return { sk: [...sk.c, ...sk.r].map(R).concat(sk.t === 2 ? 1 : 0), ap, hz, hx, sd: [side(sk.c[2] + .1), side(sk.c[2])].map(R), stalk: stalk ? 1 : 0, neck: { p: c.map(R), w: R(rw), l: R(rl), rx: nk.rx, t: R(tilt) }, back: { p: cp.map(R), th: R(th), flat: flat ? 1 : 0, ya: R(ya), s: bk.s, L: R(L), dr }, wd };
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

/* ---------- le 30 creature arrivate con la versione 12 ---------- */
const rotd = l => mirror(l).map(q => q.rot ? { ...q, M: rotM(q.rot) } : q);
// Punti ben distribuiti su un ellissoide: riccioli, aculei, ciuffi.
const spread = (n, c, r, f) => { for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996, d = [Math.sin(a) * q, y, Math.cos(a) * q]; f([c[0] + d[0] * r[0], c[1] + d[1] * r[1], c[2] + d[2] * r[2]], d, i) } };
{ const c = '#ffb0c0', d = '#ff8ba4', a = S.maiale = quad({ body: c, under: '#ffd3db', foot: '#c96f84', ear: [.27, 1.32, .34], br: [.36, .33, .44], lr: .108, tail2: [0, .76, -.66] });
  a.p.push(E('head', [0, .96, .66], [.165, .125, .1], d, { k: .03 }), cone('earL', [.29, 1.36, .4], [.125, .17, .055], [.55, .1, -.4], d), C('tail', [0, .6, -.54], [.08, .7, -.62], .036, .033, d), C('tail', [.08, .7, -.62], [0, .79, -.66], .033, .032, d), C('tail2', [0, .79, -.66], [-.07, .71, -.7], .032, .026, d));
  a.eye = { x: .2, y: 1.13, r: .067, blush: [.32, .95, '#ff7f98'] }; a.nose = [.965, .024, .04, '#b34f68', .06]; a.mouth = [.81, .085, .03, 'u'] }
{ const L = '#fffaf0', F = '#efcfae', a = S.pecora = quad({ body: L, face: F, under: L, chest: L, leg: '#8c7468', foot: '#5f4b44', ear: [.36, 1.12, .24], hr: [.37, .35, .34], br: [.3, .27, .38], lr: .09, tail2: [0, .6, -.68] });
  spread(34, [0, .58, -.14], [.33, .29, .42], p => a.p.push(E('body', p, [.13, .13, .13], L, { k: .025 }))); spread(16, [0, 1.17, .16], [.3, .24, .22], (p, d) => { if (p[1] > 1.1 && p[2] < .4) a.p.push(E('head', p, [.13, .12, .12], L, { k: .025 })) });
  a.p.push(E('head', [0, .92, .56], [.17, .13, .13], '#f7dfc4', { k: .06 }), E('earL', [.46, 1.06, .24], [.16, .07, .06], F, { m: 1, k: .04, rot: [0, .2, -.35] }), E('tail', [0, .58, -.6], [.11, .11, .1], L, { k: .03 }));
  a.eye = { x: .17, y: 1.05, r: .066, blush: [.27, .9] }; a.nose = [.95, .04, .026, '#b5786a']; a.mouth = [.9, .06, .028, 'w']; a.neck = { p: [0, .74, .18], r: .33, rx: .5 }; a.head.hy = -.03 }
{ const Y = '#ffd94d', O = '#ff962e', a = S.pulcino = bip({ body: Y, foot: O, br: [.35, .33, .31], hr: [.43, .39, .38], hy: -.12, tail2: [0, .36, -.4] }); a.gait = 'waddle';
  a.p.push(E('head', [0, .95, .42], [.085, .05, .11], O, { k: .012 }), E('armL', [.36, .5, .0], [.06, .17, .15], '#ffc42e', { m: 1, k: .03, rot: [.2, 0, .35] }), E('tail', [0, .32, -.32], [.1, .07, .12], '#ffc42e', { rot: [.6, 0, 0] }), E('body', [0, .42, .1], [.25, .25, .23], '#ffeaa0', { k: .03 }));
  for (const [x, r] of [[0, 0], [.07, -.5], [-.07, .5]]) a.p.push(E('head', [x, 1.43, -.02], [.032, .11, .03], '#ffc42e', { k: .03, rot: [-.2, 0, r] }));
  a.eye = { x: .19, y: 1.06, r: .066, blush: [.3, .92, '#ff9a6b'] }; a.back.p = [0, .56, -.31]; a.head.hy = -.04; a.neck.p = [0, .72, .02] }
{ const R = '#ea3f45', a = S.pappagallo = bip({ body: R, foot: '#6b6570', br: [.33, .4, .29], hr: [.39, .36, .35], hy: -.04, tail2: [0, .12, -.62] }); a.gait = 'waddle';
  a.p.push(E('head', [.16, 1.08, .2], [.17, .17, .17], '#fff4e6', { m: 1, k: .02 }), E('head', [0, 1.05, .39], [.095, .1, .13], '#3b3540', { k: .015 }), E('head', [0, .97, .47], [.05, .09, .05], '#3b3540', { k: .04 }), E('body', [0, .46, .08], [.22, .28, .24], '#ff7a4a', { k: .03 }),
    E('armL', [.35, .62, 0], [.075, .15, .17], R, { m: 1, k: .03, rot: [0, 0, .2] }), E('armL', [.39, .48, -.03], [.06, .13, .15], '#ffc93c', { m: 1, k: .03, rot: [0, 0, .2] }), E('armL', [.42, .33, -.07], [.05, .15, .12], '#2f7fe0', { m: 1, k: .03, rot: [.2, 0, .2] }),
    C('tail', [0, .26, -.24], [0, .14, -.6], .09, .07, R), C('tail2', [.05, .14, -.58], [.07, .06, -.9], .05, .03, '#2f7fe0'), C('tail2', [-.05, .14, -.58], [-.07, .06, -.9], .05, .03, '#ffc93c'));
  for (const [y, z, r, c] of [[1.47, .06, -.3, R], [1.48, -.06, -.7, '#ffc93c'], [1.42, -.17, -1.1, '#2f7fe0']]) a.p.push(E('head', [0, y, z], [.035, .12, .045], c, { k: .03, rot: [r, 0, 0] }));
  a.eye = { x: .165, y: 1.13, r: .06 }; a.head.hy = -.07; a.back.p = [0, .62, -.29] }
{ const G = '#76839a', W = '#eef2f8', a = S.lupo = quad({ body: G, under: W, chest: W, foot: W, tail2: [0, .7, -.8], lr: .095 });
  a.p.push(E('head', [0, .92, .62], [.135, .11, .19], W, { k: .07 }), E('head', [.26, .92, .38], [.19, .15, .16], W, { m: 1, k: .05 }), cone('earL', [.25, 1.42, .24], [.12, .22, .07], [.05, .15, -.22], G), E('tail', [0, .62, -.68], [.12, .12, .2], G, { rot: [.5, 0, 0] }), E('tail2', [0, .82, -.88], [.15, .19, .16], '#5d697f', { k: .1 }), E('tail2', [0, 1.0, -.92], [.09, .12, .09], W, { k: .06 }), E('body', [0, .66, .26], [.2, .16, .14], W, { k: .06 }));
  a.paintE = rotd([cone('', [.25, 1.4, .3], [.07, .15, .06], [.05, .15, -.22], '#f3b8bf')]); a.paint = (p, c, b) => b === 'head' && p[2] > .2 && p[1] > 1.14 && Math.abs(p[0]) < .05 + (p[1] - 1.14) * .25 ? hex('#5d697f') : null;
  a.eye = { x: .185, y: 1.09, r: .066, col: '#27405f' }; a.nose = [.975, .052, .038, DARK]; a.mouth = [.89, .065, .028, 'w'] }
{ const G = '#a2adbc', a = S.koala = bip({ body: G, foot: '#8a95a5', ear: [.36, 1.28, 0], br: [.34, .37, .3], tail2: [0, .28, -.4] });
  a.p.push(...arm(G), E('earL', [.46, 1.33, 0], [.21, .2, .1], G, { m: 1, k: .03 }), E('body', [0, .47, .1], [.23, .27, .23], '#ffffff', { k: .025 }), E('head', [0, .97, .2], [.24, .14, .18], '#dfe5ec', { k: .06 }), E('tail', [0, .28, -.28], [.07, .07, .06], G));
  spread(9, [.46, 1.33, .02], [.17, .16, .04], p => a.p.push(E('earL', p, [.07, .07, .05], '#dfe5ec', { m: 1, k: .03 })));
  a.paintE = mirror([E('', [.46, 1.32, .1], [.12, .11, .06], '#f6c9d2', { m: 1 })]); a.eye = { x: .2, y: 1.17, r: .062, blush: [.31, 1.02] }; a.nose = [1.09, .062, .1, '#3a3640']; a.mouth = [.95, .07, .03, 'u'] }
{ const F = '#f3d5ab', K = '#7d5a40', a = S.riccio = quad({ body: F, under: '#fff0d8', foot: '#c98f63', hr: [.35, .32, .33], hy: -.2, hz: .12, br: [.33, .26, .38], lr: .085, ear: [.26, 1.02, .42], tail2: [0, .4, -.6] });
  a.p.push(E('body', [0, .56, -.18], [.37, .31, .4], K, { k: .03 }), E('head', [0, .9, .3], [.34, .29, .24], K, { k: .03 }));
  spread(62, [0, .56, -.18], [.37, .31, .4], (p, d, i) => { if (d[1] > -.35 && d[2] < .75) a.p.push(C('body', p, add(p, mul(nor([d[0], d[1] + .15, d[2] - .55]), .15)), .062, .022, i % 3 ? '#8f6a4c' : '#e3c39a', { k: .02 })) });
  spread(30, [0, .9, .3], [.34, .29, .24], (p, d, i) => { if (d[1] > .1 && d[2] < .55) a.p.push(C('head', p, add(p, mul(nor([d[0], d[1] + .2, d[2] - .6]), .13)), .058, .022, i % 3 ? '#8f6a4c' : '#e3c39a', { k: .02 })) });
  a.p.push(E('head', [0, .74, .72], [.11, .09, .14], F, { k: .08 }), E('earL', [.27, 1.0, .5], [.085, .085, .05], '#d9a273', { m: 1, k: .02 }));
  a.eye = { x: .16, y: .87, r: .062, blush: [.25, .74] }; a.nose = [.79, .05, .042, DARK]; a.mouth = [.7, .055, .025, 'w']; a.neck = { p: [0, .56, .24], r: .32, rx: .6 }; a.back = { p: [0, .92, -.24], rx: -1.3, s: .9 }; a.head.r = .37 }
{ const G = '#8b94a3', K = '#3c3f4b', W = '#f1f4f8', a = S.procione = quad({ body: G, under: '#cfd6df', foot: K, tail2: [0, .74, -.84], lr: .09, ear: [.27, 1.34, .24] });
  a.p.push(E('head', [0, .92, .61], [.14, .1, .14], W, { k: .06 }), E('head', [.26, .94, .4], [.18, .14, .15], W, { m: 1, k: .05 }), E('earL', [.28, 1.37, .25], [.115, .14, .07], G, { m: 1, k: .03, rot: [0, 0, -.25] }), E('tail', [0, .62, -.68], [.12, .12, .19], G, { rot: [.5, 0, 0] }), E('tail2', [0, .84, -.88], [.14, .22, .14], G, { k: .1 }));
  a.paintE = [...rotd([E('', [.29, 1.37, .32], [.065, .09, .05], W, { m: 1, rot: [0, 0, -.25] }), E('', [.22, 1.05, .56], [.18, .105, .24], K, { m: 1, rot: [0, 0, -.35] })])]; a.paint = (p, c, b) => /^tail/.test(b) && Math.sin((p[1] - p[2]) * 17) > .1 ? hex(K) : b === 'head' && p[2] > .25 && p[1] > 1.16 && Math.abs(p[1] - 1.21 - Math.abs(p[0]) * .1) < .035 && Math.abs(p[0]) > .05 && Math.abs(p[0]) < .3 ? hex(W) : null;
  a.eye = { x: .185, y: 1.07, r: .062 }; a.nose = [.98, .05, .036, DARK]; a.mouth = [.9, .065, .03, 'w'] }
{ const B = '#8a5f45', L = '#ecd2ae', a = S.lontra = bip({ body: B, foot: '#6d4934', br: [.3, .39, .27], hr: [.41, .35, .36], hy: -.02, ear: [.35, 1.32, 0], tail2: [0, .12, -.64] });
  a.p.push(...arm(B, '#6d4934'), E('body', [0, .5, .09], [.21, .32, .21], L, { k: .02 }), E('head', [0, 1.0, .24], [.27, .17, .18], L, { k: .05 }), E('head', [.075, 1.02, .37], [.105, .085, .08], '#fff1d9', { m: 1, k: .03 }), E('earL', [.37, 1.33, .0], [.085, .085, .05], B, { m: 1, k: .03 }), E('tail', [0, .16, -.42], [.13, .075, .28], B, { k: .1 }), E('tail2', [0, .12, -.76], [.09, .05, .22], '#6d4934', { k: .08 }));
  a.eye = { x: .19, y: 1.17, r: .066, blush: [.31, 1.0] }; a.nose = [1.09, .052, .038, DARK]; a.mouth = [1.03, .07, .032, 'w']; a.balls = [.1, .15].map(x => ({ b: 'head', c: [x, 1.02], on: 0, r: [.009, .009, .009], col: '#7a5540', m: 1 })) }
{ const G = '#58ab55', a = S.coccodrillo = quad({ body: G, under: '#e6f2b4', chest: '#e6f2b4', foot: '#3f8a45', hr: [.37, .27, .33], hy: -.2, hz: .04, br: [.33, .26, .42], lr: .1, tail2: [0, .3, -.9] });
  a.p.push(E('head', [0, .78, .72], [.23, .12, .27], G, { k: .1 }), E('head', [0, .7, .66], [.225, .08, .28], '#e6f2b4', { k: .02 }), E('head', [.19, 1.07, .38], [.125, .125, .12], G, { m: 1, k: .05 }), E('head', [.075, .885, .92], [.05, .04, .05], G, { m: 1, k: .04 }), C('tail', [0, .48, -.46], [0, .34, -.84], .2, .13, G, { k: .1 }), C('tail2', [0, .34, -.84], [0, .36, -1.2], .12, .045, G));
  for (const [b, y, z, s] of [['body', .83, -.02, 1], ['body', .82, -.2, 1.1], ['body', .77, -.38, 1.1], ['tail', .67, -.55, 1], ['tail', .55, -.74, .9], ['tail2', .47, -.93, .8], ['tail2', .44, -1.1, .6]]) for (const x of [-.07, .07]) a.p.push(E(b, [x * s, y, z], [.035, .075 * s, .065 * s], '#3f8a45', { k: .025 }));
  a.eye = { at: [.2, 1.1, .485], r: .072, white: '#fff6cf', out: .15, blush: [.3, .86, '#8fd07a'] }; a.nose = [.905, .018, .014, '#2f6a37', .075]; a.mouth = [.765, .17, -.02, 'u'];
  a.balls = [.05, .13].map(x => ({ b: 'head', c: [x, .735], on: -.012, r: [.02, .032, .018], col: '#ffffff', m: 1 })); a.neck = { p: [0, .6, .18], r: .3, rx: .6 }; a.head.hz = -.12; a.head.r = .37; a.back = { p: [0, .84, -.2], rx: -1.35, s: .95 } }
{ const V = '#9d92bd', L = '#c6bcdc', a = S.ippopotamo = quad({ body: V, under: '#d9d1ea', foot: '#7d729e', br: [.39, .35, .46], lr: .125, hr: [.4, .35, .35], ear: [.27, 1.33, .2], tail2: [0, .52, -.68] });
  a.p.push(E('head', [0, .9, .58], [.31, .2, .22], L, { k: .06 }), E('head', [.12, 1.0, .7], [.075, .06, .06], L, { m: 1, k: .04 }), E('earL', [.28, 1.37, .22], [.08, .095, .055], V, { m: 1, k: .03 }), C('tail', [0, .6, -.56], [0, .5, -.7], .04, .03, V));
  a.paintE = mirror([E('', [.28, 1.37, .28], [.045, .055, .04], '#f3b8d0', { m: 1 })]); a.eye = { x: .2, y: 1.18, r: .062, blush: [.33, 1.04, '#e88fb5'] }; a.nose = [1.015, .024, .02, '#5d5280', .115]; a.mouth = [.84, .2, .045, 'u']; a.balls = [{ b: 'head', c: [.12, .8], on: -.012, r: [.026, .036, .02], col: '#fffdf5', m: 1 }] }
{ const G = '#a3abb8', a = S.rinoceronte = quad({ body: G, under: '#c9cfd8', foot: '#7f8794', br: [.37, .34, .45], lr: .12, hr: [.39, .35, .35], ear: [.28, 1.34, .16], tail2: [0, .5, -.68] });
  a.p.push(E('head', [0, .92, .6], [.21, .16, .19], '#b9c0cb', { k: .08 }), C('head', [0, 1.02, .74], [0, 1.3, .86], .09, .022, '#fff0d0', { k: .02 }), C('head', [0, 1.2, .63], [0, 1.33, .68], .055, .02, '#fff0d0', { k: .02 }), E('earL', [.29, 1.41, .16], [.085, .13, .06], G, { m: 1, k: .03, rot: [0, .2, -.3] }), E('body', [0, .6, .06], [.335, .3, .12], '#949cab', { k: .03 }), E('body', [0, .58, -.36], [.355, .32, .1], '#949cab', { k: .03 }), C('tail', [0, .6, -.56], [0, .48, -.7], .035, .03, G));
  a.paintE = rotd([E('', [.29, 1.41, .22], [.045, .085, .05], '#f0bfc6', { m: 1, rot: [0, .2, -.3] })]); a.eye = { x: .235, y: 1.1, r: .062, blush: [.33, .95] }; a.nose = [.93, .02, .016, '#666e7d', .1]; a.mouth = [.83, .11, .032, 'u']; a.head.hz = -.05 }
{ const K = '#33313a', W = '#ffffff', a = S.zebra = quad({ body: W, under: W, foot: K, ear: [.24, 1.4, .2], tail2: [0, .56, -.74], hy: .06, lr: .09 });
  a.p.push(E('head', [0, .95, .6], [.17, .14, .17], '#4a4652', { k: .07 }), cone('earL', [.25, 1.47, .22], [.08, .15, .05], [0, .1, -.3], W), C('tail', [0, .6, -.5], [0, .56, -.72], .04, .035, W), E('tail2', [0, .46, -.76], [.055, .12, .055], K, { k: .03 }));
  for (let i = 0; i < 7; i++) { const t = i / 6; a.p.push(E(i < 5 ? 'head' : 'body', [0, 1.53 - t * .72, .32 - Math.sin(t * 2.5) * .4], [.06, .13, .11], i % 2 ? W : K, { k: .02 })) }
  a.paint = (p, c, b) => { const x = Math.abs(p[0]); if (c[0] < .5) return null; if (b === 'body' && p[2] < .2 && Math.sin(p[2] * 25 + x * 3) > .3) return hex(K); if (b === 'body' && p[2] >= .2 && x > .07 && Math.sin(p[1] * 34 + x * 6) > .45) return hex(K); if (/^leg/.test(b) && Math.sin(p[1] * 38) > .35) return hex(K); if (b === 'tail' && Math.sin(p[2] * 40) > .3) return hex(K); if (b === 'head' && p[2] > .1 && p[1] > .98 && (x > .3 ? Math.sin(p[1] * 36) > .35 : p[1] > 1.24 && Math.sin((x * 1.1 + (p[1] - 1.24) * .35) * 44) > .35)) return hex(K); if (b === 'head' && p[2] <= .1 && Math.sin(p[1] * 32) > .3) return hex(K) };
  a.eye = { x: .2, y: 1.13, r: .07, blush: [.31, .97] }; a.nose = [.98, .016, .016, '#1f1d25', .055]; a.mouth = [.89, .07, .028, 'u']; a.head.hy = -.04; a.head.hz = -.08 }
{ const B = '#c78a56', L = '#fff0da', H = '#8c6242', a = S.cervo = quad({ body: B, under: L, chest: L, foot: '#5f4433', ear: [.34, 1.24, .2], tail2: [0, .74, -.62], lr: .083 });
  a.p.push(E('head', [0, .92, .61], [.14, .11, .15], L, { k: .06 }), E('earL', [.44, 1.27, .2], [.17, .08, .055], B, { m: 1, k: .03, rot: [0, .2, .3] }), E('tail', [0, .66, -.55], [.075, .1, .075], L, { k: .03 }),
    C('head', [.13, 1.36, .2], [.24, 1.62, .14], .042, .034, H, { m: 1, k: .02 }), C('head', [.24, 1.62, .14], [.2, 1.84, .16], .034, .026, H, { m: 1, k: .02 }), C('head', [.2, 1.53, .16], [.37, 1.62, .2], .03, .024, H, { m: 1, k: .02 }), C('head', [.24, 1.64, .14], [.38, 1.8, .1], .03, .024, H, { m: 1, k: .02 }));
  a.paintE = rotd([E('', [.44, 1.27, .26], [.11, .045, .05], '#ffd3c4', { m: 1, rot: [0, .2, .3] })]); a.paint = (p, c, b, n) => b === 'body' && n[1] > .15 && p[2] < .1 && Math.hypot((p[0] * 5.5 + 9.5) % 1 - .5, (p[2] * 5.5 + 9) % 1 - .5) < .19 ? hex(L) : null;
  a.eye = { x: .19, y: 1.1, r: .072, col: '#3a2416', blush: [.31, .94] }; a.nose = [.98, .052, .038, '#6b3a2c']; a.mouth = [.9, .06, .028, 'w'] }
{ const B = '#cc8b5c', L = '#f8dfbd', a = S.canguro = bip({ body: B, hr: [.36, .33, .35], br: [.33, .4, .3], hy: .02, ear: [.17, 1.44, 0], tail2: [0, .12, -.72] }); a.gait = 'hop';
  a.p.push(E('body', [0, .42, .1], [.24, .3, .24], L, { k: .03 }), E('body', [0, .3, .2], [.21, .15, .16], '#e0ac7c', { k: .02 }), E('body', [0, .5, .33], [.105, .095, .09], B, { k: .015 }), E('body', [.06, .61, .32], [.03, .06, .022], B, { m: 1, k: .015 }), E('head', [0, 1.05, .33], [.15, .12, .16], L, { k: .07 }), cone('earL', [.2, 1.62, .0], [.085, .23, .055], [-.05, .15, -.25], B),
    C('armL', [.25, .72, .08], [.32, .54, .26], .065, .055, B, { m: 1, k: .04 }), E('legBL', [.25, .24, -.04], [.15, .2, .2], B, { m: 1, k: .06 }), E('legBL', [.23, .055, .16], [.095, .055, .26], '#a86c43', { m: 1, k: .03 }), C('tail', [0, .26, -.22], [0, .1, -.64], .15, .09, B, { k: .1 }), C('tail2', [0, .1, -.64], [0, .1, -1.0], .09, .045, B));
  a.paintE = rotd([cone('', [.2, 1.62, .055], [.045, .17, .045], [-.05, .15, -.25], '#ffc9b8')]); a.eye = { x: .17, y: 1.2, r: .064, blush: [.27, 1.06] }; a.nose = [1.11, .052, .036, DARK]; a.mouth = [1.03, .06, .028, 'w'];
  a.balls = [{ b: 'body', c: [.042, .515], on: -.006, r: [.014, .017, .012], col: '#231815', m: 1, g: 1 }, { b: 'body', c: [0, .485], on: -.004, r: [.014, .01, .01], col: DARK }]; a.back.p = [0, .62, -.31]; a.head.r = .37 }
{ const c = '#ff93b4', d = '#ff6c98', a = S.fenicottero = { H: [0, 1.5, .24], gait: 'waddle', head: { c: [0, 1.5, .24], r: .3 }, neck: { p: [0, 1.14, .24], r: .115, rx: .15 }, back: { p: [0, .88, -.26], rx: -.5, s: .9 },
    bones: [['body', 'root', 0, .74, 0], ['head', 'body', 0, 1.2, .24], ['legBL', 'body', .12, .6, 0], ['armL', 'body', .27, .86, .02], ['tail', 'body', 0, .84, -.34], ['tail2', 'tail', 0, .9, -.5], ['earL', 'head', .2, 1.6, .2]],
    p: [E('body', [0, .76, -.02], [.29, .25, .37], c), C('body', [0, .82, .24], [0, 1.02, .33], .13, .085, c, { k: .12 }), C('body', [0, 1.02, .33], [0, 1.2, .24], .085, .08, c), C('head', [0, 1.2, .24], [0, 1.38, .22], .08, .1, c), E('head', [0, 1.5, .24], [.29, .26, .27], c), C('legBL', [.12, .6, 0], [.12, .08, .0], .038, .034, '#ff7f8f', { m: 1, k: .04 }), E('legBL', [.12, .035, .07], [.085, .032, .13], '#ff7f8f', { m: 1, k: .03 }), E('legBL', [.12, .33, 0], [.05, .05, .05], '#ff7f8f', { m: 1, k: .02 }),
      E('armL', [.27, .79, -.06], [.06, .16, .27], d, { m: 1, k: .03, rot: [-.25, 0, .15] }), E('tail', [0, .84, -.4], [.12, .1, .14], d, { rot: [.6, 0, 0] }), C('head', [0, 1.46, .46], [0, 1.4, .62], .075, .055, '#fff1e6', { k: .02 }), C('head', [0, 1.4, .63], [0, 1.31, .68], .052, .03, '#37323c', { k: .02 }), E('head', [0, 1.77, .16], [.03, .08, .04], d, { k: .03, rot: [-.5, 0, 0] })],
    eye: { x: .14, y: 1.54, r: .058, blush: [.21, 1.43, '#ff5f8a'] } }; a.head.hy = -.03 }
{ const B = '#6b93c4', W = '#f7fbff', a = S.squalo = bip({ body: B, foot: '#54789f', br: [.34, .39, .31], hr: [.43, .4, .38], tail2: [0, .2, -.66] });
  a.p.push(E('head', [0, 1.02, .16], [.36, .24, .27], W, { k: .025 }), E('body', [0, .47, .09], [.25, .32, .24], W, { k: .02 }), E('head', [0, 1.3, .22], [.24, .16, .24], B, { k: .1 }), E('armL', [.42, .54, .04], [.17, .07, .12], B, { m: 1, k: .05, rot: [0, .3, -.75] }), E('head', [0, 1.5, -.16], [.04, .2, .15], B, { k: .04, rot: [-.5, 0, 0] }), C('tail', [0, .3, -.2], [0, .24, -.6], .17, .085, B, { k: .1 }), E('tail2', [0, .4, -.74], [.04, .2, .1], B, { k: .05, rot: [-.5, 0, 0] }), E('tail2', [0, .16, -.74], [.035, .13, .08], B, { k: .05, rot: [.6, 0, 0] }));
  a.paint = (p, c, b) => b === 'head' && Math.abs(p[0]) > .33 && p[2] > -.1 && p[2] < .14 && p[1] > .98 && p[1] < 1.18 && Math.sin(p[2] * 78) > .72 ? hex('#456a95') : null;
  a.eye = { x: .23, y: 1.2, r: .064, blush: [.34, 1.07] }; a.nose = [1.27, .014, .012, '#456a95', .06]; a.mouth = [1.03, .19, .055, 'u']; a.balls = [.045, .125].map((x, i) => ({ b: 'head', c: [x, .955 + i * .017], on: -.01, r: [.022, .032, .018], col: '#ffffff', m: 1 })); a.head.hz = .1; a.head.hy = -.02 }
{ const B = '#4f9fe0', W = '#eef8ff', a = S.balena = { H: [0, .72, .16], gait: 'float', head: { c: [0, .72, .16], r: .46 }, neck: { p: [0, .55, .06], r: .52, rx: -.05 }, back: { p: [0, .98, -.36], rx: -1.05, s: .95 },
    bones: [['body', 'root', 0, .6, -.1], ['head', 'body', 0, .66, 0], ['armL', 'body', .44, .46, .08], ['tail', 'body', 0, .66, -.56], ['tail2', 'tail', 0, .86, -.86], ['earL', 'head', .3, 1.1, .1]],
    p: [E('head', [0, .68, .12], [.53, .45, .5], B), E('body', [0, .66, -.24], [.46, .4, .5], B, { k: .12 }), E('head', [0, .52, .16], [.47, .3, .47], W, { k: .025 }), E('body', [0, .5, -.16], [.38, .27, .42], W, { k: .025 }), C('tail', [0, .66, -.6], [0, .84, -.86], .24, .1, B, { k: .1 }), E('tail2', [.17, .97, -.95], [.2, .05, .12], B, { m: 1, k: .06, rot: [.3, .35, .35] }), E('armL', [.55, .4, .12], [.2, .05, .13], B, { m: 1, k: .05, rot: [0, .35, -.45] })],
    eye: { x: .31, y: .74, r: .07, blush: [.4, .6, '#ff9db0'] }, mouth: [.6, .17, .05, 'u'] }; a.paint = (p, c, b, n) => c[0] > .85 && p[1] < .46 && Math.sin(p[0] * 46) > .62 ? hex('#c3dff5') : p[1] > 1.02 && p[2] > -.12 && p[2] < .02 && Math.abs(p[0]) < .06 ? hex('#2f76b5') : null }
{ const Y = '#ffcf3a', K = '#3b3038', a = S.ape = { H: [0, .98, .12], gait: 'float', head: { c: [0, .98, .12], r: .4 }, neck: { p: [0, .68, .06], r: .24, rx: .2 }, back: { p: [0, .56, -.34], rx: -.35, s: .9 },
    bones: [['body', 'root', 0, .5, -.04], ['head', 'body', 0, .74, .08], ['armL', 'body', .22, .5, .16], ['legBL', 'body', .12, .28, .02], ['wingL', 'body', .1, .68, -.24], ['tail', 'body', 0, .3, -.3], ['earL', 'head', .16, 1.3, .14]],
    p: [E('head', [0, .98, .12], [.42, .37, .37], Y), E('body', [0, .47, -.06], [.31, .33, .34], Y), E('body', [0, .74, .06], [.17, .12, .16], Y, { k: .08 }), C('tail', [0, .3, -.32], [0, .2, -.46], .07, .02, K, { k: .03 }), C('armL', [.22, .56, .16], [.31, .42, .28], .05, .05, K, { m: 1, k: .03 }), C('legBL', [.12, .24, .04], [.13, .1, .08], .05, .055, K, { m: 1, k: .03 }), C('earL', [.13, 1.3, .16], [.21, 1.52, .24], .026, .024, K, { m: 1, k: .02 }), E('earL', [.225, 1.56, .26], [.06, .06, .06], K, { m: 1, k: .015 }),
      E('wingL', [.36, .92, -.32], [.29, .17, .048], '#dff4ff', { m: 1, k: .02, rot: [0, .35, .55] }), E('wingL', [.32, .66, -.32], [.2, .12, .046], '#c8eaff', { m: 1, k: .02, rot: [0, .35, .0] })],
    eye: { x: .19, y: 1.02, r: .074, blush: [.31, .87] }, mouth: [.87, .08, .035, 'u'] }; a.paint = (p, c, b) => b === 'body' && c[0] > .7 && p[1] < .72 && Math.sin((p[1] - p[2] * .55) * 24 + .8) > .15 ? hex(K) : null; a.head.hy = -.02 }
{ const R = '#e8403f', K = '#37313a', a = S.coccinella = { H: [0, .66, .42], gait: 'quad', head: { c: [0, .66, .42], r: .36 }, neck: { p: [0, .5, .22], r: .33, rx: 1.0 }, back: { p: [0, .92, -.16], rx: -1.4, s: .95 },
    bones: [['body', 'root', 0, .42, -.1], ['head', 'body', 0, .56, .24], ['legFL', 'body', .3, .3, .14], ['legBL', 'body', .3, .3, -.4], ['tail', 'body', 0, .3, -.6], ['earL', 'head', .13, .94, .44]],
    p: [E('body', [0, .46, -.14], [.48, .42, .5], R), E('body', [0, .3, -.12], [.42, .18, .46], K, { k: .02 }), E('head', [0, .64, .42], [.36, .32, .29], K, { k: .03 }), E('head', [.15, .66, .54], [.17, .18, .17], '#ffe3cc', { m: 1, k: .03 }), E('head', [0, .55, .56], [.22, .13, .15], '#ffe3cc', { k: .03 }), C('earL', [.12, .9, .44], [.2, 1.1, .54], .026, .024, K, { m: 1, k: .02 }), E('earL', [.21, 1.14, .56], [.055, .055, .055], K, { m: 1, k: .015 }),
      C('legFL', [.3, .3, .14], [.42, .07, .2], .07, .065, K, { m: 1, k: .03 }), C('body', [.36, .3, -.14], [.5, .07, -.14], .07, .065, K, { m: 1, k: .03 }), C('legBL', [.3, .3, -.4], [.42, .07, -.48], .07, .065, K, { m: 1, k: .03 })],
    eye: { x: .155, y: .69, r: .068, blush: [.25, .57] }, mouth: [.57, .08, .032, 'u'] }; a.paint = (p, c, b, n) => b === 'body' && c[0] > .8 && c[1] < .4 ? (Math.abs(p[0]) < .018 && n[1] > .1 ? hex(K) : [[.2, .84, -.06], [.36, .62, .06], [.25, .76, -.38], [.4, .58, -.24], [.17, .6, -.58]].some(q => Math.hypot(Math.abs(p[0]) - q[0], p[1] - q[1], p[2] - q[2]) < .095) ? hex(K) : null) : null }
{ const B = '#f3cd9a', C1 = '#e07a5a', C2 = '#f6b56b', a = S.lumaca = { H: [0, .62, .46], gait: 'glide', head: { c: [0, .62, .46], r: .25, hz: -.12, hy: -.03 }, neck: { p: [0, .36, .42], r: .2, rx: .1 }, back: { p: [0, .98, -.24], rx: -1.4, s: .85 },
    bones: [['body', 'root', 0, .2, -.1], ['head', 'body', 0, .34, .4], ['tail', 'body', 0, .1, -.6], ['tail2', 'tail', 0, .08, -.8], ['earL', 'head', .1, .8, .5]],
    p: [E('body', [0, .13, -.06], [.27, .13, .66], B, { k: .08 }), C('tail', [0, .1, -.6], [0, .06, -.88], .13, .05, B, { k: .1 }), C('body', [0, .18, .36], [0, .46, .46], .2, .18, B, { k: .1 }), E('head', [0, .62, .46], [.3, .27, .27], B), C('head', [.12, .82, .5], [.17, 1.06, .56], .05, .045, B, { m: 1, k: .04 }), E('head', [.175, 1.1, .57], [.1, .1, .1], B, { m: 1, k: .03 }), E('body', [0, .52, -.24], [.22, .38, .38], C1, { k: .03 })],
    eye: { at: [.18, 1.11, .645], r: .062, white: '#ffffff', out: .12, blush: [.2, .56] }, mouth: [.54, .1, .042, 'u'] };
  for (let i = 0; i < 46; i++) { const t = i / 45, w = t * 13.5 + .4, R = .36 * (1 - t) ** .85 + .01; a.p.push(E('body', [.12 + t * .13, .52 + Math.sin(w) * R, -.24 + Math.cos(w) * R], [.075 + .02 * (1 - t), .075, .075], i % 6 < 3 ? C2 : C1, { m: 1, k: .02 })) } }
{ const V = '#75629c', D = '#54457a', L = '#cdbfe6', a = S.pipistrello = { H: [0, .98, .06], gait: 'float', head: { c: [0, .98, .06], r: .42 }, neck: { p: [0, .68, .02], r: .24, rx: .1 }, back: { p: [0, .52, -.27], rx: 0, s: .9 },
    bones: [['body', 'root', 0, .48, 0], ['head', 'body', 0, .72, .02], ['wingL', 'body', .22, .62, -.06], ['legBL', 'body', .1, .24, .04], ['tail', 'body', 0, .3, -.24], ['earL', 'head', .26, 1.26, .02]],
    p: [E('head', [0, .98, .06], [.42, .37, .37], V), E('body', [0, .48, 0], [.27, .3, .24], V), E('body', [0, .46, .07], [.19, .23, .19], L, { k: .02 }), cone('earL', [.29, 1.36, .04], [.16, .28, .07], [.05, .1, -.32], V), E('legBL', [.1, .17, .06], [.07, .06, .1], D, { m: 1, k: .03 }), C('wingL', [.22, .62, -.06], [.5, .92, -.1], .045, .035, D, { m: 1, k: .03 }), C('wingL', [.5, .92, -.1], [.9, .78, -.12], .035, .028, D, { m: 1, k: .02 }),
      E('wingL', [.44, .66, -.09], [.24, .2, .048], V, { m: 1, k: .03, rot: [0, 0, .4] }), E('wingL', [.66, .72, -.11], [.2, .19, .045], V, { m: 1, k: .03, rot: [0, 0, -.2] })],
    eye: { x: .185, y: 1.02, r: .074, blush: [.31, .87, '#ff8fb8'] }, nose: [.935, .032, .024, '#3b2f57'], mouth: [.87, .1, .035, 'u'], balls: [{ b: 'head', c: [.06, .835], on: -.01, r: [.018, .036, .016], col: '#ffffff', m: 1 }] };
  a.paintE = rotd([cone('', [.29, 1.35, .1], [.09, .2, .06], [.05, .1, -.32], '#f3a9c4')]); a.head.hy = -.03 }
{ const R = '#f2502c', O = '#ff8f2b', Y = '#ffd54a', a = S.fenice = bip({ body: O, foot: '#c98a2b', br: [.32, .37, .29], hr: [.39, .36, .35], hy: -.06, tail2: [0, .56, -.62] }); a.gait = 'waddle';
  a.p.push(E('body', [0, .46, .09], [.24, .29, .23], Y, { k: .03 }), E('head', [0, 1.0, .4], [.07, .055, .11], '#e8a51e', { k: .012 }), E('head', [0, .98, .14], [.3, .2, .24], '#ffb347', { k: .05 }), E('armL', [.37, .58, -.02], [.07, .2, .17], R, { m: 1, k: .03, rot: [.1, 0, .4] }), E('armL', [.47, .42, -.06], [.05, .15, .12], O, { m: 1, k: .03, rot: [.2, 0, .5] }), E('armL', [.54, .3, -.08], [.035, .1, .08], Y, { m: 1, k: .03, rot: [.2, 0, .6] }));
  for (const [x, y, z, h, c, r] of [[0, 1.55, 0, .2, R, 0], [.1, 1.48, -.02, .15, O, -.45], [-.1, 1.48, -.02, .15, O, .45], [0, 1.46, .08, .12, Y, 0]]) a.p.push(E('head', [x, y, z], [.05, h, .05], c, { k: .035, rot: [-.25, 0, r] }));
  for (const [x, r] of [[0, 0], [.17, -.4], [-.17, .4], [.3, -.75], [-.3, .75]]) { const f = 1 - Math.abs(r) * .3; a.p.push(C('tail', [x * .3, .3, -.24], [x * .75, .52 * f, -.48], .1, .12, R, { k: .1 }), E('tail2', [x * 1.05, .74 * f, -.56], [.11, .26, .06], R, { k: .05, rot: [-.2, 0, r * .9] }), E('tail2', [x * 1.2, .84 * f, -.61], [.075, .2, .045], O, { k: .03, rot: [-.2, 0, r * .9] }), E('tail2', [x * 1.28, .89 * f, -.65], [.042, .11, .035], Y, { k: .02, rot: [-.2, 0, r * .9] })) }
  a.eye = { x: .175, y: 1.12, r: .066, col: '#4a1a12', blush: [.29, .99, '#ff5f4a'] }; a.head.hy = -.12; a.back.p = [0, .62, -.28] }
{ const B = '#dda45c', W = '#fff8ec', D = '#a9683a', a = S.grifone = quad({ body: B, face: W, under: '#ffe9c4', chest: W, foot: '#f0b23e', ear: [.26, 1.34, .16], tail2: [0, .84, -.78] }); a.bones.push(['wingL', 'body', .16, .78, -.1]);
  a.p.push(E('head', [0, .97, .64], [.095, .085, .15], '#f7b52e', { k: .015 }), E('head', [0, .9, .76], [.05, .075, .045], '#f7b52e', { k: .04 }), cone('earL', [.28, 1.42, .16], [.07, .19, .06], [-.3, 0, -.4], D), E('body', [0, .68, .2], [.27, .2, .2], W, { k: .05 }), C('tail', [0, .6, -.5], [0, .76, -.76], .05, .045, B), C('tail2', [0, .76, -.76], [0, .96, -.8], .045, .04, B), E('tail2', [0, 1.02, -.8], [.085, .12, .085], D, { k: .03 }));
  spread(18, [0, .84, .2], [.27, .1, .2], (p, d) => { if (d[1] < .4) a.p.push(E('body', p, [.09, .1, .08], W, { k: .02 })) });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - (r > 1 ? 1 : 0); i++) { const t = i / 3; a.p.push(E('wingL', [.3 + t * .3 - r * .05, 1.02 + t * .16 - r * .13 - t * .1 * r, -.2 - t * .1], [.17, .075, .046], r ? (r > 1 ? '#ffe9c4' : B) : D, { m: 1, k: .02, rot: [0, .3, .75 - t * .5] })) }
  a.eye = { x: .2, y: 1.1, r: .068, col: '#3a2416', blush: [.31, .95, '#ffb58a'] }; a.neck = { p: [0, .72, .19], r: .36, rx: .55 } }
{ const W = '#eef6ff', F = '#8dbbe8', a = S.yeti = bip({ body: W, foot: F, hr: [.44, .4, .38], br: [.38, .4, .32], ear: [.4, 1.2, 0] });
  a.p.push(E('head', [.13, 1.16, .19], [.2, .19, .2], F, { m: 1, k: .03 }), E('head', [0, 1.05, .22], [.25, .17, .18], F, { k: .04 }), C('head', [.24, 1.42, .02], [.36, 1.62, .04], .07, .025, '#6b7f9e', { m: 1, k: .02 }), C('armL', [.3, .7, .03], [.5, .4, .1], .12, .12, W, { m: 1, k: .05 }), E('armL', [.52, .33, .13], [.11, .1, .1], F, { m: 1, k: .03 }), E('body', [0, .46, .16], [.2, .24, .19], '#d6e8fb', { k: .03 }));
  spread(40, [0, .5, -.02], [.35, .36, .28], (p, d) => { if (d[2] < .55 && d[1] < .7) a.p.push(C('body', p, add(p, [d[0] * .05, -.1, d[2] * .05]), .085, .03, W, { k: .03 })) }); spread(30, [0, 1.17, 0], [.41, .37, .34], (p, d) => { if (d[2] < .5 && d[1] < .85) a.p.push(C('head', p, add(p, [d[0] * .06, -.09, d[2] * .06]), .085, .03, W, { k: .03 })) });
  for (const x of [-.09, 0, .09]) a.p.push(E('head', [x, 1.53, .1], [.045, .1, .05], W, { k: .04, rot: [.5, 0, -x * 5] }));
  a.eye = { x: .165, y: 1.19, r: .068, blush: [.28, 1.05, '#ff9dc0'] }; a.nose = [1.09, .035, .026, '#46688f']; a.mouth = [1.0, .12, .035, 'u']; a.balls = [{ b: 'head', c: [.07, .985], on: -.01, r: [.02, .032, .016], col: '#ffffff', m: 1 }]; a.neck.r = .33; a.back.p = [0, .62, -.38]; a.head.hy = -.06 }
{ const G = '#8fe36f', V = '#7b5cf0', a = S.alieno = bip({ body: V, face: G, foot: '#5a40c4', hr: [.49, .41, .39], br: [.26, .33, .24], hy: .02, ear: [.2, 1.5, 0] });
  a.p.push(...arm(V, G), C('head', [0, 1.02, .02], [0, .86, .02], .22, .12, G, { k: .12 }), C('earL', [.16, 1.48, .02], [.28, 1.72, .06], .03, .026, G, { m: 1, k: .03 }), E('earL', [.295, 1.77, .07], [.075, .075, .075], '#ffd84a', { m: 1, k: .015 }), E('body', [0, .56, .2], [.09, .09, .06], '#ffd84a', { k: .015 }));
  a.paint = (p, c, b, n) => b === 'body' && Math.abs(p[1] - .33) < .038 ? hex('#ffd84a') : b === 'head' && p[1] > 1.3 && p[2] < .15 && [[.24, 1.44, -.1, .07], [-.2, 1.42, -.2, .09], [-.32, 1.36, .0, .06], [.05, 1.5, -.18, .05]].some(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < q[3]) ? hex('#5fbf4a') : null;
  a.eye = { x: .22, y: 1.16, r: .105, col: '#1d1636', blush: [.36, .98, '#5fbf4a'] }; a.mouth = [.96, .07, .03, 'u']; a.neck.r = .2; a.back.p = [0, .62, -.24]; a.head.hy = -.02 }
{ const B = '#8cc3e6', G = '#5f7488', D = '#1c3246', O = '#ffb03a', a = S.robot = bip({ body: G, foot: G, ear: [.46, 1.16, 0] }); a.p = [
    R('head', [0, 1.15, .02], [.42, .32, .32], B, { rr: .13 }), R('head', [0, 1.14, .3], [.33, .23, .05], D, { rr: .05, k: .015 }), R('body', [0, .5, 0], [.3, .28, .23], B, { rr: .1 }), R('body', [0, .52, .2], [.17, .12, .05], '#e8f4fb', { rr: .03, k: .015 }), C('body', [0, .74, 0], [0, .86, 0], .13, .13, G, { k: .02 }), C('legBL', [.15, .26, 0], [.16, .1, .02], .075, .075, G, { m: 1, k: .02 }), R('legBL', [.17, .07, .06], [.12, .07, .17], O, { m: 1, rr: .05, k: .02 }),
    C('armL', [.32, .64, 0], [.45, .42, .08], .06, .06, G, { m: 1, k: .02 }), E('armL', [.46, .36, .1], [.1, .1, .1], O, { m: 1, k: .02 }), E('earL', [.45, 1.15, .02], [.07, .13, .13], O, { m: 1, k: .02 }), C('head', [0, 1.45, 0], [0, 1.6, 0], .03, .025, G, { k: .02 }), E('head', [0, 1.65, 0], [.07, .07, .07], '#ff5d6c', { k: .015 }), E('tail', [0, .4, -.26], [.05, .05, .04], G)];
  a.eye = { x: .15, y: 1.18, r: .062, col: '#7ff3ff' }; a.balls = [-.1, -.05, 0, .05, .1].map(x => ({ b: 'head', c: [x, 1.03 + Math.abs(x) * .28], on: .002, r: [.022, .016, .012], col: '#7ff3ff' })).concat([['#ff5d6c', -.09], ['#ffd84a', 0], ['#5fe08a', .09]].map(([col, x]) => ({ b: 'body', c: [x, .55], on: .004, r: [.028, .028, .016], col, g: .9 })));
  a.head.hy = -.2; a.head.hz = .06; a.back.p = [0, .56, -.25]; a.neck = { p: [0, .8, 0], r: .17, rx: 0 }; a.head.r = .42 }
{ const W = '#f6f7ff', a = S.fantasma = { H: [0, .96, 0], gait: 'float', head: { c: [0, .96, 0], r: .43 }, neck: { p: [0, .66, 0], r: .39, rx: .05 }, back: { p: [0, .62, -.36], rx: 0, s: 1 },
    bones: [['body', 'root', 0, .5, 0], ['head', 'body', 0, .7, 0], ['armL', 'body', .34, .6, .06], ['tail', 'body', 0, .3, -.2], ['tail2', 'tail', 0, .2, -.4], ['earL', 'head', .3, 1.2, 0]],
    p: [E('head', [0, .95, 0], [.43, .44, .38], W), C('body', [0, .74, 0], [0, .4, -.02], .38, .4, W, { k: .12 }), C('armL', [.36, .66, .08], [.55, .6, .2], .085, .075, W, { m: 1, k: .06 }), C('tail', [0, .3, -.3], [0, .22, -.56], .16, .07, W, { k: .12 })],
    eye: { x: .16, y: .99, r: .078, col: '#2b2745', blush: [.29, .84, '#ffa9c6'] }, balls: [{ b: 'head', c: [0, .8], on: -.012, r: [.05, .062, .025], col: '#4b4570' }, { b: 'head', c: [0, .775], on: .004, r: [.03, .025, .015], col: '#ff8fae' }] };
  for (let i = 0; i < 9; i++) { const t = i / 9 * 2 * Math.PI; a.p.push(E('body', [Math.sin(t) * .33, .13 + (i % 2) * .05, Math.cos(t) * .31 - .02], [.13, .15, .13], '#dfe3fb', { k: .05 })) } }
{ const G = '#9aa194', D = '#7f867b', M = '#6fb257', a = S.golem = bip({ body: G, foot: D, ear: [.4, 1.2, 0] }); a.p = [
    R('head', [0, 1.12, .03], [.4, .31, .31], G, { rr: .1 }), R('head', [0, 1.3, .24], [.34, .06, .1], D, { rr: .04, k: .02 }), R('body', [0, .5, 0], [.36, .3, .27], G, { rr: .1 }), R('body', [.14, .62, .22], [.14, .1, .06], D, { rr: .04, k: .02, rot: [0, 0, .15] }), R('body', [-.15, .42, .22], [.12, .09, .06], '#aeb5a8', { rr: .04, k: .02, rot: [0, 0, -.1] }), R('legBL', [.19, .12, .03], [.14, .13, .16], D, { m: 1, rr: .06, k: .03 }),
    R('armL', [.49, .62, .02], [.13, .13, .14], G, { m: 1, rr: .06, k: .03, rot: [0, 0, .3] }), R('armL', [.57, .34, .08], [.15, .16, .15], D, { m: 1, rr: .07, k: .03 }), E('tail', [0, .3, -.27], [.06, .06, .05], G),
    ...[[.0, 1.44, 0, .3, .07, .25], [.24, 1.38, .1, .16, .07, .16], [-.28, 1.36, -.06, .14, .1, .18]].map(([x, y, z, w, h, d]) => E('head', [x, y, z], [w, h, d], M, { k: .03 })), E('armL', [.5, .75, .02], [.15, .06, .15], M, { m: 1, k: .03 }), C('head', [.2, 1.44, 0], [.23, 1.58, 0], .02, .018, '#4f9a45', { k: .02 }), ...[0, 1, 2, 3, 4].map(i => E('head', [.23 + Math.cos(i * 1.2566) * .055, 1.61, Math.sin(i * 1.2566) * .055], [.045, .025, .045], '#ffffff', { k: .01 })), E('head', [.23, 1.63, 0], [.035, .03, .035], '#ffd23f', { k: .01 })];
  a.paint = (p, c, b, n) => b === 'body' && p[2] > .2 && Math.abs(p[0] + .02 - Math.sin(p[1] * 22) * .03) < .012 && p[1] < .56 ? hex('#646b61') : null;
  a.eye = { x: .17, y: 1.13, r: .066, col: '#2f5b2a', white: '#eaffc9', blush: [.3, .98, '#c9a08f'] }; a.mouth = [.96, .12, .03, 'u']; a.head.hy = -.04; a.neck = { p: [0, .82, .02], r: .3, rx: .05 }; a.back.p = [0, .58, -.3] }
{ const G = '#5fdba0', L = '#a8f3cd', a = S.slime = { H: [0, .52, 0], gait: 'glide', head: { c: [0, .52, 0], r: .42 }, neck: { p: [0, .32, 0], r: .52, rx: -.35 }, back: { p: [0, .6, -.42], rx: -.3, s: .95 },
    bones: [['body', 'root', 0, .1, 0], ['head', 'body', 0, .3, 0], ['tail', 'body', 0, .1, -.4], ['earL', 'head', .3, .8, 0]],
    p: [E('head', [0, .46, 0], [.5, .46, .46], G), C('head', [0, .8, 0], [.05, 1.08, -.02], .16, .03, G, { k: .16 }), E('body', [0, .12, 0], [.6, .13, .56], G, { k: .14 })],
    eye: { x: .19, y: .55, r: .085, col: '#123d30', blush: [.34, .4, '#ff9fb5'] }, mouth: [.4, .1, .05, 'u'] };
  for (const [x, z, r] of [[.5, .3, .15], [-.46, .38, .13], [.1, .56, .12], [-.58, -.1, .13], [.56, -.2, .14], [-.2, -.52, .15], [.3, -.48, .12]]) a.p.push(E('body', [x, .075, z], [r, .08, r], G, { k: .1 }));
  a.paint = (p, c, b, n) => [[.27, .78, .24, .09], [.36, .66, .27, .04], [-.4, .5, .22, .06], [-.3, .72, -.2, .09], [.38, .4, -.24, .1], [-.42, .28, .28, .045]].some(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < q[3]) ? hex(L) : p[1] < .1 ? hex('#45c48a') : null; a.head.hz = .02; a.head.hy = -.12 }

const ORDER = ['cane', 'gatto', 'coniglio', 'volpe', 'panda', 'leone', 'rana', 'unicorno', 'drago', 'dinosauro', 'pinguino', 'gufo', 'orso', 'tigre', 'mucca', 'scimmia', 'giraffa', 'tartaruga', 'polpo', 'elefante',
  'maiale', 'pecora', 'pulcino', 'pappagallo', 'lupo', 'koala', 'riccio', 'procione', 'lontra', 'coccodrillo', 'ippopotamo', 'rinoceronte', 'zebra', 'cervo', 'canguro', 'fenicottero', 'squalo', 'balena', 'ape', 'coccinella', 'lumaca', 'pipistrello', 'fenice', 'grifone', 'yeti', 'alieno', 'robot', 'fantasma', 'golem', 'slime'];
const mf = new URL('animali.json', OUT), solo = process.argv.includes('--misure'), only = process.argv.slice(2).filter(a => a[0] !== '-'), meta = existsSync(mf) ? JSON.parse(readFileSync(mf)) : {};
for (const n of ORDER) if (!only.length || only.includes(n)) { if (!solo) { meta[n] = build(n, S[n]); build(n, S[n], '.lo') } meta[n].fit = misure(n, S[n]) }
writeFileSync(mf, JSON.stringify(Object.fromEntries(ORDER.map(n => [n, meta[n]]))));
