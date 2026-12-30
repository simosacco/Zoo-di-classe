// Cammini sull’isola. Chi vuole muoversi sceglie un posto libero, trova la strada girando intorno agli ostacoli e la prenota:
// parte solo se, istante per istante, non passa addosso a nessuno. Così nessuno spinge nessuno.
// Non dipende dal browser: la prova è in strumenti/prova-passi.mjs.
const { PI, sin, cos, hypot, min, max, abs, random } = Math, TAU = PI * 2;
const DT = .2, CELL = .35, ACC = .5, GAP = .08;
const wrap = a => a - TAU * Math.round(a / TAU), smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
// Ingombro = due cerchi di raggio w lungo il corpo, da a (dietro) a b (davanti).
function hit(A, p, B, q, gap) {
  const dx = q.x - p.x, dz = q.z - p.z, r = A.w + B.w + gap, d = hypot(dx, dz);
  if (d > r + max(-A.a, A.b) + max(-B.a, B.b)) return false; if (d < r) return true;
  const s = sin(p.dir), c = cos(p.dir), S = sin(q.dir), C = cos(q.dir);
  for (const m of [A.a, 0, A.b]) for (const n of [B.a, 0, B.b]) if (hypot(dx + S * n - s * m, dz + C * n - c * m) < r) return true;
  return false;
}
// Distanza di un punto dal corpo di chi sta fermo.
function away(x, z, q) { const B = q.body, s = sin(q.dir), c = cos(q.dir), dx = x - q.x, dz = z - q.z, u = max(B.a, min(B.b, dx * s + dz * c)); return hypot(dx - s * u, dz - c * u) - B.w }
const along = (T, s) => { const { P, L } = T; s = max(0, min(T.len, s)); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const k = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), a = P[i - 1], b = P[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] };
const head = (T, s) => { const a = along(T, s - .3), b = along(T, s + .3); return Math.atan2(b[0] - a[0], b[1] - a[1]) };
// Dove si trova al tempo t: si gira, cammina (partendo e fermandosi piano), poi si volta verso dove vuole guardare.
function pose(p, t) {
  const T = p.trip; if (!T) return p; let u = t - T.t0;
  if (u < T.turn) return { x: p.x0, z: p.z0, dir: T.d0 + wrap(T.d1 - T.d0) * smooth(u / T.turn), v: 0 }; u -= T.turn;
  const s = u >= T.go ? T.len : u < ACC ? T.sp * u * u / (2 * ACC) : u < T.go - ACC ? T.sp * (u - ACC / 2) : T.len - T.sp * (T.go - u) ** 2 / (2 * ACC), [x, z] = along(T, s);
  if (u < T.go) return { x, z, dir: head(T, s), v: min(1, u / ACC, (T.go - u) / ACC) };
  return { x, z, dir: T.d2 + wrap(T.d3 - T.d2) * smooth((u - T.go) / T.last), v: 0 };
}

