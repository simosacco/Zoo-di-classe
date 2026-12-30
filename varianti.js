// Le 1000 creature nate dai 50 modelli: colori e disegni del pelo (nello shader), proporzioni (sulle ossa) e parti in più.
// Gli accessori stanno sulle stesse ossa, quindi seguono da soli le nuove proporzioni; le parti in più lasciano il posto a ciò che si indossa lì.
import * as T from './vendor/three-0.188.min.js';
import { Kit, sph, cyl, tor, tube, ext, starP, finish } from './cosmetici3d.js';
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, cone = (r, h, n = 12) => new T.ConeGeometry(r, h, n);
export const varOf = sp => sp < 50 ? null : NUOVE[sp - 50];
/* ---------- colori ---------- */
const feat = c => { const l = .3 * c[0] + .59 * c[1] + .11 * c[2]; return [l * .8, (c[0] - l) * 1.3, (c[2] - l) * 1.1] }, lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
// Per ogni punto del corpo: quanto appartiene a ciascuno dei tre colori del modello e quanto è più chiaro o scuro del suo colore. Occhi, naso e bocca restano fuori (tutto zero).
export function tint(c, nv, body, col) {
  const F = col.map(feat), Y = col.map(x => .21 * lin(x[0]) + .72 * lin(x[1]) + .07 * lin(x[2])), P = new Float32Array(nv * 4), done = new Uint8Array(nv);
  for (const i of body) {
    if (done[i]) continue; done[i] = 1; const x = [c[i * 4], c[i * 4 + 1], c[i * 4 + 2]], f = feat(x), w = F.map(g => 1 / (((f[0] - g[0]) ** 2 + (f[1] - g[1]) ** 2 + (f[2] - g[2]) ** 2) + 30) ** 2.5), s = w[0] + w[1] + w[2], l = .21 * lin(x[0]) + .72 * lin(x[1]) + .07 * lin(x[2]);
    let y = 0; for (let k = 0; k < 3; k++) y += Y[k] * (P[i * 4 + k] = w[k] / s); P[i * 4 + 3] = Math.min(1.35, Math.max(.5, l / y));
  }
  return P;
}
const PAT = 'nmrspdztqvkwbfe';
export const VERT = ['attribute vec4 aP;varying vec4 vP;varying vec3 vR;', 'vP=aP;vR=position;'];
export const FRAG = `varying vec4 vP;varying vec3 vR;uniform float uVar,uE,uGl,uMe;uniform vec3 uK[4];
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1)),f.x),f.y),f.z);}
vec2 vo(vec3 p){vec3 i=floor(p-.5);float a=9.,b=9.;for(int k=0;k<8;k++){vec3 g=i+vec3(k&1,(k>>1)&1,k>>2),q=g+.2+.6*vec3(h3(g),h3(g+7.1),h3(g+3.7));float d=distance(p,q);if(d<a){b=a;a=d;}else b=min(b,d);}return vec2(a,b);}
float pat(vec3 p){
${[0, 'smoothstep(.40,.34,vo(p*8.).x)', 'smoothstep(.10,.06,abs(vo(p*6.).x-.33))', 'smoothstep(.05,.2,sin(p.z*27.+p.y*9.+4.*ns(p*3.))-.3)', 'smoothstep(.54,.57,ns(p*2.6+4.))', 'smoothstep(.95,.25,p.y+.18*ns(p*5.))', 'smoothstep(.34,.26,p.y+.06*ns(p*9.))', 'smoothstep(.16,.10,vo(p*7.).x)', 'smoothstep(.10,.02,vo(p*8.).y-vo(p*8.).x)*.75', 'smoothstep(.62,.5,p.y-.35*p.z+.05*ns(p*8.))', 'smoothstep(.13,.03,vo(p*4.5).y-vo(p*4.5).x)', 'smoothstep(-.1,.1,sin(atan(p.y-.7,p.x)*5.+length(p.xy-vec2(0.,.7))*19.+p.z*6.))'].map((g, i) => g ? `if(uP==${i})return ${g};` : '').join('\n')}
return 0.;}`;
export const FCOL = `float bodyM=min(1.,vP.x+vP.y+vP.z)*uVar;float patA=0.;
if(bodyM>.01){vec3 k=(vP.x*uK[0]+vP.y*uK[1]+vP.z*uK[2])*vP.w;if(uP>0){float m=smoothstep(.35,.7,vP.x);if(uP==5||uP==10||uP==7||uP==6)m=1.;patA=pat(vR)*m;vec3 c=uK[3];
if(uP==12){float h=vR.y*1.25+vR.z*.5+.05*sin(vR.x*9.);c=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.)*.8+.12;patA=m;}k=mix(k,c*mix(vP.w,1.,.4),patA);}
diffuseColor.rgb=mix(diffuseColor.rgb,k,bodyM);}`;
export const uni = () => ({ uVar: { value: 0 }, uP: { value: 0 }, uE: { value: 0 }, uGl: { value: 0 }, uMe: { value: 0 }, uK: { value: [0, 1, 2, 3].map(() => new T.Color()) } });
export function paint(u, v) {
  u.uVar.value = 1; u.uP.value = Math.max(0, PAT.indexOf(v.p)); u.uE.value = v.l; u.uGl.value = v.g; u.uMe.value = v.m; v.c.concat(v.k || 'fff').forEach((h, i) => u.uK.value[i].set('#' + h));
}
/* ---------- proporzioni ---------- */
// Dalle misure del modello (animali.json) a quelle della creatura. Le misure nelle ossa (at, fit) restano uguali: cambiano solo gli ingombri.
const CACHE = new Map();
export function metaOf(M, v, sp) {
  if (!v) return M; let q = CACHE.get(sp); if (q) return q; const { e = 1, g = 1, c = 1, t = 1, f = 1, z = 1 } = v.s, B = Object.fromEntries(M.bones.map(b => [b[0], b[2]])), leg = B.legBL ? B.legBL[1] : 0, up = leg * (g - 1), ny = B.head[1], ear = B.earL;
  const Y = y => z * (up + (y > ny ? ny + (y - ny) * t : y)), wd = Array.from({ length: Math.ceil(M.wd?.length || M.fit.wd.length * 1.35) + 4 }, () => 0);
  M.fit.wd.forEach((w, i) => { if (!w) return; const y0 = Y(i / 10), y1 = Y((i + 1) / 10), k = w * z * (i / 10 >= ny ? t * Math.max(1, e) : f); for (let j = Math.max(0, Math.floor(y0 * 10)); j <= Math.floor(y1 * 10 - 1e-6); j++) wd[j] = Math.max(wd[j], k) });
  // Le orecchie più grandi o più piccole contano per i cappelli: solo i pezzi che nascono dalle orecchie cambiano misura.
  const near = a => ear && e !== 1 && Math.abs(a[0]) > .05 && (a[0] > 0) === (ear[0] > 0) || ear && e !== 1 && Math.abs(a[0]) > .05, ap = M.fit.ap.map(a => { if (!near(a)) return a; const s = Math.sign(a[0]), E = [s * Math.abs(ear[0]), ear[1], ear[2]]; if (Math.hypot(a[0] - E[0], a[1] - E[1], a[2] - E[2]) > .3 && Math.hypot(a[3] - E[0], a[4] - E[1], a[5] - E[2]) > .3) return a; const S = (x, i) => E[i] + (x - E[i]) * e; return [S(a[0], 0), S(a[1], 1), S(a[2], 2), S(a[3], 0), S(a[4], 1), S(a[5], 2), a[6] * e, a[7] * e] });
  const tall = Math.max(Y(M.tall), e > 1 && ear ? Y(ear[1] + (M.tall - ear[1]) * e) : 0);
  CACHE.set(sp, q = { ...M, tall, wide: M.wide * z * Math.max(f, t) * Math.max(1, 1 + (e - 1) * .5), long: M.long.map(x => x * z * Math.max(1, f, t)), up: z * up, var: { e, g, c, t, f, z, up }, fit: { ...M.fit, ap, wd }, fk: e }); return q;
}
/* ---------- parti in più: [posto, disegno]. Testa: origine in cima, raggio .4. Schiena: fuori = −z, verso la testa = +y. Collo: raggio 1 ---------- */
const lite = (h, k = .4) => '#' + new T.Color(h).lerp(new T.Color('#fff'), k).getHexString(), dark = (h, k = .4) => '#' + new T.Color(h).lerp(new T.Color('#15101c'), k).getHexString();
const RB = ['#ff5d5d', '#ff9f43', '#ffd93d', '#4fc06a', '#4a90ff', '#9b6bff'], flame = (k, x, y, z, s) => k.add(sph(.06 * s, 12, 10), '#ff5a1f', { p: [x, y, z], s: [1, 1.5, .9], g: .4 }).add(cone(.05 * s, .13 * s, 12), '#ff7a1f', { p: [x, y + .11 * s, z], g: .4 }).add(cone(.028 * s, .09 * s, 10), '#ffd23f', { p: [x, y + .06 * s, z + .035 * s], g: .4 });
const shard = (k, x, y, z, r, h, c, a = 0, b = 0) => k.add(new T.CylinderGeometry(r * .75, r, h, 6), c, { p: [x + sin(-a) * h / 2, y + cos(a) * h / 2, z], r: [b, 0, a], g: 1 }).add(cone(r * .75, r * 1.5, 6), lite(c), { p: [x + sin(-a) * (h + r * .7), y + cos(a) * (h + r * .7), z], r: [b, 0, a], g: 1 });
const PARTI = {
  ciuffo: [['hat', (k, C) => { for (const [x, z, a, h] of [[0, .05, 0, .2], [-.05, 0, .35, .17], [.05, 0, -.35, .17], [0, -.06, .0, .16]]) k.add(cone(.045, h, 10), C[2], { p: [x - sin(a) * h * .4, h * .42, z], r: [z * 3, 0, a] }) }]],
  corna: [['hat', (k, C) => { for (const s of [1, -1]) k.add(tube([[s * .13, -.05, .08], [s * .2, .06, .09], [s * .22, .16, .04], [s * .17, .24, -.01]], .034, 14), '#f0e2c4', { g: .5 }).add(cone(.034, .08, 10), '#d8c49c', { p: [s * .15, .27, -.03], r: [-.3, 0, s * .6], g: .5 }) }]],
  palco: [['hat', k => { for (const s of [1, -1]) k.add(tube([[s * .08, -.03, 0], [s * .14, .12, 0], [s * .24, .26, -.02]], .02, 12), '#a8794a').add(tube([[s * .14, .12, 0], [s * .1, .2, .05], [s * .1, .27, .07]], .015, 8), '#a8794a').add(tube([[s * .19, .19, -.01], [s * .27, .21, .03], [s * .32, .28, .04]], .014, 8), '#a8794a') }]],
  antenne: [['hat', (k, C) => { for (const s of [1, -1]) k.add(tube([[s * .06, -.02, .04], [s * .1, .12, .08], [s * .17, .22, .1]], .011, 10), C[2]).add(sph(.032, 10, 8), C[0], { p: [s * .18, .24, .1] }) }]],
  foglia: [['hat', k => { k.add(tube([[0, -.03, 0], [.01, .06, 0], [0, .13, 0]], .012, 8), '#4f8f3a'); for (const s of [1, -1]) k.add(sph(.075, 12, 8), s > 0 ? '#6fc04a' : '#8ad45a', { p: [s * .07, .16, 0], s: [1.15, .28, .7], r: [0, 0, s * .45], g: .3 }) }]],
  spine: [['back', (k, C, h) => { const c = h || C[2]; for (let i = 0; i < 5; i++) { const y = .22 - i * .11, s = [.8, 1, 1.05, .9, .7][i]; k.add(cone(.055 * s, .16 * s, 4), c, { p: [0, y, -.05 * s - .01], r: [-PI / 2 + .25, 0, 0], g: .5, m: h ? .7 : 0, s: [.6, 1, 1] }) } }], ['hat', (k, C, h) => { for (const [z, s] of [[.08, .8], [-.03, 1], [-.14, .8]]) k.add(cone(.05 * s, .15 * s, 4), h || C[2], { p: [0, .04 * s, z], g: .5, m: h ? .7 : 0, s: [.6, 1, 1] }) }]],
  criniera: [['neck', (k, C) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 15; i++) { const a = (i + r / 2) / 15 * TAU; k.add(sph(.27, 10, 8), r ? C[1] : lite(C[0], .25), { p: [sin(a) * (1.02 + r * .12), .16 - r * .3, cos(a) * (1.02 + r * .12)], s: [1, 1.15, .8], g: .05 }) } }]],
  ali: [['back', (k, C) => { k.flies = [1, -1].map(s => { const h = new Kit(); [[.27, .08, .95, .22, .22], [.25, .075, .5, .23, .12], [.2, .065, .05, .19, .03]].forEach(([a, b, r, x, y], j) => h.add(sph(1, 14, 8), j % 2 ? C[1] : lite(C[0], .5), { p: [s * x, y, j * .008], s: [a, b, .018], r: [0, 0, s * r], g: .3 })); return [h, [s * .06, .1, -.04], (o, t) => { o.rotation.y = s * (.45 + sin(t * 3) * .25) }] }) }]],
  cristalli: [['hat', (k, C, h) => { shard(k, 0, -.03, 0, .038, .15, h); shard(k, -.07, -.03, .02, .028, .09, h, .35); shard(k, .07, -.03, .02, .028, .1, h, -.35) }], ['back', (k, C, h) => { for (const [x, y, l, a] of [[0, .12, .15, 0], [-.08, .02, .11, .4], [.09, .0, .12, -.4], [0, -.12, .1, 0]]) { const q = new Kit(); shard(q, 0, 0, 0, .035, l, h); k.add(new T.CylinderGeometry(.026, .035, l, 6), h, { p: [x + sin(-a) * l * .4, y, -l / 2 + .01], r: [-PI / 2, 0, a], g: 1 }).add(cone(.026, .055, 6), lite(h), { p: [x + sin(-a) * l * .4, y, -l - .015], r: [-PI / 2, 0, a], g: 1 }) } }]],
  fiamma: [['hat', k => { flame(k, 0, .03, 0, 1.25); flame(k, -.08, 0, .02, .8); flame(k, .08, 0, .02, .8) }], ['back', k => { for (const [y, s] of [[.18, .8], [.03, 1], [-.12, .8]]) k.add(cone(.06 * s, .19 * s, 10), '#ff6a1f', { p: [0, y, -.07 * s], r: [-PI / 2 + .5, 0, 0], g: .4 }).add(cone(.034 * s, .13 * s, 10), '#ffd23f', { p: [0, y + .025, -.06 * s], r: [-PI / 2 + .5, 0, 0], g: .4 }) }]],
  stelline: [['hat', k => { k.flies = [0, 1, 2].map(i => [new Kit().add(ext(starP(.055, .025), .014, .006), ['#ffe27a', '#bfa8ff', '#8fe0ff'][i], { g: .8 }), [0, .12, 0], (o, t) => { const a = t * .7 + i * TAU / 3; o.position.set(sin(a) * .2, .13 + sin(t * 1.3 + i * 2) * .035, cos(a) * .2); o.rotation.y = a }]) }]],
  panna: [['hat', k => { k.add(sph(.13, 18, 12), '#fff6ea', { p: [0, .0, 0], s: [1, .55, 1] }).add(sph(.095, 16, 12), '#fffaf2', { p: [0, .07, 0], s: [1, .6, 1] }).add(cone(.055, .1, 14), '#ffffff', { p: [0, .14, 0] }).add(sph(.042, 14, 10), '#e8304a', { p: [0, .2, 0], g: 1 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.add(box2(.03), RB[i % 6], { p: [sin(a) * .11, .035, cos(a) * .11], r: [0, a, .6] }) } }]],
  funghi: [['back', k => { for (const [x, y, s] of [[-.05, .12, 1], [.07, .0, .8], [-.04, -.12, .7]]) k.add(cyl(.024 * s, .03 * s, .09 * s, 10), '#fff2dc', { p: [x, y, -.03 * s], r: [-PI / 2, 0, 0] }).add(sph(.065 * s, 14, 8, 0, TAU, 0, PI / 2), '#e8553c', { p: [x, y, -.07 * s], r: [-PI / 2, 0, 0], g: .5 }).add(sph(.014 * s, 8, 6), '#fff', { p: [x + .02, y + .02, -.125 * s] }) }]],
  arco: [['hat', k => { RB.forEach((c, i) => k.add(sph(.042, 10, 8), c, { p: [0, .05 - Math.abs(i - 1.8) * .012, .13 - i * .062], s: [.7, 1.9, .9], r: [(2 - i) * .22, 0, 0], g: .2 })) }], ['back', k => { RB.forEach((c, i) => k.add(sph(.045, 10, 8), c, { p: [0, .25 - i * .09, -.03], s: [.7, .95, 1.5], g: .2 })) }]],
  luna: [['hat', k => { k.fly = [new Kit().add(ext(null, .03, .012, s => { s.absarc(0, 0, .095, PI * .32, PI * 1.68, false); s.absarc(.055, 0, .074, PI * 1.55, PI * .45, true) }), '#ffe48a', { g: .6 }), [0, .2, 0], (o, t) => { o.position.y = .2 + sin(t * 1.5) * .02; o.rotation.y = sin(t * .8) * .7 }] }]],
  nube: [['hat', k => { for (const [x, y, z, r] of [[0, .05, 0, .095], [.1, .02, .01, .07], [-.1, .02, .01, .07], [0, .02, .08, .065], [0, .02, -.08, .07]]) k.add(sph(r, 14, 10), '#ffffff', { p: [x, y, z], g: .03 }) }], ['back', k => { for (const [x, y, r] of [[0, .13, .075], [.08, .03, .07], [-.08, .03, .07], [0, -.03, .085], [0, -.15, .06]]) k.add(sph(r, 14, 10), '#ffffff', { p: [x, y, -.02], g: .03 }) }]],
  pinna: [['back', k => { k.add(ext(null, .02, .012, s => { s.moveTo(-.2, 0); s.lineTo(.18, 0); s.quadraticCurveTo(.1, .1, .16, .24); s.quadraticCurveTo(-.05, .2, -.2, 0) }), '#17808f', { p: [0, 0, .0], r: [-PI / 2, PI / 2, 0], g: .7 }) }], ['hat', k => { for (const [z, h] of [[.09, .1], [.02, .15], [-.05, .17], [-.12, .13]]) k.add(sph(1, 10, 8), z > 0 ? '#5fe0d0' : '#2fb0b8', { p: [0, h * .3, z], s: [.016, h * .62, .045], r: [-.25, 0, 0], g: .8 }) }]],
  fiori: [['hat', k => { for (const [x, y, z, c] of [[0, .02, .07, '#ff7fb0'], [-.1, 0, .01, '#ffd23f'], [.1, 0, .01, '#a98bff']]) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.add(sph(.034, 8, 6), c, { p: [x + cos(a) * .036, y + .025, z + sin(a) * .036], s: [1, .5, 1] }) } k.add(sph(.024, 8, 6), '#fff3a6', { p: [x, y + .04, z] }) } for (const s of [1, -1]) k.add(sph(.05, 10, 6), '#5fae48', { p: [s * .05, .0, -.06], s: [1.3, .3, .7], r: [0, s, 0] }) }]],
};
function box2(l) { return new T.CapsuleGeometry(.009, l, 3, 8) }
// Costruisce le parti di una creatura. Ritorna [posto, oggetto] per ognuna.
export const parts = (v, mat) => !v || !v.a ? [] : v.a.split(',').flatMap(a => { const [n, h] = a.split(':'), C = v.c.map(x => '#' + x); return (PARTI[n] || []).map(([slot, fn]) => [slot, w => finish(new Kit(), mat, fn, C, h), n]) });
