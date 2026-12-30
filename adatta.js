// Adatta da solo ogni accessorio al corpo di ogni animale, usando le misure prese dai modelli (animali.json > fit, vedi strumenti/crea-animali.mjs).
import * as T from './vendor/three-0.188.min.js';
import { HATS } from './cosmetici3d.js';
const PI = Math.PI, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- sagoma di un cappello: raggio per altezza e direzione ---------- */
const DY = .04, NA = 8, PROF = new Map(), _v = new T.Vector3(), _a = new T.Vector3(), _b = new T.Vector3();
function profile(id, o) {
  let q = PROF.get(id); if (q) return q; o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), m = new T.Matrix4(), R = new Map(); let y0 = 9, y1 = -9, rx = 0;
  const put = v => { const j = Math.floor(v.y / DY), r = Math.hypot(v.x, v.z), h = Math.floor((Math.atan2(v.x, v.z) / (2 * PI) + 1) * NA + .5) % NA; y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); rx = Math.max(rx, r); let a = R.get(j); if (!a) R.set(j, a = new Float32Array(NA)); if (r > a[h]) a[h] = r };
  o.traverse(x => { if (!x.isMesh) return; const P = x.geometry.attributes.position, I = x.geometry.index, n = I ? I.count : P.count; m.multiplyMatrices(inv, x.matrixWorld); for (let i = 0; i < n; i += 3) for (let e = 0; e < 3; e++) { _a.fromBufferAttribute(P, I ? I.getX(i + e) : i + e).applyMatrix4(m); _b.fromBufferAttribute(P, I ? I.getX(i + (e + 1) % 3) : i + (e + 1) % 3).applyMatrix4(m); const k = Math.max(1, Math.ceil(Math.abs(_a.y - _b.y) / DY)); for (let u = 0; u < k; u++) put(_v.lerpVectors(_a, _b, u / k)) } });
  PROF.set(id, q = { y0, y1, rx, at: (x, y, z) => { const a = R.get(Math.floor(y / DY)); return a ? a[Math.floor((Math.atan2(x, z) / (2 * PI) + 1) * NA + .5) % NA] : 0 } }); return q;
}
// Punti lungo orecchie, corna e antenne che stanno fuori dal cranio.
function points(n, f) {
   const [cx, cy, cz, rx, ry, rz] = f.sk, L = f.ap.map(([ax, ay, az, bx, by, bz, r1, r2]) => Array.from({ length: 8 }, (_, i) => { const t = i / 7; return [ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t, r1 + (r2 - r1) * t] }).filter(p => ((p[0] - cx) / rx) ** 2 + ((p[1] - cy) / ry) ** 2 + ((p[2] - cz) / rz) ** 2 > .9)).filter(l => l.length);
  return L;
}
// Occhio sporgente: x, cima, z, raggio.
const bulb = f => f.ap.flatMap(([ax, ay, az, bx, by, bz, r1, r2]) => [[ax, ay + r1, az, r1], [bx, by + r2, bz, r2]]).sort((a, b) => b[1] - a[1])[0];
const FIT = new Map();
// Prova posizioni e misure diverse e tiene quella in cui il cappello poggia sulla testa e non è trapassato da orecchie e corna.
function hat(n, M, id, o) {
  const key = n + (M.fk ?? 1) + id; if (FIT.has(key)) return FIT.get(key); const f = M.fit, A = M.at.hat, e = M.at.eyes, [rb, yb, kind] = HATS[id] || [.22, 0]; let best = null;
  if (kind === 'casco') best = { p: A.p, s: [A.s, A.s, A.s], rx: 0 };
  else if (kind === 'cerchio' && f.sd[1] > f.sk[3] + .08) best = { p: [0, f.sk[1] + .36 * 1.02, f.sk[2] + .2], s: [1.04, 1.04, 1.04], rx: 0 }; // criniera: il cerchietto sta davanti
  else if (kind === 'cerchio') {
    // Cerchietti: seguono la larghezza vera della testa, passando davanti o dietro alle orecchie.
    const [, cy, cz, rx, ry, rz, box] = f.sk; let bc = 9, d = 0; for (const q of [0, .05, .1, .15, .2, -.05, -.1, -.15]) { const c = Math.abs(q) * 1.5 + f.ap.filter(a => Math.abs(a[2] - cz - q) < a[6] + .02 && Math.abs(a[0]) > .1).length * .2; if (c < bc) { bc = c; d = q } }
    const k = Math.sqrt(1 - (d / rz) ** 2) * (box ? 1.22 : 1), sx = (rx * k + .02) / .41, top = f.hz[Math.round(d / .05) + 7] || 0, sy = clamp((top + .012 - cy) / .41, (ry * k + .02) / .41, 1.35 * ry / .41); best = { p: [0, cy + .36 * sy, cz + d], s: [sx, sy, sx], rx: 0 };
    if (f.stalk) { const [, y, z, r] = bulb(f), h = clamp((y + r * .2 - cy) / .41, sy, sy * 1.5); best = { p: [0, cy + .36 * h, Math.max(cz + d, z - r * .7)], s: [sx, h, sx], rx: 0 } } // occhi sporgenti: l’arco sale fin sopra gli occhi, se no non si vede
  } else if (f.stalk) {
    // Occhi sporgenti (lumaca, rana, coccodrillo): il cappello poggia sopra i due occhi invece di sparire in mezzo.
    const [x, y, z, r] = bulb(f), s = kind === 'vola' ? A.s : clamp((x + r * .4) / rb, .42, A.s * 1.35), P = profile(id, o), tesa = kind !== 'vola' && P.rx * s > x + r * .6 && P.y0 > -.12; best = { p: [0, tesa ? y - r * .2 - Math.max(P.y0, -.07) * s : y - r * .15 - yb * s, z - .03 - (tesa ? r * .4 : 0)], s: [s, s, s], rx: tesa ? -.2 : 0 }; // le tese larghe stanno più su e un po’ indietro: non coprono lo sguardo
  } else {
    const P = profile(id, o), L = points(n, f), cz = f.sk[2], hz = z => { const q = (z - cz) / .05 + 7, i = Math.floor(q); return i < 0 || i > 13 || !f.hz[i] || !f.hz[i + 1] ? 0 : [f.hz[i] + (f.hz[i + 1] - f.hz[i]) * (q - i), f.hx[i] + (f.hx[i + 1] - f.hx[i]) * (q - i)] }; let bc = 99; const dome = yb <= -.06 || kind === 'morbido' ? .45 : 1; // attraverso una cuffia le orecchie escono in modo naturale
    const dietro = n === 'giraffa' || n === 'unicorno' ? 3 : 1, larga = P.rx > .4 && P.y0 > -.12, eye = [e.w, e.p[1] + e.r * .6, e.p[2] + .02];
    for (const k of rb < .2 && kind !== 'vola' ? [1, .92, .84, .76, .68, .62, 1.2, 1.4, 1.6] : [1, .92, .84, .76, .68, .62]) for (let i = -3; i <= 3; i++) for (const tl of larga ? [0, -.1, -.2, -.3] : [0]) for (const su of rb < .2 && kind !== 'vola' && L.length ? [0, .08, .16, .24] : [0]) { // su: i cappelli stretti possono stare in cima a una cresta
      const s = Math.max(.42, A.s * k), z = A.p[2] + i * .05, r = rb * s, c0 = hz(z), a = hz(z + r), b = hz(z - r); if (!c0 || !c0[0]) continue; const hf = a ? a[0] : c0[0] - .2, hb = b ? b[0] : c0[0] - .2, side = c0[0] - (c0[0] - (c0[1] || c0[0] - .1)) * (r / .2) ** 2;
      const rx = clamp(Math.atan2(hb - hf, 2 * r) * .85, -.32, .32) + tl, y = (hf + hb + 2 * side) / 4 - yb * s - .012 + Math.max(0, c0[0] - c0[1] - .06) * .8 + su, cs = Math.cos(rx), sn = Math.sin(rx); let cost = (k > 1 ? (k - 1) * .35 : (1 - k) * .75) - tl * .25 + su * 1.1 + Math.abs(i) * .04 * (i < 0 ? dietro : 1) + /* dietro: con corna in mezzo alla fronte il cappello finiva nascosto sulla nuca */ Math.abs(rx) * (rb > .3 ? .8 : .3);
      if (kind !== 'vola') { const top = c0[0] - y; if (top > P.y1 * s) cost += 1 }
      const loc = (x, Y, Z) => { const v = Y - y, w = Z - z; return [x / s, (v * cs + w * sn) / s, (w * cs - v * sn) / s] };
      for (const l of L) { let inn = 0, out = 0; for (const [x, Y, Z, q] of l) { const v = loc(x, Y, Z), R = P.at(v[0], v[1], v[2]), d = R ? R * s - Math.hypot(v[0], v[2]) * s : -9; if (kind === 'anello') { if (R) inn = Math.max(inn, q - Math.abs(d)); out = inn; continue } inn = Math.max(inn, Math.min(d + q, q * 2)); out = Math.max(out, Math.min(q - d, .3)) } cost += Math.min(Math.max(0, inn), Math.max(0, out), .11) * 2.2 * dome }
      // Gli occhi devono restare scoperti, anche visti di fronte.
      for (const q of [[e.w, e.p[1], e.p[2]], [e.w, e.p[1] + e.r, e.p[2]]]) { const v = loc(q[0], q[1], q[2] + .02), R = P.at(v[0], v[1], v[2]); if (R && Math.hypot(v[0], v[2]) < R) cost += .5 } { const v = loc(e.w, e.p[1] + e.r * .7, e.p[2]); if (v[1] > P.y0 && v[1] < P.y1 && z + P.rx * s > e.p[2] && Math.abs(v[0]) < P.at(v[0], v[1], 1)) cost += .4 }
      // Le tese larghe non devono fare ombra allo sguardo nemmeno per chi guarda un po’ dall’alto.
      if (larga) for (let q = .04; q < .5; q += .04) { const v = loc(eye[0], eye[1] + q * .2, eye[2] + q), R = P.at(v[0], v[1], v[2]); if (R && Math.hypot(v[0], v[2]) < R) { cost += .3; break } }
      if (cost < bc) { bc = cost; best = { p: [0, y, z], s: [s, s, s], rx, cost } }
    }
    if (kind === 'anello' && f.sk[6]) best = { p: [0, Math.max(...f.hz) - yb * A.s + .015, cz], s: [A.s, A.s, A.s], rx: 0 }; // teste quadrate: la coroncina sta sopra, non dentro
    best ||= { p: A.p, s: [A.s, A.s, A.s], rx: 0 };
  }
  FIT.set(key, best); return best;
}