export class Passi {
  constructor() { this.t = 0; this.A = new Set(); this.r = 6; this.top = -99; this.blocks = []; this.rest = () => 0; this.look = () => null }
  // r = raggio della zona dove si cammina, top = fin dove si arriva in fondo, blocks = [x, z, raggio].
  world(r, top, blocks, scale = 1) { this.r = r; this.top = top; this.blocks = blocks; this.n = Math.ceil(r / CELL) + 3; const W = this.W = 2 * this.n + 1; this.G = new Uint8Array(W * W); for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) this.G[x + z * W] = this.open((x - this.n) * CELL, (z - this.n) * CELL, .34) ? 0 : 1;
    for (const p of this.A) { this.halt(p); p.x *= scale; p.z *= scale; p.wait = random() * 3; if (!this.open(p.x, p.z, .3)) this.place(p) } }
  open(x, z, w = 0) { if (hypot(x, z) > this.r || z < this.top) return false; for (const b of this.blocks) if (hypot(x - b[0], z - b[1]) < b[2] + w) return false; return true }
  end(p) { const T = p.trip; if (!T) return p; const e = T.P[T.P.length - 1]; return { x: e[0], z: e[1], dir: T.d3, body: p.body } }
  // Un posto a caso, tra quelli più lontani dagli altri (near = solo nei dintorni).
  spot(p, n, near) { let best = null, bs = -9; for (let i = 0; i < n; i++) { const a = random() * TAU, r = Math.sqrt(random()) * (near || this.r), x = cos(a) * r + (near ? p.x : 0), z = sin(a) * r + (near ? p.z : 0); if (!this.open(x, z, p.body.w * .8)) continue; let s = 3; for (const q of this.A) if (q !== p) s = min(s, away(x, z, this.end(q))); if (s > bs) { bs = s; best = [x, z] } } return best }
  place(p) { const s = this.spot(p, 60) || [0, 0]; p.x = s[0]; p.z = s[1] }
  add(p, body) { p.body = body; p.v = 0; p.trip = null; p.wait = random() * 5; p.dir ??= random() * TAU; if (p.x === undefined) this.place(p); this.A.add(p) }
  del(p) { this.A.delete(p) }
  halt(p) { if (!p.trip) return; const q = pose(p, this.t); p.trip = null; p.x = q.x; p.z = q.z; p.dir = q.dir; p.v = 0 }
  // Fermato da un tocco: resta lì e guarda verso dir. Chi stava per passargli addosso si ferma e ci ripensa.
  stop(p, sec, dir) { this.halt(p); p.wait = sec; p.want = dir; const L = [p]; while (L.length) { const s = L.pop(); for (const q of this.A) if (q.trip && this.meets(q, s)) { this.halt(q); q.wait = .3 + random(); L.push(q) } } }
  meets(q, s) { const T = q.trip, e = T.t0 + T.turn + T.go + T.last; for (let t = this.t + DT; t < e + DT; t += DT) if (hit(q.body, pose(q, t), s.body, s, 0)) return true; return false }
  tick(dt) {
    this.t += dt; let ask = null;
    for (const p of this.A) {
      if (p.trip) { const q = pose(p, this.t), T = p.trip; p.x = q.x; p.z = q.z; p.dir = q.dir; p.v = q.v; if (this.t > T.t0 + T.turn + T.go + T.last) { p.trip = null; p.v = 0; p.wait = 2 + random() * 6; p.want = undefined } continue }
      if (p.want !== undefined) p.dir += wrap(p.want - p.dir) * min(1, dt * 5);
      p.wait -= dt; if (p.wait > 0) continue; const r = this.rest(p); if (r) { p.wait = r; p.tries = 0 } else if (!ask || p.wait < ask.wait) ask = p;
    }
    // Una sola strada da cercare per fotogramma: il lavoro resta leggero anche con quaranta animali.
    if (ask) { ask.tries = (ask.tries || 0) + 1; if (this.plan(ask)) ask.tries = 0; else if (ask.tries > 5) { ask.tries = 0; ask.wait = 1 + random() * 3 } }
  }
  plan(p, ask = p.tries) {
    const g = this.spot(p, 8, ask % 2 ? 0 : 3.5); if (!g || hypot(g[0] - p.x, g[1] - p.z) < 1.2) return false;
    // Mappa dei posti occupati: laghetto e decorazioni sono già segnati, si aggiungono solo quelli che stanno fermi.
    const s = [p.x, p.z], w = p.body.w + GAP, n = this.n, W = this.W, M = this.G.slice(), ix = v => Math.round(v / CELL) + n;
    for (let x = ix(s[0] - .8); x <= ix(s[0] + .8); x++) for (let z = ix(s[1] - .8); z <= ix(s[1] + .8); z++) if (x >= 0 && z >= 0 && x < W && z < W) M[x + z * W] = 0;
    for (const q of this.A) { if (q === p || q.trip || away(p.x, p.z, q) < w + .1) continue; const r = w + q.body.w + max(-q.body.a, q.body.b), x1 = min(W - 1, ix(q.x + r)), z1 = min(W - 1, ix(q.z + r)); for (let x = max(0, ix(q.x - r)); x <= x1; x++) for (let z = max(0, ix(q.z - r)); z <= z1; z++) if (!M[x + z * W] && away((x - n) * CELL, (z - n) * CELL, q) < w) M[x + z * W] = 1 }
    const line = (a, b) => { const d = hypot(b[0] - a[0], b[1] - a[1]), k = Math.ceil(d / .2); for (let i = 1; i <= k; i++) if (M[ix(a[0] + (b[0] - a[0]) * i / k) + ix(a[1] + (b[1] - a[1]) * i / k) * W]) return false; return true };
    const R = line(s, g) ? [s, g] : this.route(s, g, M); if (!R) return false;
    // Tira il filo tra le svolte e arrotonda gli angoli.
    const Q = [R[0]]; for (let i = 0; i < R.length - 1;) { let j = R.length - 1; while (j > i + 1 && !line(R[i], R[j])) j--; Q.push(R[j]); i = j }
    const P = [Q[0]]; for (let i = 1; i < Q.length - 1; i++) { const a = Q[i - 1], b = Q[i], c = Q[i + 1], u = hypot(a[0] - b[0], a[1] - b[1]), v = hypot(c[0] - b[0], c[1] - b[1]), d = min(.7, u * .45, v * .45), A = b.map((n, k) => n + (a[k] - n) * d / u), C = b.map((n, k) => n + (c[k] - n) * d / v); for (let j = 0; j <= 4; j++) { const t = j / 4; P.push(b.map((n, k) => A[k] * (1 - t) ** 2 + 2 * n * t * (1 - t) + C[k] * t * t)) } } P.push(Q[Q.length - 1]);
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const T = { P, L, len: L[L.length - 1], sp: p.speed || .85, t0: this.t, d0: p.dir }; T.d1 = head(T, 0); T.d2 = head(T, T.len); const f = this.look(p); T.d3 = f === null ? T.d2 : f;
    T.turn = .15 + abs(wrap(T.d1 - T.d0)) * .22; T.go = T.len / T.sp + ACC; T.last = .1 + abs(wrap(T.d3 - T.d2)) * .25; p.x0 = p.x; p.z0 = p.z; p.trip = T;
    // Il controllo vero: mio corpo contro il corpo di tutti gli altri, a ogni istante, anche dopo l’arrivo.
    const e = T.t0 + T.turn + T.go + T.last, me = []; for (let t = this.t; t < e + DT; t += DT) me.push(pose(p, t)); const fin = me[me.length - 1];
    if (me.some(q => !this.open(q.x, q.z, .03) && hypot(q.x - s[0], q.z - s[1]) > .9)) { p.trip = null; return false }
    for (const q of this.A) {
      if (q === p) continue; const V = q.trip, K = V ? max(me.length, Math.ceil((V.t0 + V.turn + V.go + V.last - this.t) / DT) + 1) : me.length; let out = !hit(p.body, p, q.body, q, 0);
      for (let i = 0; i < K; i++) { const h = hit(p.body, me[i] || fin, q.body, V ? pose(q, this.t + i * DT) : q, out ? GAP * .6 : 0); if (!h) out = true; else if (out || i === K - 1) { p.trip = null; return false } }
    }
    p.want = undefined; return true;
  }
  // Ricerca della strada su una griglia (A*).
  route(s, g, M) {
    const n = this.n, W = this.W, ix = v => Math.round(v / CELL) + n, gx = ix(g[0]), gz = ix(g[1]), S = ix(s[0]) + ix(s[1]) * W, G = gx + gz * W, cost = new Float32Array(W * W).fill(1e9), from = new Int32Array(W * W).fill(-1), done = new Uint8Array(W * W), H = [[0, S]]; cost[S] = 0; M[G] = 0;
    const wall = (x, z) => x < 0 || z < 0 || x >= W || z >= W || M[x + z * W];
    const push = v => { H.push(v); let i = H.length - 1; while (i && H[i >> 1][0] > v[0]) { H[i] = H[i >> 1]; i >>= 1 } H[i] = v };
    const pop = () => { const r = H[0], v = H.pop(); if (H.length) { let i = 0; for (;;) { let c = i ? i * 2 : 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= v[0]) break; H[i] = H[c]; i = c } H[i] = v } return r };
    while (H.length) {
      const i = pop()[1]; if (i === G) { const P = [g]; for (let k = from[i]; k !== -1 && k !== S; k = from[k]) P.unshift([(k % W - n) * CELL, ((k / W | 0) - n) * CELL]); P.unshift(s); return P } if (done[i]) continue; done[i] = 1; const x = i % W, z = i / W | 0;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b || wall(x + a, z + b) || a && b && (wall(x + a, z) || wall(x, z + b))) continue; const j = x + a + (z + b) * W, c = cost[i] + (a && b ? 1.414 : 1); if (c < cost[j]) { cost[j] = c; from[j] = i; push([c + hypot(x + a - gx, z + b - gz), j]) } }
    }
    return null;
  }
}
export const touching = (p, q) => hit(p.body, p, q.body, q, 0);
