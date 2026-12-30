// Trova i tre colori principali di ogni modello e li scrive in modelli/animali.json (campo col): servono a ricolorare le creature nuove.
// Rimisura anche la larghezza del corpo per altezza (fit.wd) sui vertici veri: ali e aculei sottili sfuggivano, e i giochi ci finivano dentro.
// Uso: node strumenti/colori.mjs   (dopo crea-animali.mjs). Ordine: principale, più chiaro, più scuro.
import fs from 'fs'; import z from 'zlib';
const d = new URL('../modelli/', import.meta.url), f = new URL('animali.json', d), J = JSON.parse(fs.readFileSync(f));
const feat = c => { const l = .3 * c[0] + .59 * c[1] + .11 * c[2]; return [l * .8, (c[0] - l) * 1.3, (c[2] - l) * 1.1] }, D = (a, b) => { const p = feat(a), q = feat(b); return p.reduce((s, v, i) => s + (v - q[i]) ** 2, 0) };
for (const n in J) {
  const u = z.gunzipSync(fs.readFileSync(new URL(n + '.lo.bin.gz', d))), b = u.buffer.slice(u.byteOffset, u.byteOffset + u.length), [nv, ni, nb] = new Uint32Array(b, 0, 3); let o = 12; o += nv * 6 + 3 & ~3; o += nv * 3 + 3 & ~3;
  const W = J[n].fit.wd, pv = new Int16Array(b, 12, nv * 3); for (let i = 0; i < nv; i++) { const x = Math.abs(pv[i * 3]) / 8192, y = pv[i * 3 + 1] / 8192, z = pv[i * 3 + 2] / 8192; if (z < -.25 || z > .8 || y < 0) continue; for (const e of [-.02, .02]) { const k = Math.max(0, Math.floor((y + e) * 10)); while (W.length <= k) W.push(0); W[k] = Math.max(W[k], +(x + .005).toFixed(3)) } }
  const c = new Uint8Array(b, o, nv * 4); o += nv * 12; const ix = new Uint16Array(b, o, ni), H = {};
  for (const i of new Set(ix.subarray(0, nb))) { const k = [0, 1, 2].map(j => c[i * 4 + j] >> 3).join(), h = H[k] ||= [0, 0, 0, 0]; h[3]++; for (let j = 0; j < 3; j++)h[j] += c[i * 4 + j] }
  const L = Object.values(H).map(h => [h[0] / h[3], h[1] / h[3], h[2] / h[3], h[3]]).sort((a, b) => b[3] - a[3]), C = [L[0]];
  while (C.length < 3) C.push(L.reduce((m, p) => { const q = Math.min(...C.map(x => D(x, p))) * p[3] ** .55; return q > m[0] ? [q, p] : m }, [-1])[1]);
  for (let t = 0; t < 12; t++) { const S = C.map(() => [0, 0, 0, 0]); for (const p of L) { let j = 0; C.forEach((x, i) => { if (D(x, p) < D(C[j], p)) j = i }); for (let i = 0; i < 3; i++)S[j][i] += p[i] * p[3]; S[j][3] += p[3] } S.forEach((s, i) => { if (s[3]) C[i] = [s[0] / s[3], s[1] / s[3], s[2] / s[3], s[3]] }) }
  C.sort((a, b) => b[3] - a[3]); const lum = x => .3 * x[0] + .59 * x[1] + .11 * x[2]; if (lum(C[1]) < lum(C[2])) [C[1], C[2]] = [C[2], C[1]];
  if (n === 'leone' || n === 'coccinella') C.reverse(); // qui il colore più esteso non è quello del pelo
  J[n].col = C.map(x => x.slice(0, 3).map(v => Math.round(v))); console.log(n, C.map(x => '#' + x.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, 0)).join('') + ' ' + x[3]).join('  '));
}
fs.writeFileSync(f, JSON.stringify(J));
