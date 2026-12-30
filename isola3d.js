// L’isola in 3D: terreno, mare, cielo, decorazioni e animali che passeggiano.
import * as T from './vendor/three-0.188.min.js';
import { Kit, sph, cyl, makeDeco, hasDeco, makeHuman, tick } from './cosmetici3d.js';
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos;
const TEMA = {
  day: { sky: ['#4aa9f0', '#cdeeff'], sea: ['#4fc4e8', '#1b78bd'], g1: '#8fd45f', g2: '#5fb548', sand: '#f6dfa4', sun: '#fff1d0', si: 2.5, amb: 1.25, orb: '#ffe27a', leaf: 0 },
  night: { sky: ['#0c1440', '#3b4f94'], sea: ['#2a5fa0', '#0d2350'], g1: '#3f7f63', g2: '#2c6450', sand: '#9c97a0', sun: '#aac4ff', si: 1.15, amb: .62, orb: '#f7f3d6', leaf: 0, night: 1 },
  snow: { sky: ['#8fb9d8', '#eef6fb'], sea: ['#8fd0e8', '#3f86b0'], g1: '#ffffff', g2: '#dfeaf4', sand: '#e9e3d6', sun: '#ffffff', si: 1.9, amb: 1.35, orb: '#fff8e0', leaf: 0, snow: 1 },
  sunset: { sky: ['#5a4a9c', '#ffb27a'], sea: ['#f09a7a', '#6a4f9a'], g1: '#a9b84e', g2: '#7f9a3f', sand: '#f3c890', sun: '#ffb070', si: 2.5, amb: .95, orb: '#ff9a4a', leaf: 0, low: 1 },
  spring: { sky: ['#6cbcf5', '#ffeaf4'], sea: ['#6fd6e6', '#2f8fc8'], g1: '#a8e06a', g2: '#78c655', sand: '#f8e6b4', sun: '#fff3dc', si: 2.4, amb: 1.3, orb: '#ffe27a', leaf: 1 },
};
const coast = a => 7.5 + .32 * sin(3 * a + 1) + .22 * sin(5 * a + 2) + .12 * sin(9 * a);
const POND = [-3.1, -1.5, 1.25], HILLS = [[-3.4, -5.0, 1.5, 1.7], [3.6, -5.2, 1.25, 1.8], [.3, -5.9, .85, 1.5]];
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, noise = (x, z) => sin(x * 1.1 + 1) * cos(z * 1.3) + .5 * sin(x * 2.3 + z * 1.7);
export function height(x, z) {
  const r = Math.hypot(x, z), t = r / coast(Math.atan2(z, x)); let y = noise(x, z) * .045 * (1 - sm(.7, .95, t)); for (const [a, b, h, w] of HILLS) y += h * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (w * w * .6)) * (1 - sm(.86, 1, t));
  y -= sm(.84, 1.02, t) * .5 + sm(1, 1.35, t) * 2; const d = Math.hypot(x - POND[0], z - POND[1]) / POND[2]; return y - (1 - sm(.62, 1.08, d)) * .42;
}
const col = h => new T.Color(h);
function rnd(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647 }

