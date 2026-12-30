// Compone i versi degli animali e delle creature: vocine inventate da cartone animato, volutamente non realistiche. Serve ffmpeg.
// Uso: node strumenti/crea-versi.mjs   [numeri…]  (scrive suoni/v0.mp3, v1.mp3… nell’ordine di SPEC)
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
  ['maiale: oink-oink', B => { for (const [t, p] of [[0, 1], [.24, 1.15]]) syl(B, { t, d: .19, f: [420 * p, 560 * p, 760 * p], v: ['o', 'u', 'i'], g: .4, b: .05, rel: .05 }) }],
  ['pecora: be-e-eeh', B => { syl(B, { t: 0, d: .56, f: [560, 640, 600, 540], v: ['m', 'e', 'e', 'e'], vib: .07, att: .03, rel: .14 }) }],
  ['pulcino: pip-pip-pip!', B => { [0, .13, .26].forEach((t, i) => syl(B, { t, d: .09, f: [1300 + i * 90, 1700 + i * 90, 1450], v: ['i'], a: .75, rel: .05 })) }],
  ['pappagallo: cra-ciao!', B => { syl(B, { t: 0, d: .15, f: [620, 820], v: ['e', 'a'], g: .6, b: .05, rel: .04 }); syl(B, { t: .2, d: .28, f: [900, 1200, 760], v: ['i', 'a', 'o'], vib: .02 }) }],
  ['lupo: au-uuuh', B => { syl(B, { t: 0, d: .7, f: [420, 640, 860, 820, 660], v: ['a', 'u', 'u', 'u', 'u'], att: .05, rel: .22, vib: .02 }) }],
  ['koala: mm-nuà', B => { syl(B, { t: 0, d: .2, f: [350, 380], v: ['m'], a: 1.1, att: .05 }); syl(B, { t: .22, d: .32, f: [400, 580, 460], v: ['m', 'u', 'a'], att: .03, rel: .15 }) }],
  ['riccio: snif-snif pi', B => { puff(B, 0, .08, .35, .3); puff(B, .12, .08, .35, .3); syl(B, { t: .25, d: .18, f: [900, 1250, 1050], v: ['i', 'y'], a: .7 }) }],
  ['procione: cicici-cià', B => { [0, .08, .16].forEach(t => syl(B, { t, d: .065, f: [800, 980], v: ['i', 'e'], a: .8, rel: .03 })); syl(B, { t: .26, d: .24, f: [760, 1080, 820], v: ['i', 'a'] }) }],
  ['lontra: iiik-iá', B => { syl(B, { t: 0, d: .17, f: [1000, 1350, 1180], v: ['i'], a: .8, vib: .03 }); syl(B, { t: .2, d: .2, f: [850, 1150, 900], v: ['i', 'a'], a: .9 }); blup(B, .42, 520, .4) }],
  ['coccodrillo: gnam-gnam', B => { for (const [t, p] of [[0, 1], [.24, .88]]) syl(B, { t, d: .2, f: [380 * p, 560 * p, 420 * p], v: ['m', 'a', 'm'], g: .3, rel: .06 }) }],
  ['ippopotamo: uo-ho-ho', B => { [0, .17, .34].forEach((t, i) => syl(B, { t, d: .15, f: [340 - i * 20, 430 - i * 25], v: ['u', 'o'], b: .05, rel: .06, a: 1.1 })) }],
  ['rinoceronte: pff-mòo', B => { puff(B, 0, .16, .45); syl(B, { t: .16, d: .36, f: [290, 410, 350], v: ['m', 'o', 'o'], g: .25, att: .04, rel: .15 }) }],
  ['zebra: iii-ha-ha', B => { syl(B, { t: 0, d: .24, f: [780, 1050, 900], v: ['i', 'e'], vib: .05, a: .9 }); syl(B, { t: .27, d: .1, f: [720, 640], v: ['a'], b: .06, rel: .05 }); syl(B, { t: .4, d: .14, f: [660, 540], v: ['a'], b: .06, rel: .07 }) }],
  ['cervo: miò?', B => { syl(B, { t: 0, d: .16, f: [600, 720], v: ['m', 'i'], att: .03 }); syl(B, { t: .17, d: .3, f: [700, 580, 820], v: ['i', 'o', 'u'], att: .03, rel: .15, vib: .02 }) }],
  ['canguro: boing-boing ip!', B => { blup(B, 0, 260, .7, .15); blup(B, .19, 320, .7, .15); syl(B, { t: .38, d: .14, f: [760, 1080], v: ['i', 'e'] }) }],
  ['fenicottero: oh-là-là', B => { syl(B, { t: 0, d: .13, f: [700, 760], v: ['o'], rel: .05 }); syl(B, { t: .16, d: .13, f: [860, 900], v: ['a'], rel: .05 }); syl(B, { t: .32, d: .28, f: [820, 700, 640], v: ['a', 'a'], vib: .025, rel: .15 }) }],
  ['squalo: dun-dun… ciomp!', B => { syl(B, { t: 0, d: .13, f: [290, 270], v: ['u'], rel: .06 }); syl(B, { t: .19, d: .13, f: [310, 290], v: ['u'], rel: .06 }); syl(B, { t: .4, d: .16, f: [560, 760, 460], v: ['i', 'o', 'm'], rel: .05 }) }],
  ['balena: uuuUuuu', B => { syl(B, { t: 0, d: .85, f: [380, 520, 440, 700, 620], v: ['u', 'u', 'o', 'u', 'u'], att: .09, rel: .25, vib: .03 }); blup(B, .8, 600, .25) }],
  ['ape: zzz-iú', B => { syl(B, { t: 0, d: .36, f: [430, 500, 450, 560], v: ['m', 'i', 'm'], g: .55, vib: .05, att: .04 }); syl(B, { t: .38, d: .15, f: [760, 1100], v: ['i', 'u'], a: .8 }) }],
  ['coccinella: tì-tì-tì', B => { [880, 1100, 1320].forEach((f, i) => { syl(B, { t: i * .13, d: .1, f: [f, f * 1.12], v: ['i', 'y'], a: .7, rel: .05 }); bell(B, i * .13, f * 2, .1, .25) }) }],
  ['lumaca: sluuurp…', B => { syl(B, { t: 0, d: .5, f: [330, 420, 620, 900], v: ['y', 'u', 'u', 'i'], b: .09, att: .06, rel: .08, a: .8 }); blup(B, .54, 700, .5, .08) }],
  ['pipistrello: ic-ic!', B => { syl(B, { t: 0, d: .08, f: [1250, 1600], v: ['i'], a: .7, rel: .04 }); syl(B, { t: .11, d: .08, f: [1350, 1750], v: ['i'], a: .7, rel: .04 }); syl(B, { t: .24, d: .2, f: [980, 1300, 900], v: ['i', 'a'], g: .2, a: .8 }) }],
  ['fenice: tuii con faville', B => { syl(B, { t: 0, d: .46, f: [700, 1250, 1050, 1450], v: ['u', 'i', 'i'], vib: .03, a: .8, rel: .16 }); [1319, 1760, 2217].forEach((f, i) => bell(B, .2 + i * .09, f, .2)); puff(B, .1, .3, .12) }],
  ['grifone: chirr-ià!', B => { syl(B, { t: 0, d: .2, f: [520, 700], v: ['i', 'e'], g: .7, b: .04 }); syl(B, { t: .2, d: .32, f: [780, 1150, 880], v: ['i', 'a', 'a'], g: .15, rel: .14 }) }],
  ['yeti: brr-uà!', B => { syl(B, { t: 0, d: .22, f: [300, 340], v: ['m', 'u'], g: .8, a: 1.1 }); syl(B, { t: .22, d: .32, f: [380, 600, 440], v: ['u', 'a', 'o'], g: .2, b: .05, rel: .14 }) }],
  ['alieno: blip-uoo-ip', B => { blup(B, 0, 700, .5, .08); syl(B, { t: .09, d: .36, f: [600, 1000, 560, 980], v: ['u', 'y', 'o', 'i'], vib: .05, a: .9 }); blup(B, .47, 900, .5, .08) }],
  ['robot: bi-bop-bip', B => { [[0, 880, 'i'], [.14, 587, 'o'], [.28, 1175, 'i']].forEach(([t, f, v]) => { syl(B, { t, d: .11, f: [f], v: [v], vib: 0, att: .006, rel: .02, b: 0 }); bell(B, t, f, .16, .18) }) }],
  ['fantasma: uuu-uh!', B => { syl(B, { t: 0, d: .5, f: [520, 700, 560, 760], v: ['u', 'o', 'u'], vib: .045, att: .08, b: .06, rel: .15 }); syl(B, { t: .55, d: .12, f: [800, 900], v: ['u', 'a'], rel: .06 }) }],
  ['golem: toc-toc grom', B => { blup(B, 0, 190, .9, .07); blup(B, .11, 230, .9, .07); syl(B, { t: .22, d: .36, f: [260, 350, 300], v: ['o', 'o', 'm'], g: .6, b: .04, rel: .13 }) }],
  ['slime: blob-uìp', B => { blup(B, 0, 240, .9, .16); syl(B, { t: .15, d: .26, f: [420, 520, 900], v: ['u', 'y', 'i'], a: .9, rel: .07 }); blup(B, .42, 640, .5, .09) }],
];
const run = a => { const r = spawnSync('ffmpeg', ['-hide_banner', '-y', ...a], { encoding: 'utf8' }); if (r.status) throw Error(r.stderr); return r.stderr };
const only = process.argv.slice(2).map(Number);
VERSI.forEach(([name, fn], n) => {
  if (only.length && !only.includes(n)) return;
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
