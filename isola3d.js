// L’isola in 3D: terreno, mare, cielo, decorazioni e animali che passeggiano.
import * as T from './vendor/three-0.188.min.js';
import { Kit, sph, cyl, makeDeco, hasDeco, makeHuman, tick } from './cosmetici3d.js';
import { Passi } from './passi.js';
import { sizeFor, scaleFor, bodyOf } from './isola-misure.js';
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos;
const TEMA = {
  day: { sky: ['#4aa9f0', '#cdeeff'], sea: ['#4fc4e8', '#1b78bd'], g1: '#8fd45f', g2: '#5fb548', sand: '#f6dfa4', sun: '#fff1d0', si: 2.5, amb: 1.25, orb: '#ffe27a', leaf: 0 },
  night: { sky: ['#0c1440', '#3b4f94'], sea: ['#2a5fa0', '#0d2350'], g1: '#3f7f63', g2: '#2c6450', sand: '#9c97a0', sun: '#aac4ff', si: 1.15, amb: .62, orb: '#f7f3d6', leaf: 0, night: 1 },
  snow: { sky: ['#8fb9d8', '#eef6fb'], sea: ['#8fd0e8', '#3f86b0'], g1: '#ffffff', g2: '#dfeaf4', sand: '#e9e3d6', sun: '#ffffff', si: 1.9, amb: 1.35, orb: '#fff8e0', leaf: 0, snow: 1 },
  sunset: { sky: ['#5a4a9c', '#ffb27a'], sea: ['#f09a7a', '#6a4f9a'], g1: '#a9b84e', g2: '#7f9a3f', sand: '#f3c890', sun: '#ffb070', si: 2.5, amb: .95, orb: '#ff9a4a', leaf: 0, low: 1 },
  spring: { sky: ['#6cbcf5', '#ffeaf4'], sea: ['#6fd6e6', '#2f8fc8'], g1: '#a8e06a', g2: '#78c655', sand: '#f8e6b4', sun: '#fff3dc', si: 2.4, amb: 1.3, orb: '#ffe27a', leaf: 1 },
};
// F = quanto è grande l’isola (cresce con il numero di alunni), G = quanto crescono le altezze.
let F = 1, G = 1;
const coast = a => 7.5 + .32 * sin(3 * a + 1) + .22 * sin(5 * a + 2) + .12 * sin(9 * a);
const POND = [-3.1, -1.5, 1.25], HILLS = [[-3.4, -5.0, 1.5, 1.7], [3.6, -5.2, 1.25, 1.8], [.3, -5.9, .85, 1.5]];
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, noise = (x, z) => sin(x * 1.1 + 1) * cos(z * 1.3) + .5 * sin(x * 2.3 + z * 1.7);
export const height = (x, z) => G * h0(x / F, z / F, noise(x, z));
function h0(x, z, nz) {
  const r = Math.hypot(x, z), t = r / coast(Math.atan2(z, x)); let y = nz * .045 * (1 - sm(.7, .95, t)); for (const [a, b, h, w] of HILLS) y += h * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (w * w * .6)) * (1 - sm(.86, 1, t));
  y -= sm(.84, 1.02, t) * .5 + sm(1, 1.35, t) * 2; const d = Math.hypot(x - POND[0], z - POND[1]) / POND[2]; return y - (1 - sm(.62, 1.08, d)) * .42;
}
const col = h => new T.Color(h);
function rnd(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647 }