export class Island {
  constructor(api) { this.a = api; this.s = new T.Scene(); this.cam = new T.PerspectiveCamera(36, 1.6, .5, 140); this.L = api.lights(this.s); this.L.d.castShadow = true; const h = this.L.d.shadow; h.mapSize.set(2048, 2048); Object.assign(h.camera, { left: -9.5, right: 9.5, top: 9.5, bottom: -9.5, near: 1, far: 40 }); h.bias = -.0004; h.normalBias = .03; h.radius = 4; this.w = new T.Group(); this.dg = new T.Group(); this.s.add(this.w, this.dg); this.P = new Map(); this.cv = document.createElement('canvas'); this.cv.className = 'isl'; this.cv.setAttribute('aria-hidden', 'true'); this.yaw = 0; this.q = 2; this.avg = .016; this.qt = 0; this.live = []; this.block = []; this.drag() }
  drag() { let x = null; const c = this.cv; c.style.touchAction = 'pan-y'; c.onpointerdown = e => { x = e.clientX; c.setPointerCapture(e.pointerId) }; c.onpointermove = e => { if (x !== null) { this.yaw = Math.max(-1.1, Math.min(1.1, this.yaw - (e.clientX - x) * .004)); x = e.clientX; if (this.a.calm.matches) this.still = 0 } }; c.onpointerup = c.onpointercancel = () => x = null }
  off() { this.on = false }
  mount(el, d) {
    this.on = true; this.still = 0; el.prepend(this.cv); this.el = el; this.btn = new Map([...el.querySelectorAll('.pt3')].map(b => [b.dataset.id, b])); this.lab = [...el.querySelectorAll('.tc3')];
    if (this.th !== d.th) { this.th = d.th; this.world(d.th) }
    const sig = JSON.stringify([d.deco, d.teachers, d.th]); if (sig !== this.dsig) { this.dsig = sig; this.deco(d) }
    this.ps = d.kids.length <= 12 ? .92 : d.kids.length <= 24 ? .78 : d.kids.length <= 40 ? .64 : .54; const ids = new Set(d.kids.map(k => k.id));
    for (const [id, p] of this.P) if (!ids.has(id)) { p.pet && p.pet.dispose(); this.P.delete(id) }
    d.kids.forEach((k, i) => {
      let p = this.P.get(k.id); if (!p) { const r = Math.sqrt((i + .5) / d.kids.length) * 4.4, a = i * 2.39996; p = { x: r * cos(a), z: .9 + r * sin(a) * .85, dir: Math.random() * TAU, w: Math.random() * 5, tx: null, v: 0 }; this.free(p); this.P.set(k.id, p) }
      p.k = k; if (!p.pet || p.sp !== k.sp) { p.sp = k.sp; this.a.makePet(k.sp, i * 1.7 + .3).then(q => { if (this.P.get(k.id) !== p || p.sp !== k.sp) return q.dispose(); if (p.pet) p.pet.dispose(); p.pet = q; this.a.dressPet(q, p.k); this.s.add(q.g); this.still = 0 }).catch(() => { p.sp = -1 }) } else this.a.dressPet(p.pet, k);
    });
  }
  play(id, e) { const p = this.P.get(id); if (p && p.pet) { p.tx = null; p.w = 4; p.face = 1; p.pet.mode = 'idle'; p.pet.play(e) } }
  clear(g) { g.traverse(o => { if (o.geometry) o.geometry.dispose() }); g.clear() }
  world(th) {
    const c = this.c = TEMA[th] || TEMA.day, W = this.w, R = rnd(77), mat = this.a.basic(); this.clear(W); this.flo = [];
    this.L.d.color.set(c.sun); this.L.d.intensity = c.si; this.L.d.position.set(c.low ? 9 : 6, c.low ? 6 : 12, 7); this.L.h.intensity = c.amb; this.L.h.color.set(c.night ? '#8fa6e8' : '#ffffff'); this.L.h.groundColor.set(c.g2); this.L.b.intensity = c.night ? .7 : .5; this.s.environmentIntensity = c.night ? .3 : .8;
    // terreno
    const nr = 64, na = 120, g = new T.BufferGeometry(), P = [], C = [], I = [], a1 = col(c.g1), a2 = col(c.g2), sd = col(c.sand), wet = col(c.sand).multiplyScalar(.72), rock = col('#8d8f94'), t = new T.Color();
    for (let i = 0; i <= nr; i++)for (let j = 0; j <= na; j++) { const a = j / na * TAU, r = i / nr * coast(a) * 1.4, x = cos(a) * r, z = sin(a) * r, y = height(x, z), k = r / coast(a), pd = Math.hypot(x - POND[0], z - POND[1]) / POND[2]; P.push(x, y, z); t.copy(a1).lerp(a2, sm(-.5, .8, noise(x * 1.4 + 3, z * 1.4) + (R() - .5) * .35)); t.lerp(sd, sm(.81, .86, k + sin(a * 17) * .008)); t.lerp(sd, 1 - sm(1.02, 1.12, pd)); t.lerp(wet, sm(.965, 1.0, k)); C.push(t.r, t.g, t.b) }
    for (let i = 0; i < nr; i++)for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; I.push(a, a + 1, b, b, a + 1, b + 1) } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const land = new T.Mesh(g, mat); land.receiveShadow = true; W.add(land);
    // mare con schiuma sulla riva
    const sea = new T.Mesh(new T.CircleGeometry(75, 96), new T.ShaderMaterial({ uniforms: this.su = { t: { value: 0 }, a: { value: col(c.sea[0]) }, b: { value: col(c.sea[1]) }, h: { value: col(c.sky[1]) }, n: { value: c.night ? .35 : 1 } }, vertexShader: 'varying vec2 p;void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 p;uniform float t,n;uniform vec3 a,b,h;
void main(){float g=atan(p.y,p.x),r=length(p),c=7.5+.32*sin(3.*g+1.)+.22*sin(5.*g+2.)+.12*sin(9.*g),d=r-c*.985;
float w=sin(p.x*1.7+t*.9+sin(p.y*1.3+t*.5)*1.4)*sin(p.y*2.1-t*.7+sin(p.x*.9)*1.2);
vec3 k=mix(a,b,smoothstep(.0,7.,d));k+=smoothstep(.72,.98,w)*.16*n*(1.-smoothstep(8.,26.,r));
float f=0.;for(int i=0;i<3;i++){float o=fract(t*.12+float(i)/3.);float q=abs(d-(1.-o)*1.9+sin(g*23.+float(i)*2.)*.05);f+=smoothstep(.1,.0,q)*sin(o*3.14)*.75;}
k=mix(k,vec3(1.),clamp(f+smoothstep(.12,.0,d),0.,1.)*mix(.35,.9,n));k=mix(k,h,smoothstep(14.,60.,r));gl_FragColor=vec4(k,1.);
#include <colorspace_fragment>
}` })); sea.rotation.x = -PI / 2; sea.position.y = -.33; W.add(sea);
    const pond = new T.Mesh(new T.CircleGeometry(POND[2] * 1.02, 40), new T.MeshStandardMaterial({ color: c.snow ? '#d8f1fb' : c.sea[0], roughness: .08, metalness: .1, transparent: true, opacity: .86 })); pond.rotation.x = -PI / 2; pond.position.set(POND[0], -.13, POND[1]); pond.receiveShadow = true; W.add(pond);
    // cielo
    const sky = new T.Mesh(new T.SphereGeometry(100, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: col(c.sky[0]) }, b: { value: col(c.sky[1]) } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.34,p.y)),1.);\n#include <colorspace_fragment>\n}' })); sky.renderOrder = -2; W.add(sky);
    const orb = new T.Mesh(sph(3.4, 32, 20), new T.MeshBasicMaterial({ color: c.orb })); orb.position.set(c.low ? -9 : 19, c.low ? 1 : 6, -62); W.add(orb);
    if (c.night) { const n = 260, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = -PI * R(), e = R() * .42 + .02; p.set([cos(a) * cos(e) * 92, sin(e) * 92, sin(a) * cos(e) * 92], i * 3) } const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(p, 3)); W.add(new T.Points(q, new T.PointsMaterial({ color: '#fff8dc', size: 2.4, sizeAttenuation: false }))) }
    this.cl = []; if (!c.night) for (let i = 0; i < 6; i++) { const k = new Kit(), w = c.low ? '#ffd9c4' : '#ffffff'; for (let j = 0; j < 5; j++) k.add(sph(1, 14, 10), w, { p: [(j - 2) * .95, sin(j * 2.1) * .2, R() * .5], s: [1.1, .72 + .3 * sin(j * .8), .8], g: 0 }); const o = k.done(new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .92 })); o.children[0].castShadow = false; o.position.set(-34 + i * 13, 7 + R() * 5.5, -44 - R() * 8); o.scale.setScalar(1.3 + R() * .7); W.add(o); this.cl.push(o) }
    // piante, sassi, erba, fiori
    const k = new Kit(), tint = s => c.snow ? '#eef5fb' : c.leaf ? ['#ffb3d0', '#ff94bd', '#ffd0e2'][s % 3] : ['#4bb166', '#5fc378', '#3e9e58'][s % 3];
    [[-5.4, -3.2, 1.15], [-4.7, -4.6, 1.4], [-2.1, -5.7, 1.2], [1.9, -5.9, 1.1], [4.9, -4.4, 1.45], [5.8, -2.8, 1.1], [-6.4, .5, .9], [3.1, -5.0, 1.0], [6.35, .9, .85]].forEach(([x, z, s], i) => { const y = height(x, z); k.add(cyl(.09 * s, .15 * s, .8 * s, 10), '#8a5a3a', { p: [x, y + .38 * s, z], g: 0 }); if (i % 3 === 1 && !c.leaf) for (let j = 0; j < 3; j++) k.add(new T.ConeGeometry((.62 - j * .15) * s, .72 * s, 18), c.snow ? '#e6f0f8' : ['#2f8f5b', '#37a068', '#43b078'][j], { p: [x, y + (.95 + j * .4) * s, z], g: 0 }); else [[0, 1.15, 0, .56], [.34, .95, .1, .38], [-.33, 1, .05, .37], [.04, 1.52, 0, .36]].forEach(([a, b, d, r], j) => k.add(new T.IcosahedronGeometry(r * s, 3), tint(i + j), { p: [x + a * s, y + b * s, z + d * s], g: 0 })) });
    for (let i = 0; i < 16; i++) { const a = R() * TAU, r = coast(a) * (.86 + R() * .1), x = cos(a) * r, z = sin(a) * r; k.add(new T.IcosahedronGeometry(.1 + R() * .17, 1), c.snow ? '#dfe6ec' : ['#a9adb3', '#94999f', '#bdb7ab'][i % 3], { p: [x, height(x, z) + .03, z], s: [1.2, .75, 1], r: [0, R() * 3, 0], g: .1 }) }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2, x = POND[0] + cos(a) * POND[2] * 1.1, z = POND[1] + sin(a) * POND[2] * 1.1; k.add(new T.IcosahedronGeometry(.13 + R() * .07, 1), '#a9adb3', { p: [x, height(x, z) + .05, z], s: [1.3, .7, 1], g: .1 }) }
    if (!c.snow) for (const [a, b] of [[-.4, .3], [.35, -.35], [.1, .55]]) k.add(cyl(.2, .2, .02, 20), '#3f9e4d', { p: [POND[0] + a, -.115, POND[1] + b] }).add(sph(.07, 10, 8), '#ff9ec4', { p: [POND[0] + a, -.07, POND[1] + b], s: [1, .8, 1] });
    if (!c.snow) { const F = ['#ff6f8f', '#ffd23f', '#ffffff', '#c79bff', '#ff9d5c'], n = c.leaf ? 130 : 60; for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 6, x = cos(a) * r, z = sin(a) * r; if (Math.hypot(x - POND[0], z - POND[1]) < POND[2] * 1.2) continue; const y = height(x, z); k.add(cyl(.008, .008, .13, 4), '#3f9a4d', { p: [x, y + .06, z] }).add(sph(.045, 7, 5), F[i % 5], { p: [x, y + .14, z], s: [1, .6, 1] }).add(sph(.02, 5, 4), F[i % 5] === '#ffd23f' ? '#ff8a3d' : '#ffd23f', { p: [x, y + .165, z] }) } }
    W.add(k.done(mat)); { const n = 420, b = new T.ConeGeometry(.03, .17, 4); b.translate(0, .08, 0); const m = new T.InstancedMesh(b, new T.MeshStandardMaterial({ roughness: 1 }), n), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 6.05, x = cos(a) * r, z = sin(a) * r, h = Math.hypot(x - POND[0], z - POND[1]) < POND[2] * 1.15 ? 0 : .6 + R() * .8; M.compose(new T.Vector3(x, height(x, z), z), q.setFromEuler(e.set((R() - .5) * .6, R() * 3, (R() - .5) * .6)), new T.Vector3(h, h, h)); m.setMatrixAt(i, M); m.setColorAt(i, col(R() > .5 ? c.g1 : c.g2).multiplyScalar(.9 + R() * .2)) } m.receiveShadow = true; W.add(m) }
    if (c.snow || c.leaf || c.night) { const n = c.snow ? 260 : c.leaf ? 70 : 34, p = this.fp = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(R() - .5) * 18, R() * 8, (R() - .5) * 15], i * 3); const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(p, 3)); this.fall = new T.Points(q, new T.PointsMaterial({ color: c.snow ? '#ffffff' : c.leaf ? '#ffb3d0' : '#ffec8a', size: c.night ? .13 : c.leaf ? .13 : .1, transparent: true, opacity: .95 })); this.fall.frustumCulled = false; W.add(this.fall) } else this.fall = null;
  }
  deco(d) {
    this.clear(this.dg); this.live = []; this.block = [[POND[0], POND[1], POND[2] + .35]]; const mat = this.a.basic(), put = (o, x, z, s, ry = 0) => { o.position.set(x, height(x, z) - .02, z); o.scale.setScalar(s); o.rotation.y = ry; this.dg.add(o) };
    const slot = i => { const a = [-1.57, -2.25, -.9, -2.8, -.35, 3.0, .12, -1.95, -1.2, 2.6, .55, -2.55, -.62, -3.0][i % 14], r = (i % 14 === 0 || i % 14 > 6 ? 4.35 : 5.45) - Math.floor(i / 14) * 1.3; return [cos(a) * r + (i % 14 === 7 ? 1.0 : 0), sin(a) * r * .92 + (i % 14 === 5 || i % 14 === 6 ? .3 : 0)] };
    d.deco.slice(0, 28).forEach((e, i) => { const [x, z] = slot(i); this.block.push([x, z, .85]); if (hasDeco(e)) { const o = makeDeco(e, mat); this.live.push(o); put(o, x, z, 1.18, -x * .1) } else { const k = new Kit().add(cyl(.05, .06, .7, 10), '#8a5a3a', { p: [0, .35, 0] }).add(cyl(.42, .42, .07, 28), '#fff3d9', { p: [0, .95, 0], r: [PI / 2, 0, 0] }).add(new T.TorusGeometry(.42, .045, 10, 32), '#c98a4a', { p: [0, .95, 0] }).done(mat), c = document.createElement('canvas'); c.width = c.height = 128; const x2 = c.getContext('2d'); x2.font = '92px sans-serif'; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText(e, 64, 70); const m = new T.Mesh(new T.PlaneGeometry(.6, .6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true })); m.position.set(0, .95, .05); k.add(m); put(k, x, z, 1.1) } });
    this.T = d.teachers.map((t, i) => { const o = makeHuman(t.ic, mat), n = d.teachers.length, x = (i - (n - 1) / 2) * Math.min(2.6, 9 / n), z = 5.75 - Math.abs(x) * .22; put(o, x, z, .92); this.live.push(o); this.block.push([x, z, .6]); return { o, x, z } });
  }
  // Allontana un punto da laghetto, decorazioni e colline e lo tiene sull’isola.
  free(p) { for (const [x, z, r] of this.block) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz) || .01; if (d < r) { p.x = x + dx / d * r; p.z = z + dz / d * r } } const r = Math.hypot(p.x, p.z); if (r > 5.6) { p.x *= 5.6 / r; p.z *= 5.6 / r } if (p.z < -3.2) p.z = -3.2 }
  move(dt) {
    const L = [...this.P.values()], night = this.c.night, face = Math.atan2(sin(this.yaw), cos(this.yaw));
    for (const p of L) {
      if (!p.pet) continue; let sp = 0; if (p.tx === null) { p.w -= dt; if (p.face) p.want = face; if (p.w <= 0) { p.face = 0; if (night && Math.random() < .55) { p.w = 14 + Math.random() * 20; p.pet.mode = 'sleep' } else if (Math.random() < .1) { p.w = 3; p.pet.play('happy') } else { p.pet.mode = 'idle'; const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 5.2, q = { x: cos(a) * r, z: sin(a) * r }; this.free(q); p.tx = q.x; p.tz = q.z; p.tm = 12 } } }
      else { p.pet.mode = 'idle'; const dx = p.tx - p.x, dz = p.tz - p.z, d = Math.hypot(dx, dz); p.tm -= dt; if (d < .12 || p.tm < 0) { p.tx = null; p.w = 2 + Math.random() * 6 } else { p.want = Math.atan2(dx, dz); sp = 1 } }
      if (p.want !== undefined) { let e = (p.want - p.dir + PI * 5) % TAU - PI; p.dir += e * Math.min(1, dt * 5); if (sp) sp *= Math.max(.15, 1 - Math.abs(e) * .5) } if (sp) { p.x += sin(p.dir) * sp * .85 * dt; p.z += cos(p.dir) * sp * .85 * dt } p.v = sp;
    }
    const m = 1.25 * this.ps; for (let i = 0; i < L.length; i++)for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz); if (d < m && d > 0) { const f = (m - d) * Math.min(.5, dt * 2.5) / d; a.x += dx * f; a.z += dz * f; b.x -= dx * f; b.z -= dz * f } } L.forEach(p => this.free(p));
  }
  draw(t, dt) {
    const W = this.el.clientWidth, H = this.el.clientHeight; if (!W || !H) return; if (this.a.calm.matches) { if (this.still > 3 && this.still2 === [...this.P.values()].filter(p => p.pet).length) return; this.still++; this.still2 = [...this.P.values()].filter(p => p.pet).length; dt = 0; t = 1 }
    // Qualità adattiva: ombre e nitidezza calano da sole sui computer lenti.
    this.avg = this.avg * .96 + dt * .04; this.qt += dt; if (this.qt > 3 && this.avg > .036 && this.q > 0) { this.q--; this.qt = 0; this.avg = .02 } const k = Math.min(this.a.dpr(), [.75, 1, 1.75][this.q]), w = Math.round(W * k), h = Math.round(H * k); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h } if (this.L.d.castShadow !== this.q > 0) this.L.d.castShadow = this.q > 0;
    this.move(dt); this.su.t.value = t; for (const o of this.live) tick(o, t); this.cl.forEach((o, i) => { o.position.x += dt * (.25 + i * .04); if (o.position.x > 44) o.position.x = -44 });
    if (this.fall) { const p = this.fp, c = this.c; for (let i = 0; i < p.length; i += 3) { if (c.night) { p[i] += sin(t * .7 + i) * dt * .4; p[i + 1] = .5 + (sin(t * .5 + i * 1.7) + 1) * .7; p[i + 2] += cos(t * .6 + i) * dt * .4 } else { p[i + 1] -= dt * (c.snow ? .8 : .45); p[i] += sin(t + i) * dt * .3; if (p[i + 1] < 0) p[i + 1] = 8 } } this.fall.geometry.attributes.position.needsUpdate = true }
    (this.T || []).forEach((q, i) => { q.o.rotation.z = sin(t * 1.4 + i) * .025; q.o.position.y = height(q.x, q.z) - .02 + Math.abs(sin(t * 1.4 + i)) * .02 });
    const asp = W / H, D = Math.max(18.5, 30 / asp), v = new T.Vector3(), c = this.cam; c.aspect = asp; c.position.set(sin(this.yaw) * D, D * .42, cos(this.yaw) * D); c.lookAt(0, 1.75, 0); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const scr = (x, y, z) => { v.set(x, y, z).project(c); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H] };
    for (const [id, p] of this.P) { if (!p.pet) continue; const g = p.pet.g, y = height(p.x, p.z), s = this.ps; g.position.set(p.x, y, p.z); g.rotation.y = p.dir; g.scale.setScalar(s); p.pet.update(t, dt, p.v); p.pet.shadow.visible = this.q === 0; const b = this.btn.get(id); if (b) { const [x0, y0] = scr(p.x, y + p.pet.M.tall * s, p.z), [x1, y1] = scr(p.x, y, p.z), h = Math.max(24, y1 - y0); b.style.transform = `translate(${((x0 + x1) / 2 - h * .45).toFixed(1)}px,${(y1 - h).toFixed(1)}px)`; b.style.width = h * .9 + 'px'; b.style.height = h + 'px'; b.style.zIndex = Math.round(y1) } }
    this.lab.forEach((b, i) => { const q = this.T[i]; if (q) { const [x, y] = scr(q.x, height(q.x, q.z), q.z); b.style.transform = `translate(-50%,0) translate(${x.toFixed(1)}px,${(y + 2).toFixed(1)}px)` } });
    this.a.blit(this.cv, this.s, c);
  }
}
