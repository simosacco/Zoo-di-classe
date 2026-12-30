// Prova dei cammini: node strumenti/prova-passi.mjs [quanti alunni] — simula 5 minuti d’isola e controlla che nessuno si tocchi.
import { readFileSync } from 'node:fs';
import { Passi, touching } from '../passi.js';
import { sizeFor, scaleFor, bodyOf } from '../isola-misure.js';
const META = Object.values(JSON.parse(readFileSync(new URL('../modelli/animali.json', import.meta.url)))), face = () => (Math.random() - .5) * 2;
let bad = 0;
for (const n of process.argv[2] ? [+process.argv[2]] : [8, 20, 25, 30, 36, 45]) for (const teacher of [0, 1]) {
  const F = sizeFor(n), s = scaleFor(n), w = new Passi(), blocks = [[-3.1 * F, -1.5 * F, 1.25 * F + .35], [0, -4.35 * F * .92, .85], [4 * F, 1.8 * F, .85], [-4.6 * F, 1.2 * F, .85]];
  w.look = () => face(); w.world(5.6 * F, -3.2 * F, blocks); const L = Array.from({ length: n }, (_, i) => { const p = { id: i }; w.add(p, bodyOf(META[i % META.length], s)); return p });
  if (teacher) { const p = { id: 'm', speed: .7, x: 0, z: 5.75 * F, dir: 0 }; w.add(p, { w: .42, a: 0, b: 0 }); L.push(p) }
  let touch = 0, walk = 0, out = 0, N = 0, jump = 0; const ms = []; const km = new Map(L.map(p => [p, 0]));
  for (let i = 0; i < 60 * 300; i++) {
    const B = L.map(p => [p.x, p.z]), t0 = performance.now(); w.tick(1 / 60); ms.push(performance.now() - t0); if (i % 900 === 899) { const p = L[i % n]; w.stop(p, 4, 0) }
    L.forEach((p, k) => { const d = Math.hypot(p.x - B[k][0], p.z - B[k][1]); km.set(p, km.get(p) + d); jump = Math.max(jump, d) });
    if (i % 12 === 0) { N++; for (let a = 0; a < L.length; a++) { if (L[a].trip) walk++; if (L[a].id !== 'm' && !w.open(L[a].x, L[a].z, -.05)) out++; for (let b = a + 1; b < L.length; b++) if (touching(L[a], L[b])) touch++ } }
  }
  ms.sort((a, b) => a - b); const lazy = [...km.values()].filter(d => d < 3).length, ok = touch / N < .15 && !out && jump < .03 && lazy <= n * .1; if (!ok) bad++;
  console.log(ok ? 'ok    ' : 'ERRORE', String(n).padStart(2), teacher ? 'con maestra' : 'senza      ', 'contatti medi', (touch / N).toFixed(3), '| in cammino', (100 * walk / N / L.length).toFixed(0) + '%', '| fuori', out, '| scatto max', jump.toFixed(3), '| pigri', lazy, '| ms: 99,9% entro', ms[ms.length * .999 | 0].toFixed(2), 'max', ms[ms.length - 1].toFixed(1), teacher ? '| maestra ' + km.get(L[n]).toFixed(0) + ' m' : '');
}
process.exitCode = bad ? 1 : 0;