export class Island {
  constructor(api) { this.a = api; this.s = new T.Scene(); this.cam = new T.PerspectiveCamera(36, 1.6, .5, 320); this.L = api.lights(this.s); this.L.d.castShadow = true; const h = this.L.d.shadow; h.mapSize.set(2048, 2048); Object.assign(h.camera, { left: -9.5, right: 9.5, top: 9.5, bottom: -9.5, near: 1, far: 40 }); h.bias = -.0004; h.normalBias = .03; h.radius = 4; this.w = new T.Group(); this.dg = new T.Group(); this.s.add(this.w, this.dg); this.P = new Map(); this.cv = document.createElement('canvas'); this.cv.className = 'isl'; this.cv.setAttribute('aria-hidden', 'true'); this.yaw = 0; this.z = 1; this.px = this.pz = 0; this.now = [0, 1, 0, 0]; this.pts = new Map(); this.lv = this.a.level(); this.top = 3; this.avg = .017; this.qt = 0; this.fr = 0; this.acc = 0; this.tp = new Map(); const w = this.way = new Passi(); w.rest = p => this.rest(p); w.look = () => Math.random() < .7 ? this.yaw + (Math.random() - .5) * 1.8 : null; this.live = []; this.block = []; this.drag() }
  // Un dito gira l’isola (o la sposta, se è ingrandita), due dita ingrandiscono. In modalità LIM decide il docente cosa è permesso.
  drag() {
    const c = this.cv, P = this.pts, two = () => { const [a, b] = [...P.values()]; return Math.hypot(a.x - b.x, a.y - b.y) }; let gap = 0, far = 0;
    c.onpointerdown = e => { P.set(e.pointerId, { x: e.clientX, y: e.clientY }); c.setPointerCapture(e.pointerId); if (P.size === 1) far = 0; if (P.size === 2) { gap = two(); far = 99 } };
    c.onpointermove = e => {
      const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; far += Math.abs(dx) + Math.abs(dy);
      if (P.size === 2) { const g = two(); if (this.ctl.zoom && gap) this.zoom(g / gap); gap = g } else if (this.z > 1.02) this.pan(dx, dy); else if (this.ctl.rot) this.turn(-dx * .004);
    };
    c.onpointerup = c.onpointercancel = e => { const p = P.get(e.pointerId); P.delete(e.pointerId); gap = 0; if (p && e.type === 'pointerup' && far < 9 && !P.size && this.ctl.tap && this.ctl.zoom) this.tap(e) };
    c.addEventListener('wheel', e => { if (!this.ctl.zoom || !(this.ctl.tap || e.ctrlKey || this.z > 1.02)) return; e.preventDefault(); this.zoom(Math.exp(-e.deltaY * .0016)) }, { passive: false });
  }
  touch() { this.cv.style.touchAction = this.ctl.tap || this.z > 1.02 ? 'none' : 'pan-y'; this.still = 0 }
  turn(d) { this.yaw = Math.max(-1.1, Math.min(1.1, this.yaw + d)); this.touch() }
  zoom(k) { this.z = Math.max(1, Math.min(4, this.z * k)); this.pan(0, 0) }
  pan(dx, dy) { const k = this.D / this.z / (this.el ? this.el.clientHeight : 500) * .65, s = sin(this.yaw), c = cos(this.yaw), m = 6.5 * F * (1 - 1 / this.z); this.px -= (dx * c + dy * 1.7 * s) * k; this.pz -= (-dx * s + dy * 1.7 * c) * k; const r = Math.hypot(this.px, this.pz); if (r > m) { this.px *= m / r; this.pz *= m / r } this.touch() }
  // Tocco sulla LIM: ingrandisce quel punto; quando è già grande torna a tutta l’isola.
  tap(e) {
    if (this.z > 2.4) return this.home(); const b = this.cv.getBoundingClientRect(), r = new T.Raycaster(); r.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), this.cam);
    const p = r.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3()); if (!p || Math.hypot(p.x, p.z) > 11 * F) return; this.z *= 1.8; this.px = p.x; this.pz = p.z; this.pan(0, 0);
  }
  home() { this.z = 1; this.px = this.pz = 0; this.yaw = 0; this.touch() }
  off() { this.on = false }
  mount(el, d) {
    this.on = true; this.still = 0; el.prepend(this.cv); this.el = el; this.btn = new Map([...el.querySelectorAll('.pt3')].map(b => [b.dataset.id, b])); this.lab = [...el.querySelectorAll('.tc3')];
    this.ctl = d.ctl || { zoom: true, rot: true }; if (!this.ctl.zoom && this.z > 1) { this.z = 1; this.px = this.pz = 0 } if (!this.ctl.rot) this.yaw = 0; this.touch();
    const go = { in: () => this.zoom(1.4), out: () => this.zoom(1 / 1.4), l: () => this.turn(-.35), r: () => this.turn(.35), home: () => this.home() }; el.querySelectorAll('[data-iz]').forEach(b => b.onclick = go[b.dataset.iz]);
    const f = sizeFor(d.kids.length), key = d.th + f; if (this.key !== key) { this.rs = f / F; F = f; G = 1 + (f - 1) * .6; this.key = key; this.dsig = ''; this.world(d.th) }
    const sig = JSON.stringify([d.deco, d.teachers, key]); if (sig !== this.dsig) { this.dsig = sig; this.deco(d) }
    const ps = scaleFor(d.kids.length); if (ps !== this.ps) { this.ps = ps; for (const p of this.P.values()) p.body = bodyOf(this.a.meta(p.sp), ps) } const ids = new Set(d.kids.map(k => k.id));
    for (const [id, p] of this.P) if (!ids.has(id)) { p.pet && p.pet.dispose(); this.way.del(p); this.P.delete(id) }
    d.kids.forEach((k, i) => {
      let p = this.P.get(k.id); if (!p) { p = {}; this.way.add(p, bodyOf(this.a.meta(k.sp), ps)); this.P.set(k.id, p) }
      p.k = k; if (!p.pet || p.sp !== k.sp) { p.sp = k.sp; p.body = bodyOf(this.a.meta(k.sp), ps); this.a.makePet(k.sp, i * 1.7 + .3, this.lv < 2 ? '.mini' : '.lo').then(q => { if (this.P.get(k.id) !== p || p.sp !== k.sp) return q.dispose(); if (p.pet) p.pet.dispose(); p.pet = q; this.a.dressPet(q, p.k); this.s.add(q.g); this.still = 0 }).catch(() => { p.sp = -1 }) } else this.a.dressPet(p.pet, k);
    });
  }
  play(id, e) { const p = this.P.get(id); if (p && p.pet) { this.way.stop(p, 4, this.yaw); p.pet.mode = 'idle'; p.pet.play(e) } }
  // Cosa fa chi ha finito la pausa: dorme, fa un salto di gioia o (0) va da un’altra parte.
  rest(p) { if (p.man) return 0; if (!p.pet) return 1; const r = Math.random(); if (this.c.night && r < .55) { p.pet.mode = 'sleep'; return 14 + Math.random() * 20 } p.pet.mode = 'idle'; if (r > .9) { p.pet.play('happy'); return 3 } return 0 }
  clear(g) { g.traverse(o => { if (o.geometry) o.geometry.dispose() }); g.clear() }
  world(th) {
    const c = this.c = TEMA[th] || TEMA.day, W = this.w, R = rnd(77), mat = this.a.basic(); this.clear(W); this.flo = [];
    this.L.d.color.set(c.sun); this.L.d.intensity = c.si; this.L.d.position.set((c.low ? 9 : 6) * F, (c.low ? 6 : 12) * F, 7 * F); { const h = this.L.d.shadow.camera, r = 9.2 * F; Object.assign(h, { left: -r, right: r, top: r, bottom: -r, far: 40 * F }); h.updateProjectionMatrix() } this.L.h.intensity = c.amb; this.L.h.color.set(c.night ? '#8fa6e8' : '#ffffff'); this.L.h.groundColor.set(c.g2); this.L.b.intensity = c.night ? .7 : .5; this.s.environmentIntensity = c.night ? .3 : .8;
    // terreno
    const nr = 64, na = 120, g = new T.BufferGeometry(), P = [], C = [], I = [], a1 = col(c.g1), a2 = col(c.g2), sd = col(c.sand), wet = col(c.sand).multiplyScalar(.72), rock = col('#8d8f94'), t = new T.Color();
    for (let i = 0; i <= nr; i++)for (let j = 0; j <= na; j++) { const a = j / na * TAU, r = i / nr * coast(a) * 1.4 * F, x = cos(a) * r, z = sin(a) * r, y = height(x, z), k = r / coast(a) / F, pd = Math.hypot(x / F - POND[0], z / F - POND[1]) / POND[2]; P.push(x, y, z); t.copy(a1).lerp(a2, sm(-.5, .8, noise(x * 1.4 + 3, z * 1.4) + (R() - .5) * .35)); t.lerp(sd, sm(.81, .86, k + sin(a * 17) * .008)); t.lerp(sd, 1 - sm(1.02, 1.12, pd)); t.lerp(wet, sm(.965, 1.0, k)); C.push(t.r, t.g, t.b) }
    for (let i = 0; i < nr; i++)for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; I.push(a, a + 1, b, b, a + 1, b + 1) } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const land = new T.Mesh(g, mat); land.receiveShadow = true; W.add(land);
    // mare con schiuma sulla riva
    const sea = new T.Mesh(new T.CircleGeometry(110, 96), new T.ShaderMaterial({ uniforms: this.su = { F: { value: F }, t: { value: 0 }, a: { value: col(c.sea[0]) }, b: { value: col(c.sea[1]) }, h: { value: col(c.sky[1]) }, n: { value: c.night ? .35 : 1 } }, vertexShader: 'varying vec2 p;void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 p;uniform float t,n,F;uniform vec3 a,b,h;
void main(){vec2 p=p/F;float g=atan(p.y,p.x),r=length(p),c=7.5+.32*sin(3.*g+1.)+.22*sin(5.*g+2.)+.12*sin(9.*g),d=r-c*.985;
float w=sin(p.x*1.7+t*.9+sin(p.y*1.3+t*.5)*1.4)*sin(p.y*2.1-t*.7+sin(p.x*.9)*1.2);
vec3 k=mix(a,b,smoothstep(.0,7.,d));k+=smoothstep(.72,.98,w)*.16*n*(1.-smoothstep(8.,26.,r));
float f=0.;for(int i=0;i<3;i++){float o=fract(t*.12+float(i)/3.);float q=abs(d-(1.-o)*1.9+sin(g*23.+float(i)*2.)*.05);f+=smoothstep(.1,.0,q)*sin(o*3.14)*.75;}
k=mix(k,vec3(1.),clamp(f+smoothstep(.12,.0,d),0.,1.)*mix(.35,.9,n));k=mix(k,h,smoothstep(14.,60.,r));gl_FragColor=vec4(k,1.);
#include <colorspace_fragment>
}` })); sea.rotation.x = -PI / 2; sea.position.y = -.33 * G; W.add(sea);
    const pond = new T.Mesh(new T.CircleGeometry(POND[2] * 1.02 * F, 40), new T.MeshStandardMaterial({ color: c.snow ? '#d8f1fb' : c.sea[0], roughness: .08, metalness: .1, transparent: true, opacity: .86 })); pond.rotation.x = -PI / 2; pond.position.set(POND[0] * F, -.13 * G, POND[1] * F); pond.receiveShadow = true; W.add(pond);
    // cielo
    const sky = new T.Mesh(new T.SphereGeometry(150, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: col(c.sky[0]) }, b: { value: col(c.sky[1]) } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.34,p.y)),1.);\n#include <colorspace_fragment>\n}' })); sky.renderOrder = -2; W.add(sky);
    const orb = new T.Mesh(sph(3.4, 32, 20), new T.MeshBasicMaterial({ color: c.orb })); orb.position.set(c.low ? -9 : 19, c.low ? 1 : 6, -62); W.add(orb);
    if (c.night) { const n = 260, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = -PI * R(), e = R() * .42 + .02; p.set([cos(a) * cos(e) * 140, sin(e) * 140, sin(a) * cos(e) * 140], i * 3) } const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(p, 3)); W.add(new T.Points(q, new T.PointsMaterial({ color: '#fff8dc', size: 2.4, sizeAttenuation: false }))) }
    this.cl = []; if (!c.night) for (let i = 0; i < 6; i++) { const k = new Kit(), w = c.low ? '#ffd9c4' : '#ffffff'; for (let j = 0; j < 5; j++) k.add(sph(1, 14, 10), w, { p: [(j - 2) * .95, sin(j * 2.1) * .2, R() * .5], s: [1.1, .72 + .3 * sin(j * .8), .8], g: 0 }); const o = k.done(new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .92 })); o.children[0].castShadow = false; o.position.set(-34 + i * 13, 7 + R() * 5.5, -44 - R() * 8); o.scale.setScalar(1.3 + R() * .7); W.add(o); this.cl.push(o) }
    // piante, sassi, erba, fiori
    const k = new Kit(), tint = s => c.snow ? '#eef5fb' : c.leaf ? ['#ffb3d0', '#ff94bd', '#ffd0e2'][s % 3] : ['#4bb166', '#5fc378', '#3e9e58'][s % 3];
    [[-5.4, -3.2, 1.15], [-4.7, -4.6, 1.4], [-2.1, -5.7, 1.2], [1.9, -5.9, 1.1], [4.9, -4.4, 1.45], [5.8, -2.8, 1.1], [-6.4, .5, .9], [3.1, -5.0, 1.0], [6.35, .9, .85]].concat(F > 1.2 ? [[-3.9, -5.3, 1.2], [.7, -6.5, 1.3], [5.6, -3.7, 1.25], [-6.2, -1.9, 1.1]] : [], F > 1.4 ? [[-5.9, -2.6, 1.3], [2.6, -6.1, 1.35], [4.1, -5.2, 1.15], [-1.2, -6.4, 1.25], [6.5, -.7, 1], [-6.6, 1.6, .95]] : []).forEach(([x, z, s], i) => { x *= F; z *= F; const y = height(x, z); k.add(cyl(.09 * s, .15 * s, .8 * s, 10), '#8a5a3a', { p: [x, y + .38 * s, z], g: 0 }); if (i % 3 === 1 && !c.leaf) for (let j = 0; j < 3; j++) k.add(new T.ConeGeometry((.62 - j * .15) * s, .72 * s, 18), c.snow ? '#e6f0f8' : ['#2f8f5b', '#37a068', '#43b078'][j], { p: [x, y + (.95 + j * .4) * s, z], g: 0 }); else [[0, 1.15, 0, .56], [.34, .95, .1, .38], [-.33, 1, .05, .37], [.04, 1.52, 0, .36]].forEach(([a, b, d, r], j) => k.add(new T.IcosahedronGeometry(r * s, 3), tint(i + j), { p: [x + a * s, y + b * s, z + d * s], g: 0 })) });
    for (let i = 0; i < 16 * F; i++) { const a = R() * TAU, r = coast(a) * F * (.86 + R() * .1), x = cos(a) * r, z = sin(a) * r; k.add(new T.IcosahedronGeometry(.1 + R() * .17, 1), c.snow ? '#dfe6ec' : ['#a9adb3', '#94999f', '#bdb7ab'][i % 3], { p: [x, height(x, z) + .03, z], s: [1.2, .75, 1], r: [0, R() * 3, 0], g: .1 }) }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2, x = (POND[0] + cos(a) * POND[2] * 1.1) * F, z = (POND[1] + sin(a) * POND[2] * 1.1) * F; k.add(new T.IcosahedronGeometry(.13 + R() * .07, 1), '#a9adb3', { p: [x, height(x, z) + .05, z], s: [1.3, .7, 1], g: .1 }) }
    if (!c.snow) for (const [a, b] of [[-.4, .3], [.35, -.35], [.1, .55]]) k.add(cyl(.2, .2, .02, 20), '#3f9e4d', { p: [(POND[0] + a) * F, -.115 * G, (POND[1] + b) * F] }).add(sph(.07, 10, 8), '#ff9ec4', { p: [(POND[0] + a) * F, -.115 * G + .045, (POND[1] + b) * F], s: [1, .8, 1] });
    if (!c.snow) { const F = ['#ff6f8f', '#ffd23f', '#ffffff', '#c79bff', '#ff9d5c'], n = (c.leaf ? 130 : 60) * F * F; for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 6 * F, x = cos(a) * r, z = sin(a) * r; if (Math.hypot(x - POND[0] * F, z - POND[1] * F) < POND[2] * 1.2 * F) continue; const y = height(x, z); k.add(cyl(.008, .008, .13, 4), '#3f9a4d', { p: [x, y + .06, z] }).add(sph(.045, 7, 5), F[i % 5], { p: [x, y + .14, z], s: [1, .6, 1] }).add(sph(.02, 5, 4), F[i % 5] === '#ffd23f' ? '#ff8a3d' : '#ffd23f', { p: [x, y + .165, z] }) } }
    W.add(k.done(mat)); { const n = Math.round(420 * F * F), b = new T.ConeGeometry(.03, .17, 4); b.translate(0, .08, 0); const m = new T.InstancedMesh(b, new T.MeshStandardMaterial({ roughness: 1 }), n), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 6.05 * F, x = cos(a) * r, z = sin(a) * r, h = Math.hypot(x - POND[0] * F, z - POND[1] * F) < POND[2] * 1.15 * F ? 0 : .6 + R() * .8; M.compose(new T.Vector3(x, height(x, z), z), q.setFromEuler(e.set((R() - .5) * .6, R() * 3, (R() - .5) * .6)), new T.Vector3(h, h, h)); m.setMatrixAt(i, M); m.setColorAt(i, col(R() > .5 ? c.g1 : c.g2).multiplyScalar(.9 + R() * .2)) } m.receiveShadow = true; W.add(m) }
    if (c.snow || c.leaf || c.night) { const n = c.snow ? 260 : c.leaf ? 70 : 34, p = this.fp = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(R() - .5) * 18 * F, R() * 8, (R() - .5) * 15 * F], i * 3); const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(p, 3)); this.fall = new T.Points(q, new T.PointsMaterial({ color: c.snow ? '#ffffff' : c.leaf ? '#ffb3d0' : '#ffec8a', size: c.night ? .13 : c.leaf ? .13 : .1, transparent: true, opacity: .95 })); this.fall.frustumCulled = false; W.add(this.fall) } else this.fall = null;
  }
  deco(d) {
    this.clear(this.dg); this.live = []; this.block = [[POND[0] * F, POND[1] * F, POND[2] * F + .35]]; const mat = this.a.basic(), put = (o, x, z, s, ry = 0) => { o.position.set(x, height(x, z) - .02, z); o.scale.setScalar(s); o.rotation.y = ry; this.dg.add(o) };
    const slot = i => { const a = [-1.57, -2.25, -.9, -2.8, -.35, 3.0, .12, -1.95, -1.2, 2.6, .55, -2.55, -.62, -3.0][i % 14], r = (i % 14 === 0 || i % 14 > 6 ? 4.35 : 5.45) - Math.floor(i / 14) * 1.3; return [(cos(a) * r + (i % 14 === 7 ? 1.0 : 0)) * F, (sin(a) * r * .92 + (i % 14 === 5 || i % 14 === 6 ? .3 : 0)) * F] };
    d.deco.slice(0, 28).forEach((e, i) => { const [x, z] = slot(i); this.block.push([x, z, .85 * G]); if (hasDeco(e)) { const o = makeDeco(e, mat); this.live.push(o); put(o, x, z, 1.18 * G, -x * .1 / F) } else { const k = new Kit().add(cyl(.05, .06, .7, 10), '#8a5a3a', { p: [0, .35, 0] }).add(cyl(.42, .42, .07, 28), '#fff3d9', { p: [0, .95, 0], r: [PI / 2, 0, 0] }).add(new T.TorusGeometry(.42, .045, 10, 32), '#c98a4a', { p: [0, .95, 0] }).done(mat), c = document.createElement('canvas'); c.width = c.height = 128; const x2 = c.getContext('2d'); x2.font = '92px sans-serif'; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText(e, 64, 70); const m = new T.Mesh(new T.PlaneGeometry(.6, .6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true })); m.position.set(0, .95, .05); k.add(m); put(k, x, z, 1.1 * G) } });
    this.T = d.teachers.map((t, i) => { const o = makeHuman(t, mat), n = d.teachers.length, x = (i - (n - 1) / 2) * Math.min(2.6, 9 * F / n), z = 5.75 * F - Math.abs(x) * .22; put(o, x, z, 1); this.live.push(o); const key = t.id || i; let p = this.tp.get(key); if (t.walk) { if (!p) { this.tp.set(key, p = { man: 1, speed: .7, x, z, dir: 0 }); this.way.add(p, { w: .42, a: 0, b: 0 }) } p.seen = d } else this.block.push([x, z, .6]); return { o, x, z, p: t.walk && p } });
    for (const [k, p] of this.tp) if (p.seen !== d) { this.way.del(p); this.tp.delete(k) }
    this.way.world(5.6 * F, -3.2 * F, this.block, this.rs); this.rs = 1; this.baked = false;
  }
  draw(t, dt) {
    const W = this.el.clientWidth, H = this.el.clientHeight; if (!W || !H) return; if (this.a.calm.matches) { if (this.still > 3 && this.still2 === [...this.P.values()].filter(p => p.pet).length) return; this.still++; this.still2 = [...this.P.values()].filter(p => p.pet).length; dt = 0; t = 1 }
    // Qualità adattiva: 3 massima … 0 leggera, −1 leggera a 30 immagini al secondo regolari (meglio di 40 irregolari).
    // I singoli scatti (caricamento, schermo intero) non contano. Un livello che non regge non viene più riprovato.
    if (dt < .1 || this.lag) { this.avg = this.avg * .96 + Math.min(dt, .1) * .04; this.qt += dt } this.lag = dt >= .1;
    const set = l => { this.lv = l; this.qt = 0; this.avg = .017; this.baked = false; this.a.level(l) }, hz30 = v => Math.abs(v - .0333) < .0015;
    if (this.qt > 1.5 && this.avg > .0215 && this.lv > -1) { this.a0 ??= this.avg; this.top = this.lv - 1; set(this.lv - 1) }
    else if (this.lv === -1 && this.qt > 3 && hz30(this.avg) && hz30(this.a0 || 0)) { this.top = 2; this.a0 = 0; set(2); this.qt = -1e9 } // lo schermo stesso va a 30
    else if (this.lv < this.top && this.qt > 8 && this.avg < .0185) set(this.lv + 1);
    this.acc += dt; if (this.lv < 0 && this.acc < 1 / 34) return; dt = this.acc; this.acc = 0; const q = this.q = Math.max(0, this.lv), fr = ++this.fr;
    const r = this.a.dpr(), k = Math.min([.85, Math.min(r, 1), Math.min(r, 1.5), r < 1.5 ? 1.5 : r][q], Math.sqrt(6.6e6 / (W * H))), w = Math.round(W * k), h = Math.round(H * k); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h }
    this.way.tick(Math.min(dt, .1)); this.su.t.value = t; for (const o of this.live) tick(o, t); this.cl.forEach((o, i) => { o.position.x += dt * (.25 + i * .04); if (o.position.x > 44) o.position.x = -44 });
    if (this.fall) { const p = this.fp, c = this.c; for (let i = 0; i < p.length; i += 3) { if (c.night) { p[i] += sin(t * .7 + i) * dt * .4; p[i + 1] = .5 + (sin(t * .5 + i * 1.7) + 1) * .7; p[i + 2] += cos(t * .6 + i) * dt * .4 } else { p[i + 1] -= dt * (c.snow ? .8 : .45); p[i] += sin(t + i) * dt * .3; if (p[i + 1] < 0) p[i + 1] = 8 } } this.fall.geometry.attributes.position.needsUpdate = true }
    (this.T || []).forEach((q, i) => { const p = q.p, u = q.o.userData, b = t * 1.4 + i; if (p) { q.x = p.x; q.z = p.z; q.o.position.x = p.x; q.o.position.z = p.z; q.o.rotation.y = p.dir; u.mix = (u.mix || 0) + (p.v - (u.mix || 0)) * Math.min(1, dt * 7); u.ph = (u.ph || 0) + dt * 7.5 * u.mix } const m = u.mix || 0; q.o.rotation.z = sin(b) * .025 * (1 - m) + sin(u.ph || 0) * .05 * m; q.o.position.y = height(q.x, q.z) - .02 + Math.abs(sin(b)) * .02 * (1 - m) + Math.abs(cos(u.ph || 0)) * .035 * m });
    const asp = W / H, D = this.D = F * Math.max(16.6, Math.min(44, 27 / asp)), v = new T.Vector3(), c = this.cam, N = this.now, e = this.a.calm.matches ? 1 : Math.min(1, dt * 9); [this.yaw, this.z, this.px, this.pz].forEach((g, i) => N[i] += (g - N[i]) * e);
    const [yw, zz, px, pz] = N, d = D / zz, up = .34 + F * .11, ly = 1.2 * G / zz + .5 * (1 - 1 / zz); c.aspect = asp; c.position.set(px + sin(yw) * d, d * up + .4, pz + cos(yw) * d); c.lookAt(px, ly, pz); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const scr = (x, y, z) => { v.set(x, y, z).project(c); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H] };
    let i = 0; for (const [id, p] of this.P) {
      if (!p.pet) continue; i++; const g = p.pet.g, y = height(p.x, p.z), s = this.ps; g.position.set(p.x, y, p.z); g.rotation.y = p.dir; g.scale.setScalar(s); p.pet.lod(q); p.pet.shadow.visible = q === 0;
      // Sui dispositivi lenti chi sta fermo respira un fotogramma sì e uno no: non si nota e il lavoro si dimezza.
      if (q > 1 || p.trip || (i + fr) % 2) p.pet.update(t, q > 1 || p.trip ? dt : dt * 2, p.v);
      // I pulsanti invisibili sopra gli animali seguono con calma; solo quello con il nome aperto va a ogni fotogramma.
      const b = this.btn.get(id); if (b && (b.firstElementChild || (i + fr) % 8 === 0 || !b.style.height)) { const [x0, y0] = scr(p.x, y + p.pet.M.tall * s, p.z), [x1, y1] = scr(p.x, y, p.z), h = Math.round(Math.max(24, y1 - y0)); b.style.transform = `translate(${((x0 + x1) / 2 - h * .45).toFixed(1)}px,${(y1 - h).toFixed(1)}px)`; if (Math.abs(h - (b._h || 0)) > 2 || !b.style.height) { b._h = h; b.style.width = h * .9 + 'px'; b.style.height = h + 'px' } b.style.zIndex = Math.round(y1) }
    }
    this.lab.forEach((b, i) => { const q = this.T[i]; if (q) { const [x, y] = scr(q.x, height(q.x, q.z), q.z); b.style.transform = `translate(-50%,0) translate(${x.toFixed(1)}px,${(y + 2).toFixed(1)}px)` } });
    // Ombre: a ogni fotogramma, uno sì e uno no, oppure (livello 0) solo quelle fisse, disegnate una volta.
    if (q === 0 && !this.baked) { const hid = [...this.P.values()].map(p => p.pet && p.pet.g).concat(this.T.map(x => x.p && x.o)).filter(Boolean); hid.forEach(o => o.visible = false); this.a.shadows(false, true); this.a.blit(this.cv, this.s, c); hid.forEach(o => o.visible = true); this.baked = true }
    this.a.shadows(q > 1, q === 1 && fr % 2 === 0); this.a.blit(this.cv, this.s, c);
  }
}
