// Compone i versi dei 20 animali: vocine inventate da cartone animato, volutamente non realistiche. Serve ffmpeg.
// Uso: node strumenti/crea-versi.mjs   (scrive suoni/v0.mp3 … v19.mp3, nell’ordine di SPEC)
import { spawnSync } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const SR = 44100, TAU = Math.PI * 2, OUT = fileURLToPath(new URL('../suoni/', import.meta.url));
// Vocali (formanti di una voce piccola). m = bocca chiusa, y = tra i e u.
const VO = { a: [1050, 1750, 3600], e: [700, 2500, 3700], i: [420, 3300, 4300], o: [640, 1150, 3500], u: [450, 930, 3300], m: [330, 1300, 2900], y: [420, 2300, 3500] };
const at = (P, k) => { const x = k * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)); if (P.length === 1) return P[0]; const t = x - i, s = t * t * (3 - 2 * t); return P[i] + (P[i + 1] - P[i]) * s };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
// Sillaba: t inizio, d durata, f altezze in Hz, v vocali, a volume, g raschio (“rrr”), b soffio, vib tremolio.
function syl(B, { t, d, f, v, a = 1, g = 0, b = .02, vib = .012, att = .018, rel = .09 }) {
  const n = Math.round(d * SR), s0 = Math.round(t * SR), ph = new Float64Array(24), V = v.map(x => VO[x]); let low = 0;
  for (let i = 0; i < n; i++) {
    const k = i / n, T = i / SR, F0 = at(f, k) * (1 + vib * Math.sin(TAU * 7 * T) * Math.min(1, T * 6)), F = [0, 1, 2].map(j => at(V.map(x => x[j]), k));
    const env = Math.min(1, T / att) * Math.min(1, (d - T) / rel) ** 1.5 * (1 - .25 * k); let y = 0;
    for (let h = 1; h <= 24; h++) { const q = F0 * h; if (q > 9500) break; ph[h - 1] += TAU * q / SR; let H = .1; F.forEach((c, j) => { const w = [110, 160, 260][j] * 1.4; H += [1, .55, .22][j] / Math.sqrt(1 + ((q - c) / w) ** 2) }); y += Math.sin(ph[h - 1]) * H / h ** 1.05 }
    low += (rnd() * 2 - 1 - low) * .35; const gr = g ? 1 - g * (.5 + .5 * Math.sin(TAU * 31 * T + Math.sin(TAU * 11 * T))) : 1;
    B[s0 + i] += (y * gr + low * b * 3) * env * a;
  }
}
// Bollicina: un “blup” che sale. Campanellino: scintilla. Sbuffo: soffio morbido.
const blup = (B, t, f, a = 1, d = .11) => { let p = 0; for (let i = 0; i < d * SR; i++) { const k = i / d / SR; p += TAU * f * (1 + 1.3 * k * k) / SR; B[Math.round(t * SR) + i] += Math.sin(p) * Math.sin(Math.PI * k) ** .7 * a } };
const bell = (B, t, f, a = .3, d = .5) => { for (let i = 0; i < d * SR; i++) { const T = i / SR; B[Math.round(t * SR) + i] += (Math.sin(TAU * f * T) + .35 * Math.sin(TAU * f * 2.76 * T) * Math.exp(-T * 14)) * Math.exp(-T * 9) * Math.min(1, T / .003) * a } };
const puff = (B, t, d, a = .4, c = .12) => { let l = 0, m = 0; for (let i = 0; i < d * SR; i++) { const k = i / d / SR; l += (rnd() * 2 - 1 - l) * c; m += (l - m) * .02; B[Math.round(t * SR) + i] += (l - m) * Math.sin(Math.PI * k ** .6) * a * 3 } };
const VERSI = [
  ['cane: uip-uip!', B => { syl(B, { t: 0, d: .13, f: [430, 760, 620], v: ['u', 'a'], b: .03 }); syl(B, { t: .19, d: .17, f: [480, 900, 700], v: ['u', 'a'], b: .03 }) }],
  ['gatto: miiu?', B => { syl(B, { t: 0, d: .5, f: [560, 820, 780, 940], v: ['m', 'i', 'y', 'u'], att: .04, rel: .14, vib: .018 }) }],
  ['coniglio: pi-pi!', B => { syl(B, { t: 0, d: .09, f: [980, 1300], v: ['i'], a: .8, rel: .05 }); syl(B, { t: .13, d: .09, f: [1050, 1420], v: ['i'], a: .8, rel: .05 }); syl(B, { t: .28, d: .15, f: [1100, 1500, 1250], v: ['i', 'y'], a: .8 }) }],
  ['volpe: iá-iaaá', B => { syl(B, { t: 0, d: .12, f: [620, 880], v: ['i', 'a'] }); syl(B, { t: .17, d: .3, f: [700, 1080, 820], v: ['i', 'a', 'e'], vib: .02 }) }],
  ['panda: mumù', B => { syl(B, { t: 0, d: .17, f: [330, 400], v: ['m', 'u'], att: .035 }); syl(B, { t: .21, d: .3, f: [380, 520, 450], v: ['m', 'u'], att: .035, rel: .14 }) }],
  ['leone: raaur (cucciolo)', B => { syl(B, { t: 0, d: .52, f: [330, 520, 560, 380], v: ['e', 'a', 'a', 'u'], g: .6, b: .05, rel: .16 }) }],
  ['rana: chero-chero', B => { for (const [t, p] of [[0, 1], [.27, 1.12]]) { syl(B, { t, d: .1, f: [420 * p, 560 * p], v: ['e', 'e'], g: .45, rel: .04 }); syl(B, { t: t + .1, d: .13, f: [560 * p, 430 * p], v: ['o', 'u'], g: .45 }) } }],
  ['unicorno: hii-hii con scintille', B => { syl(B, { t: 0, d: .42, f: [720, 1150, 980, 1120, 860], v: ['i', 'e', 'i'], vib: .035, a: .8, rel: .14 });[1568, 2093, 2637, 3136].forEach((f, i) => bell(B, .16 + i * .075, f, .22)) }],
  ['drago: pf-raò', B => { puff(B, 0, .14, .35); syl(B, { t: .11, d: .38, f: [360, 640, 480], v: ['e', 'a', 'o'], g: .5, b: .05, rel: .13 }) }],
  ['dinosauro: gra-uu?', B => { syl(B, { t: 0, d: .2, f: [340, 500], v: ['o', 'a'], g: .55 }); syl(B, { t: .22, d: .26, f: [440, 700], v: ['a', 'u'], g: .15 }) }],
  ['pinguino: nut-nut!', B => { syl(B, { t: 0, d: .11, f: [560, 640, 540], v: ['m', 'u'], rel: .04 }); syl(B, { t: .17, d: .14, f: [640, 780, 610], v: ['m', 'u'], rel: .05 }) }],
  ['gufo: u-uuh', B => { syl(B, { t: 0, d: .13, f: [470, 500], v: ['u'], att: .03 }); syl(B, { t: .2, d: .36, f: [500, 610, 520], v: ['u', 'o', 'u'], att: .04, vib: .02, rel: .16 }) }],
  ['orso: uòf-uo', B => { syl(B, { t: 0, d: .19, f: [270, 380, 330], v: ['u', 'o'], b: .05 }); syl(B, { t: .25, d: .26, f: [320, 450, 360], v: ['m', 'o', 'u'], rel: .13 }) }],
  ['tigre: grrr-miao', B => { syl(B, { t: 0, d: .2, f: [330, 400], v: ['e', 'e'], g: .75, b: .05, a: .8 }); syl(B, { t: .2, d: .34, f: [480, 780, 600], v: ['i', 'a', 'o'], rel: .13 }) }],
  ['mucca: muuù', B => { syl(B, { t: 0, d: .62, f: [300, 390, 420, 520], v: ['m', 'u', 'u', 'y'], att: .06, rel: .16, vib: .016 }) }],
  ['scimmia: u-u-iá!', B => { syl(B, { t: 0, d: .1, f: [520, 640], v: ['u'], rel: .04 }); syl(B, { t: .14, d: .1, f: [580, 720], v: ['u'], rel: .04 }); syl(B, { t: .29, d: .22, f: [820, 1200, 950], v: ['i', 'a'] }) }],
  ['giraffa: hm-hmm?', B => { syl(B, { t: 0, d: .15, f: [440, 400], v: ['m'], a: 1.1, att: .03 }); syl(B, { t: .21, d: .3, f: [420, 640], v: ['m', 'y'], a: 1.1, att: .03 }) }],
  ['tartaruga: pop… mh!', B => { blup(B, 0, 420, .7); syl(B, { t: .2, d: .3, f: [360, 470, 540], v: ['m', 'o', 'u'], att: .04, rel: .13 }) }],
  ['polpo: blub-blub-blip', B => { blup(B, 0, 340, .8); blup(B, .13, 430, .8); blup(B, .24, 560, .7, .09); syl(B, { t: .34, d: .16, f: [620, 940], v: ['u', 'i'], a: .7 }) }],
  ['elefante: pu-puuú!', B => { syl(B, { t: 0, d: .12, f: [430, 520], v: ['u', 'e'], b: .04, rel: .05 }); syl(B, { t: .16, d: .38, f: [500, 800, 740, 900], v: ['u', 'e', 'e'], g: .18, b: .04, vib: .022, rel: .14 }) }],
];
const run = a => { const r = spawnSync('ffmpeg', ['-hide_banner', '-y', ...a], { encoding: 'utf8' }); if (r.status) throw Error(r.stderr); return r.stderr };
VERSI.forEach(([name, fn], n) => {
  const B = new Float64Array(Math.round(1.25 * SR)); fn(B);
  // Morbidezza: taglia gli acuti pungenti e aggiunge un filo di stanza.
  let l = 0; for (let i = 0; i < B.length; i++) { l += (B[i] - l) * .62; B[i] = l } const D = B.slice(); for (const [ms, g] of [[13, .16], [23, .12], [37, .09], [53, .06], [79, .04]]) { const k = Math.round(ms * SR / 1000); for (let i = k; i < B.length; i++) B[i] += D[i - k] * g }
  let end = B.length; while (end > 1 && Math.abs(B[end - 1]) < .002) end--; const m = B.slice(0, end).reduce((a, x) => Math.max(a, Math.abs(x)), 0);
  const wav = g => { const L = Math.min(B.length, end + 400), b = Buffer.alloc(44 + L * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + L * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(L * 2, 40); for (let i = 0; i < L; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, B[i] * g)) * 32000), 44 + i * 2); return b };
  const tmp = OUT + '_v.wav'; writeFileSync(tmp, wav(.5 / m));
  // Stesso volume percepito per tutti (−17 LUFS, senza superare −1,5 dB di picco).
  const I = +run(['-stream_loop', '12', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-']).match(/I:\s+(-?[\d.]+) LUFS/g).pop().match(/-?[\d.]+/)[0], g = Math.min(.5 / m * 10 ** ((-17 - I) / 20), .84 / m); writeFileSync(tmp, wav(g));
  run(['-i', tmp, '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '96k', OUT + 'v' + n + '.mp3']); rmSync(tmp); console.log(String(n).padStart(2), name.padEnd(34), (end / SR).toFixed(2) + ' s', 'guadagno', (20 * Math.log10(g * m)).toFixed(1) + ' dB', 'LUFS prima', I);
});