/* ---------- misure da passare a makeAcc ---------- */
export const size = (M, c) => { const f = M.fit, e = M.at.eyes; if (c === 'eyes') return [e.w, e.r]; if (c === 'neck') { const w = f.neck.w + .012, l = f.neck.l + .012, u = Math.min(clamp((w + l) / 2, .17, .3), Math.max(.12, ((M.up || 0) / (M.var ? M.var.z : 1) + f.neck.p[1] - Math.sin(f.neck.rx) * l + (M.gait === 'float' ? .12 : 0)) / 1.45)); return [{ w, l, u, a: -f.neck.t - f.neck.rx }] } return c === 'back' ? [f.back] : [] };
const WING = new Set(['b3', 'b4', 'b7', 'b9', 'b14', 'b22', 'b23', 'b24', 'b25']), UP = new Set(['b16', 'b29', 'b30', 'b31']), FAN = new Set(['b15']), CAPE = new Set(['b2', 'b18', 'b19', 'b20', 'b21']);
const SIT = { b26: [.15, .17, 0], b33: [.19, -.13, PI] }; // sui quadrupedi stanno in piedi: [su, avanti, giro]
// Gli accessori nuovi si comportano come il loro tipo (vedi TIPI in nuovi.js).
for (const id in GEN) { const t = GEN[id][0]; if (t === 26) CAPE.add(id); else if (t === 27) WING.add(id); else if (t === 29 || t === 30) UP.add(id) }
export const isWing = id => WING.has(id), isCape = id => CAPE.has(id);
// Mette l’oggetto al suo posto: ritorna l’osso a cui attaccarlo e la posizione nel corpo.
export function place(n, M, c, id, o) {
  const f = M.fit;
  if (c === 'hat') { const h = hat(n, M, id, o); o.scale.set(...h.s); o.rotation.x = h.rx; return ['head', h.p] }
  if (c === 'eyes') {
    const e = M.at.eyes; if (f.stalk) o.traverse(x => { if (x.isMesh) { const P = x.geometry.attributes.position; for (let i = 0; i < P.count; i++) if (P.getZ(i) < -.02) P.setZ(i, -.02 + (P.getZ(i) + .02) * .2) } }); // occhi sporgenti: niente stanghette nel vuoto
    return ['head', [0, e.p[1], e.p[2] + .012]];
  }
  if (c === 'neck') { o.rotation.x = f.neck.rx; return ['body', f.neck.p] }
  if (c === 'back') {
    const b = f.back, s = b.s || 1, nuca = f.sk[2] - Math.max(f.sk[5], f.sd[1]) * .95; // nuca: dove finisce la testa, criniera compresa
    // Palloncini e bandiere si inclinano all’indietro quanto basta per non entrare nella testa.
    const via = (y, z, th) => Math.min(th, -clamp(Math.atan2(z - nuca + .06, Math.max(.2, f.sk[1] - y)), 0, .75)); if (CAPE.has(id) && b.flat) return ['body', [0, 0, 0]]; o.scale.setScalar(s);
    if (!b.flat) { o.rotation.x = UP.has(id) ? via(b.p[1], b.p[2], b.th) : b.th; return ['body', b.p] }
    // A quattro zampe: le ali stanno dritte sulle spalle, il resto è appoggiato sul dorso.
    const at = i => { const q = b.dr[Math.min(i, b.dr.length - 1)]; return [0, q[1], q[0]] }; if (WING.has(id)) { o.rotation.x = .55; o.scale.setScalar(s * 1.3); const p = at(1); return ['body', [0, p[1] - .15 * s, p[2] + .02]] } if (SIT[id]) { const [y, z, a] = SIT[id], p = at(3); o.rotation.y = a; return ['body', [0, p[1] + y * s, p[2] + z * s]] } if (FAN.has(id)) { o.rotation.x = .35; const p = at(3); return ['body', [0, p[1] - .02, p[2]]] } if (UP.has(id)) { const p = at(2), z = p[2] + (nuca < p[2] + .1 ? 0 : .1); o.rotation.x = via(p[1], z, 0); return ['body', [0, p[1] + .04, z]] }
    let i = 3; while (i < b.dr.length - 2 && at(i)[2] + .15 * s > nuca + .04) i++; const p = at(i), q = at(i - 1), r = at(i + 1); /* più indietro se c’è la criniera */ o.rotation.x = Math.atan2(q[2] - r[2], q[1] - r[1] || 1e-3); o.scale.setScalar(s * .86); return ['body', [0, p[1] - .025, p[2]]];
  }
  // Giochi: più vicini possibile, senza toccare zampe, testa e orecchie a nessuna altezza.
  let x = .2; const up = M.gait === 'float' ? .17 : 0; o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), m = new T.Matrix4();
  o.traverse(q => { if (!q.isMesh) return; const P = q.geometry.attributes.position; m.multiplyMatrices(inv, q.matrixWorld); for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i).applyMatrix4(m); for (const e of [-.05, .05]) { const w = f.wd[Math.max(0, Math.floor((_v.y - up + e) * 10))]; x = Math.max(x, (w ? w + .05 : .16) - _v.x) } } });
  return [null, [x, 0, .3]];
}
