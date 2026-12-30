// Dai modelli .lo ricava quelli .mini per l’isola sui dispositivi lenti. Uso: npm i meshoptimizer, poi node strumenti/alleggerisci.mjs
import { gzipSync, gunzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const { MeshoptSimplifier: S } = await import(pathToFileURL(createRequire(process.cwd() + '/').resolve('meshoptimizer')).href); await S.ready;
const DIR = new URL('../modelli/', import.meta.url), pad = n => n + 3 & ~3;
for (const n of Object.keys(JSON.parse(readFileSync(new URL('animali.json', DIR))))) {
  const b = gunzipSync(readFileSync(new URL(n + '.lo.bin.gz', DIR))), u = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), [nv, ni, nb] = new Uint32Array(u, 0, 3); let o = 12;
  const take = (A, k) => { const a = new A(u, o, k); o += pad(a.byteLength); return a }, A = [take(Int16Array, nv * 3), take(Int8Array, nv * 3), take(Uint8Array, nv * 4), take(Uint8Array, nv * 4), take(Uint8Array, nv * 4)], ix = take(Uint16Array, ni);
  // Corpo e dettagli (occhi, naso, bocca) separati: all’aura serve solo il corpo. Il colore conta quanto la forma, così macchie e strisce restano.
  const P = Float32Array.from(A[0], v => v / 8192), C = Float32Array.from({ length: nv * 3 }, (_, i) => A[2][(i / 3 | 0) * 4 + i % 3] / 255);
  const low = (I, k) => S.simplifyWithAttributes(Uint32Array.from(I), P, 3, C, 3, [.35, .35, .35], null, Math.floor(I.length * k / 3) * 3, .05)[0], body = low(ix.subarray(0, nb), .34), det = low(ix.subarray(nb), .4), I = [...body, ...det];
  const map = new Map(), out = I.map(i => { if (!map.has(i)) map.set(i, map.size); return map.get(i) }), V = [...map.keys()], w = [3, 3, 4, 4, 4], sz = A.map((a, k) => pad(V.length * w[k] * a.BYTES_PER_ELEMENT)).concat(pad(out.length * 2)), f = Buffer.alloc(12 + sz.reduce((x, y) => x + y));
  f.writeUInt32LE(V.length, 0); f.writeUInt32LE(out.length, 4); f.writeUInt32LE(body.length, 8); let q = 12;
  A.forEach((a, k) => { const c = new a.constructor(V.length * w[k]); V.forEach((v, i) => { for (let j = 0; j < w[k]; j++) c[i * w[k] + j] = a[v * w[k] + j] }); Buffer.from(c.buffer).copy(f, q); q += sz[k] }); Buffer.from(Uint16Array.from(out).buffer).copy(f, q);
  const z = gzipSync(f, { level: 9 }); writeFileSync(new URL(n + '.mini.bin.gz', DIR), z); console.log(n.padEnd(10), ni / 3, '→', out.length / 3, 'triangoli', (z.length / 1024).toFixed(0) + ' KB');
}
