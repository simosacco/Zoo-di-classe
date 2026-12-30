// Motore 3D: animali animati, cosmetici, aure e miniature nelle pagine.
// Un solo contesto WebGL disegna tutto e copia il risultato nelle singole tele: così una classe intera resta leggera.
// Se il 3D non è disponibile le pagine restano con i simboli.
import * as T from './vendor/three-0.188.min.js';
import { makeAcc, has, tick, makeHuman, lookOf } from './cosmetici3d.js';
import { Island } from './isola3d.js';
import './accessori2.js';
import { size, place, isWing } from './adatta.js';
import { varOf, tint, VERT, FRAG, FCOL, uni, paint, metaOf, parts } from './varianti.js';
const PI = Math.PI, CALM = matchMedia('(prefers-reduced-motion:reduce)'), dpr = () => Math.min(devicePixelRatio || 1, 2);
let R = null, META = null, ENV = null;

/* ---------- materiali ---------- */
// aG = lucido, aM = metallo (per vertice). uAura/uAmt = bordo luminoso dell’aura sul modello.
function surface() {
  const m = new T.MeshStandardMaterial({ vertexColors: true, envMapIntensity: .55, stencilWrite: true, stencilRef: 255, stencilZPass: T.ReplaceStencilOp }), u = m.userData.u = { uAura: { value: new T.Color() }, uAmt: { value: 0 }, ...uni() };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aG;attribute float aM;varying float vG;varying float vM;' + VERT[0]).replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=aG;vM=aM;' + VERT[1]);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG;varying float vM;uniform vec3 uAura;uniform float uAmt;uniform int uP;' + FRAG).replace('#include <color_fragment>', '#include <color_fragment>\n' + FCOL)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.86,.14,mix(vG,uGl,bodyM));').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mix(vM,uMe,bodyM);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),2.);totalEmissiveRadiance+=uAura*fr*uAmt+uK[3]*(patA*uE*bodyM);');
  };
  m.customProgramCacheKey = () => 'zoo'; return m;
}
// Alone che segue la pelle dell’animale: strati sempre più larghi dello stesso modello, mossi dallo stesso scheletro.
// Lo stencil li fa vedere solo fuori dalla sagoma e una volta per punto, così il contorno resta pulito.
const shell = (inf, i) => new T.ShaderMaterial({
  transparent: true, depthWrite: false, stencilWrite: true, stencilRef: 2 + i, stencilFunc: T.GreaterStencilFunc, stencilZPass: T.ReplaceStencilOp, uniforms: { uC: { value: new T.Color() }, uA: { value: 0 }, uInf: { value: inf }, uT: { value: 0 } },
  vertexShader: `#include <common>
#include <skinning_pars_vertex>
uniform float uInf,uT;
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec3 n=normalize(objectNormal);float w=.85+.3*sin(transformed.y*9.-uT*3.4+transformed.x*4.)+.18*sin(transformed.z*7.+uT*2.3);
transformed+=n*uInf*w;transformed.y+=uInf*.55*w*max(n.y,0.);
gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);}`,
  fragmentShader: `uniform vec3 uC;uniform float uA;void main(){gl_FragColor=vec4(uC,uA);
#include <colorspace_fragment>
}` });
function dot(draw) { const c = document.createElement('canvas'); c.width = c.height = 64; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t }
let TXG, TXS, TXR;
const glowTex = () => TXG ||= dot(x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#ffffffb0'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64) });
const starTex = () => TXS ||= dot(x => { x.fillStyle = '#fff'; x.translate(32, 32); x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? 7 : 31; x.lineTo(Math.cos(a) * r, Math.sin(a) * r) } x.fill() });
const ringTex = () => TXR ||= dot(x => { const g = x.createRadialGradient(32, 32, 10, 32, 32, 32); g.addColorStop(0, '#ffffff30'); g.addColorStop(.62, '#ffffff70'); g.addColorStop(.74, '#ffffff'); g.addColorStop(.84, '#ffffff60'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64) });
const shadowMat = () => shadowMat.m ||= new T.MeshBasicMaterial({ map: glowTex(), color: '#0b2418', transparent: true, opacity: .34, depthWrite: false });
export const basic = () => basic.m ||= surface();

/* ---------- modelli ---------- */
const GEO = {};
const base = new URL('modelli/', import.meta.url);
export const loadGeo = n => GEO[n] ||= (async () => {
  const r = await fetch(new URL(n + '.bin.gz', base)); if (!r.ok) throw Error('modello ' + n);
  let b = await r.arrayBuffer(); if (new Uint8Array(b, 0, 2)[0] === 31) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const [nv, ni, nb] = new Uint32Array(b, 0, 3), g = new T.BufferGeometry(); let o = 12; const take = (A, k) => { const a = new A(b, o, k); o += a.byteLength + 3 & ~3; return a };
  const p = take(Int16Array, nv * 3), n3 = take(Int8Array, nv * 3), c = take(Uint8Array, nv * 4), si = take(Uint8Array, nv * 4), sw = take(Uint8Array, nv * 4), ix = take(Uint16Array, ni);
  const P = Float32Array.from(p, v => v / 8192), C = new Float32Array(nv * 3), G = new Float32Array(nv), L = Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 });
  for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++)C[i * 3 + k] = L[c[i * 4 + k]]; G[i] = c[i * 4 + 3] / 255 }
  g.setAttribute('aP', new T.BufferAttribute(tint(c, nv, ix.subarray(0, nb), META[n.split('.')[0]].col), 4));
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(n3), 3, true)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('aG', new T.BufferAttribute(G, 1));
  g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(si), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(sw), 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(ix), 1));
  const sk = g.skin = new T.BufferGeometry(); for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) sk.setAttribute(k, g.attributes[k]); sk.setIndex(new T.BufferAttribute(new Uint16Array(ix.subarray(0, nb)), 1)); return g; // solo il corpo, senza occhi e bocca: serve all’aura
})().catch(e => { delete GEO[n]; throw e });

const sin = Math.sin, cos = Math.cos, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (a, b, k) => a + (b - a) * k;
export class Pet {
  constructor(n, geo, seed = 0, sp = 0) {
    const V = varOf(sp); this.n = n; this.sp = sp; this.M = metaOf(META[n], V, sp); const v = this.v = this.M.var || { e: 1, g: 1, c: 1, t: 1, f: 1, z: 1, up: 0 }; this.seed = seed; this.g = new T.Group(); this.in = new T.Group(); this.g.add(this.in);
    this.mat = surface(); if (V) paint(this.mat.userData.u, V); this.B = {}; this.worn = {}; this.acc = {}; this.mode = 'idle'; this.mix = 0; this.ph = seed; this.an = 0; this.ev = -9; this.slp = 0;
    const abs = { root: [0, 0, 0] }, root = new T.Bone(), L = []; this.abs = abs; this.B.root = root;
    for (const [b, , p] of this.M.bones) { abs[b] = p; this.B[b] = new T.Bone(); L.push(this.B[b]) }
    for (const [b, par, p] of this.M.bones) { const q = abs[par]; this.B[b].position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); this.B[b].userData.p = this.B[b].position.clone(); this.B[par].add(this.B[b]) }
    this.mesh = new T.SkinnedMesh(geo, this.mat); this.mesh.add(root); this.mesh.updateMatrixWorld(true); this.sk = new T.Skeleton(L); this.mesh.bind(this.sk); { const up = this.sk.update.bind(this.sk); this.sk.update = () => { if (this.dirty) { this.dirty = false; up() } } } // chi non si è mosso non ricalcola le ossa
     this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.in.add(this.mesh);
    const sh = new T.Mesh(new T.PlaneGeometry(1, 1), shadowMat()); sh.rotation.x = -PI / 2; sh.position.set(0, .008, (this.M.long[0] + this.M.long[1]) / 2); sh.scale.set(this.M.wide * 3, (this.M.long[1] - this.M.long[0]) * 1.4, 1); this.shadow = sh; this.g.add(sh);
    // Proporzioni della creatura. La testa si divide per i fianchi: così non si allarga con loro.
    this.in.scale.setScalar(v.z); this.B.head.scale.set(v.t / v.f, v.t, v.t / v.f); for (const b of ['earL', 'earR']) if (this.B[b]) this.B[b].scale.setScalar(v.e); for (const b of ['legFL', 'legFR', 'legBL', 'legBR']) if (this.B[b]) this.B[b].scale.y = v.g; if (this.B.tail) this.B.tail.scale.setScalar(v.c);
    this.parts = V ? parts(V, this.mat).map(([slot, mk]) => { const o = mk(); if (slot === 'neck') { const s = size(this.M, 'neck')[0]; o.traverse(x => { if (x.isMesh) x.geometry.scale(s.w, s.u, s.l) }) } const [b, p] = slot === 'hat' ? ['head', this.M.fit.stalk ? [0, this.M.at.hat.p[1], this.M.at.hat.p[2]] : this.M.at.hat.p] : place(this.n, this.M, slot, 'b1', o), q = this.abs[b]; if (slot === 'hat') o.scale.setScalar(this.M.at.hat.s); tick(o, 0); const y = new T.Box3().setFromObject(o, true).max.y + p[1]; this.B[b].add(o); o.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); return { slot, o, top: this.up(y, b) } }) : [];
    this.top = Math.max(this.M.tall, ...this.parts.map(x => x.top));
  }
  // Altezza vera di un punto misurato sul modello di partenza.
  up(y, b) { const v = this.v, h = this.abs.head[1]; return v.z * (v.up + (b === 'head' ? h + (y - h) * v.t : y)) }
  wear(worn = {}, off = {}) {
    const sig = JSON.stringify([worn, off]); if (sig === this.wsig) return; this.wsig = sig;
    for (const c of ['hat', 'eyes', 'neck', 'back', 'toy']) {
      const id = worn[c]; let o = this.acc[c];
      if (o && this.worn[c] !== id) { o.removeFromParent(); o.traverse(x => { x.geometry && x.geometry.dispose() }); o = this.acc[c] = null }
      if (id && !o && has(c, id)) {
        o = this.acc[c] = makeAcc(c, id, this.mat, ...size(this.M, c)); tick(o, 0); const [b, p] = place(this.n, this.M, c, id, o), q = b ? this.abs[b] : [0, 0, 0]; const B = new T.Box3().setFromObject(o, true);
        o.userData.ext = { top: b ? this.up(B.max.y + p[1], b) : B.max.y + p[1], side: (B.max.x + p[0]) * (b ? this.v.z * (b === 'head' ? this.v.t : this.v.f) : 1) * (c === 'toy' ? .93 : 1) + (c === 'toy' ? (B.max.z + p[2]) * .38 : 0) }; (b ? this.B[b] : this.g).add(o); o.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
        o.userData.p = o.position.clone();
      }
      this.worn[c] = id; if (o) { const f = off[c] || { x: 0, y: 0 }, p = o.userData.p; o.position.set(p.x + f.x * .025, p.y - f.y * .025, p.z) }
    }
    for (const x of this.parts) x.o.visible = !(worn[x.slot] && has(x.slot, worn[x.slot])); // le parti in più lasciano il posto agli accessori
    // Chi ha già le ali le nasconde quando ne indossa un altro paio.
    if (this.B.wingL && this.n !== 'pipistrello') { const k = isWing(worn.back) ? .001 : 1; this.B.wingL.scale.setScalar(k); this.B.wingR.scale.setScalar(k) }
    // La coda della fenice coprirebbe tutto ciò che porta sulla schiena: in quel caso si accorcia.
    if (this.n === 'fenice') this.B.tail.scale.setScalar((worn.back ? .5 : 1) * this.v.c);
  }
  aura(n, hex) {
    if (n === this.an && hex === this.ahex) return; this.an = n; this.ahex = hex;
    if (this.ag) { this.ag.forEach(o => { o.removeFromParent(); o.material.dispose() }); this.ag = null } this.mat.userData.u.uAmt.value = 0; if (!n) return;
    const c = this.ac = new T.Color(hex), k = n / 40, G = this.ag = [], add = (o, p = this.in) => { p.add(o); G.push(o); return o };
    const w = .07 + k * .13; this.sh = [.18, .36, .54, .77, 1].map((q, i) => { const m = new T.SkinnedMesh(this.mesh.geometry.skin, shell(w * q, i)); m.bind(this.sk, this.mesh.bindMatrix); m.frustumCulled = false; m.userData.a = [.62, .38, .28, .2, .13][i]; m.renderOrder = 1 + i; return add(m) }); this.layers();
    // Livelli più alti: anello a terra (6), scintille (12), battito (15), orbite di luce (25), colori che scorrono (30).
    this.ring = n >= 6 && add(new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: ringTex(), color: c, transparent: true, opacity: .75, depthWrite: false })), this.g);
    if (this.ring) { this.ring.rotation.x = -PI / 2; this.ring.position.set(0, .014, this.shadow.position.z); this.ring.scale.setScalar(Math.max(this.M.wide * 2, this.M.long[1] - this.M.long[0]) * 1.35) }
    const np = n >= 12 ? 10 + Math.round(k * 16) : n >= 3 ? 7 : 0; this.pt = null;
    if (np) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(np * 3), 3)); this.pt = add(new T.Points(g, new T.PointsMaterial({ map: n >= 12 ? starTex() : glowTex(), color: c.clone().lerp(new T.Color('#fff'), .1), size: n >= 12 ? .2 : .13, transparent: true, depthWrite: false })), this.g); this.pt.frustumCulled = false; this.pt.renderOrder = 9 }
    this.orb = n >= 25 ? [0, 1].map(i => { const m = add(new T.Mesh(new T.TorusGeometry(1, .011, 8, 60, PI * .8), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .9 })), this.g); m.scale.setScalar(this.M.wide * 1.3 + .08); m.renderOrder = 8; return m }) : null;
  }
  // Dettaglio sull’isola, da 0 (dispositivi lenti) a 3. L’alone usa sempre il modello leggero, il corpo solo sotto il 2.
  async lod(k) { if (k === this.k) return; this.k = k; const m = await loadGeo(this.n + '.mini'), g = k < 2 ? m : await loadGeo(this.n + '.lo'); if (this.k !== k) return; this.mesh.geometry = g; this.skin = m.skin; this.layers() }
  layers() { const on = [[3], [1, 3, 4], [1, 3, 4], [0, 1, 2, 3, 4]][this.k ?? 3]; if (this.sh && this.an) this.sh.forEach((m, i) => { if (this.skin) m.geometry = this.skin; m.visible = on.includes(i) }); if (this.an && this.pt) this.pt.visible = this.k !== 0 }
  play(e) { this.ev = this.t || 0; this.evn = e }
  // speed 0–1 = quanto cammina. Tutte le animazioni sono calcolate qui, così si fondono senza scatti.
  update(t, dt, speed = 0) {
    const B = this.B, M = this.M, s = this.seed, g = M.gait, set = (b, x = 0, y = 0, z = 0) => B[b] && B[b].rotation.set(x, y, z); this.t = t; this.dirty = true;
    const w = this.mix = ease(this.mix, speed, Math.min(1, dt * 7)), rate = { quad: 9.5, bip: 9, waddle: 9, hop: 7.5, slide: 6, float: 5, glide: 5 }[g]; this.ph += dt * rate * Math.max(.0, w); const p = this.ph;
    const sl = this.slp = ease(this.slp, this.mode === 'sleep' ? 1 : 0, Math.min(1, dt * 3)), br = sin(t * (2.1 - sl) + s), look = (sin(t * .43 + s * 3) + sin(t * .71 + s)) * .5;
    let y = 0, rx = 0, rz = 0, sy = 1 + br * .012, hx = br * .022, hy = look * .3 * (1 - w) * (1 - sl), hz = sin(t * .5 + s * 2) * .05 * (1 - sl), spin = 0;
    const L = (b, v) => { if (B[b]) B[b].rotation.x = v };
    const tail = sin(t * (3.4 + w * 5) + s) * (.28 + w * .15) * (1 - sl * .8); set('tail', br * .05, tail * .7, 0); set('tail2', 0, tail, 0);
    const fl = Math.max(0, sin(t * 1.1 + s * 5) - .93) * 9, ew = sin(t * 1.7 + s) * .04; set('earL', 0, 0, ew - fl * .35 * (1 - sl) - sl * .15); set('earR', 0, 0, -ew + fl * .2 + sl * .15);
    if (g === 'quad') { const a = sin(p) * .62 * w; L('legFL', a); L('legBR', a); L('legFR', -a); L('legBL', -a); y = Math.abs(cos(p)) * .035 * w; rz = sin(p) * .035 * w; hx += sin(p * 2) * .04 * w }
    else if (g === 'hop') { const q = (p % PI + PI) % PI / PI, h = sin(q * PI); y = h * .3 * w; rx = (-.28 + q * .5) * w; L('legFL', (.6 - q * 1.3) * w); L('legFR', (.6 - q * 1.3) * w); L('legBL', (.9 - 1.5 * q) * w); L('legBR', (.9 - 1.5 * q) * w); sy *= 1 + (h - .45) * .14 * w; if (B.earL && this.n === 'coniglio') { B.earL.rotation.x = B.earR.rotation.x = -h * .4 * w } }
    else if (g === 'slide') { for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 2 * PI, v = sin(t * 1.8 + i * 1.3 + s) * .07 + sin(p + i * PI / 2) * .24 * w; B['t' + i].rotation.set(-v * cos(a), 0, v * sin(a)) } y = Math.abs(sin(p)) * .05 * w; sy *= 1 + sin(p * 2) * .035 * w + br * .012; rx = .06 * w }
    else if (g === 'float') { y = .17 + sin(t * 1.9 + s) * .05 - sl * .1; rx = .14 * w; rz = sin(t * 1.3 + s) * .04; set('armL', 0, 0, sin(t * 2.2 + s) * .16); set('armR', 0, 0, -sin(t * 2.2 + s) * .16); L('legBL', .3 * w + br * .1); L('legBR', .3 * w - br * .1) }
    else if (g === 'glide') { const q = sin(p * 1.6); y = 0; sy *= 1 + q * .07 * w; rx = q * .03 * w; rz = sin(p * .8) * .02 * w }
    else { const a = sin(p) * (g === 'waddle' ? .5 : .75) * w; L('legBL', a); L('legBR', -a); rz = sin(p) * (g === 'waddle' ? .15 : .06) * w; y = Math.abs(cos(p)) * .04 * w; const r = br * .05 + .04; set('armL', -a * .9, 0, r + .1 * w); set('armR', a * .9, 0, -r - .1 * w); hz -= rz * .7 }
    if (B.wingL) { const f = sin(t * (2.4 + w * 9) + s) * (.16 + w * .3); set('wingL', 0, f - .1, f * .5); set('wingR', 0, -f + .1, -f * .5) }
    if (B.trunk) { set('trunk', sin(t * .9 + s) * .1, 0, sin(t * .7 + s) * .16); set('trunk2', sin(t * 1.1 + s) * .16, 0, sin(t * .8 + s) * .14) }
    // Gesti: salto di gioia e saluto.
    const e = t - this.ev; if (e >= 0 && e < 1.5) {
      const k = e / 1.5, j = this.evn === 'ciao' ? 0 : Math.abs(sin(k * PI * 3)) * (1 - k * .5); y += j * .34; sy *= 1 + (j - .3) * .12; if (this.evn !== 'ciao') spin = (1 - (1 - k) ** 3) * 2 * PI; const env = sin(k * PI);
      hz += sin(e * 11) * .14 * env; hx -= .12 * env; if (B.armL) { B.armL.rotation.z = 2.1 * env + sin(e * 14) * .25 * env; if (this.evn !== 'ciao') B.armR.rotation.z = -2.1 * env } else if (B.legFL && this.evn === 'ciao') B.legFL.rotation.x = -(1.2 + sin(e * 13) * .35) * env; if (B.trunk) { B.trunk.rotation.x -= .9 * env; B.trunk2.rotation.x -= .5 * env }
    }
    if (sl > .01) { hx += .2 * sl; if (g === 'quad' || g === 'hop') { y -= .24 * sl; for (const b of ['legFL', 'legFR']) if (B[b]) B[b].rotation.x -= 1.25 * sl; for (const b of ['legBL', 'legBR']) if (B[b]) B[b].rotation.x += 1.25 * sl } else if (!/slide|float|glide/.test(g)) { y -= .06 * sl; hz += .16 * sl } sy *= 1 + br * .018 * sl }
    B.root.position.y = 0; B.body.position.copy(B.body.userData.p); B.body.position.y += y + this.v.up; B.body.rotation.set(rx, 0, rz); B.body.scale.set(this.v.f / Math.sqrt(sy), sy, this.v.f / Math.sqrt(sy)); B.root.rotation.y = spin; B.head.rotation.set(hx, hy, hz);
    const bk = (t * .31 + s * .37) % 1, ey = Math.max(.08, 1 - sl * .95 - (bk > .965 ? sin((bk - .965) / .035 * PI) : 0)); B.eyeL.scale.y = B.eyeR.scale.y = ey;
    this.shadow.scale.x = M.wide * 3 * (1 - Math.max(0, y) * .5);
    for (const c in this.acc) if (this.acc[c]) tick(this.acc[c], t + s); for (const x of this.parts) if (x.o.visible) tick(x.o, t + s);
    if (this.ag) this.glow(t);
  }
  glow(t) {
    const n = this.an, k = n / 40, c = this.ac.clone(), pulse = n >= 15 ? .82 + .28 * sin(t * 3.6) : 1; if (n >= 30) c.offsetHSL(sin(t * 1.4) * .13, 0, 0);
    const u = this.mat.userData.u; u.uAura.value.copy(c); u.uAmt.value = (.28 + k * .75) * pulse; for (const m of this.sh) { const q = m.material.uniforms; q.uC.value.copy(c); q.uT.value = t + this.seed; q.uA.value = Math.min(1, m.userData.a * (.85 + k * .45) * pulse) }
    if (this.ring) { this.ring.material.color.copy(c); this.ring.material.opacity = .6 * pulse + .1; this.ring.rotation.z = t * .3 }
    if (this.pt) { const a = this.pt.geometry.attributes.position, N = a.count, r = this.M.wide + .16; for (let i = 0; i < N; i++) { const q = (t * .22 + i * .618) % 1, h = i * 2.4 + t * (n >= 12 ? .7 : .2); a.setXYZ(i, sin(h) * r * (1.05 - q * .25), q * (this.M.tall + .25), cos(h) * r * (1.05 - q * .25)) } a.needsUpdate = true; this.pt.material.opacity = .9 * (n >= 12 ? .75 + .25 * sin(t * 6) : .8) }
    if (this.orb) this.orb.forEach((o, i) => { o.material.color.copy(c); o.position.set(0, this.M.tall * .3, 0); o.rotation.set(PI / 2 + sin(t * .8) * .14, cos(t * .7) * .12, t * 1.1 + i * PI) });
  }
  dispose() { this.g.removeFromParent(); this.aura(0); this.wear({}); this.sk.dispose(); this.mat.dispose(); this.shadow.geometry.dispose(); for (const x of this.parts) x.o.traverse(q => q.geometry && q.geometry.dispose()) }
}
// kind: '' dettagliato (solo l’animale grande dell’armadio), '.lo' normale, '.mini' leggero.
export const makePet = async (sp, seed, kind = '.lo') => { if (!SPEC[sp]) sp = 0; const n = SPN[SPB[sp]]; return new Pet(n, await loadGeo(n + kind), seed, +sp) };
// Il personaggio del docente nelle anteprime: si comporta come un animale fermo.
class Hum { constructor(look) { this.g = new T.Group(); this.o = makeHuman(look, basic()); this.g.add(this.o); this.M = { tall: 1.5, wide: .42, long: [-.3, .4] }; this.worn = look.look && look.look.w || {}; this.an = 0; this.ev = -9 } play() { this.ev = this.t || 0 } update(t) { this.t = t; tick(this.o, t); const e = (t - this.ev) / .9; this.o.position.y = Math.abs(sin(t * 1.4)) * .02 + (e >= 0 && e < 1 ? sin(e * PI) * .25 : 0); this.o.rotation.z = sin(t * 1.4) * .025 } dispose() { this.g.removeFromParent(); this.o.traverse(x => x.geometry && x.geometry.dispose()) } }
export const dressPet = (p, d) => { p.wear(d.worn, d.off); p.aura(d.n || 0, d.n ? MET[d.n - 1][1] : '') };

/* ---------- disegno ---------- */
export function lights(s) { const h = new T.HemisphereLight('#ffffff', '#8fae93', 1.25), d = new T.DirectionalLight('#fff3df', 2.3), b = new T.DirectionalLight('#cfe4ff', .9); d.position.set(2.5, 4, 3.5); b.position.set(-3, 2.5, -3); s.add(h, d, b); s.environment = ENV; return { h, d, b } }
export function blit(cv, scene, cam) {
  const w = cv.width, h = cv.height, z = R.domElement; if (z.width < w || z.height < h) R.setSize(Math.max(z.width, w), Math.max(z.height, h), false);
  R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setScissorTest(true); R.clear(); R.render(scene, cam);
  const x = cv.x2d ||= cv.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(z, 0, z.height - h, w, h, 0, 0, w, h);
}
function init() {
  R = new T.WebGLRenderer({ alpha: true, antialias: true, stencil: true, powerPreference: 'high-performance' }); R.setPixelRatio(1); R.setSize(512, 512, false); R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.setClearColor(0, 0);
  R.domElement.addEventListener('webglcontextlost', () => { Z.ok = false; dispatchEvent(new Event('zoo3d')) });
  const s = new T.Scene(), sky = new T.Mesh(new T.SphereGeometry(10, 24, 16), new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })), P = sky.geometry.attributes.position, C = []; for (let i = 0; i < P.count; i++) { const k = P.getY(i) / 20 + .5; C.push(.45 + k * .6, .55 + k * .55, .5 + k * .7) } sky.geometry.setAttribute('color', new T.Float32BufferAttribute(C, 3)); s.add(sky);
  for (const [x, y, z, w] of [[3, 6, 4, 3], [-5, 4, 2, 2], [0, 3, -7, 3]]) { const m = new T.Mesh(new T.PlaneGeometry(w, w), new T.MeshBasicMaterial({ color: new T.Color(5, 5, 5), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m) }
  const pm = new T.PMREMGenerator(R); ENV = pm.fromScene(s, .03).texture; pm.dispose();
}

// Qualità dell’isola: si ricorda per la prossima visita; la prima volta parte prudente su telefoni e computer piccoli.
function level(v) { try { if (v !== undefined) localStorage.setItem('zooq', v); else { const s = localStorage.getItem('zooq'); if (s !== null && +s >= -1 && +s <= 3) return +s } } catch (e) { } return v ?? (navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4 || matchMedia('(pointer:coarse)').matches ? 1 : 2) }

/* ---------- miniature nelle pagine ---------- */
const TH3 = new Map(), ICO = new Map(); let sc, cam, cap = 60, ptr = 0, last = 0, isl = null, IO;
function frame(e, asp) {
  const p = e.pet, M = p.M, X = c => p.acc && p.acc[c] && p.acc[c].userData.ext, toy = X('toy'), hat = X('hat'), back = X('back'), H = Math.max((p.top || M.tall) + .1, hat ? hat.top + .04 : p.acc ? 0 : M.tall + .34) + (M.gait === 'float' ? .2 : 0), top = Math.max(H, toy ? toy.top + .06 : 0, back ? back.top + .04 : 0), yaw = (e.yaw ?? .42), lz = Math.max(M.wide, (M.long[1] - M.long[0]) * .36 + .12, back ? back.side * .95 : 0) + (p.worn.back ? .06 : 0) + (p.an ? .14 : 0) + (p.an >= 25 ? M.wide * .25 : 0);
  const R = toy ? Math.max(lz, toy.side + .02) : lz, hw = (R + lz) / 2, hh = top / 2 + .08, d = Math.max(hh, hw / asp) / Math.tan(cam.fov * PI / 360) + .5; p.g.rotation.y = yaw; const el = .14 + (e.pitch || 0), D = d / (e.zoom || 1), cx = (R - lz) / 2 - (e.mx || 0), cy = top * .5 - .03 + (e.my || 0);
  cam.aspect = asp; cam.position.set(cx, cy + D * sin(el), D * cos(el)); cam.lookAt(cx, cy, 0); cam.updateProjectionMatrix();
}
function draw(e, t) {
  // Ogni animale ha il suo orologio, che avanza solo quando viene disegnato: riprende da dov’era, senza salti.
  const dt = Math.min(.25, t - (e.t || t)); e.t = t; if (e.goal != null) { const q = e.goal - e.yaw; e.yaw += q * Math.min(1, dt * 7); if (Math.abs(q) < .01 || CALM.matches) { e.yaw = e.goal; e.goal = null } } e.ck = (e.ck ?? t) + dt; if (!e.pet) return; e.pet.update(e.ck, dt, e.walk ? 1 : 0); sc.add(e.pet.g); frame(e, e.cv.width / e.cv.height); blit(e.cv, sc, cam); sc.remove(e.pet.g); e.done = true;
}
async function sync(e, d) {
  const sig = JSON.stringify(d); if (sig === e.sig) return; e.sig = sig; e.d = d; if (e.spin) mostra(e, d.hum ? (d.hum.look || {}).w || {} : d.worn || {});
  if (d.hum) { if (e.pet) e.pet.dispose(); e.pet = new Hum(d.hum); if (e.el && e.cv.parentNode !== e.el) e.el.replaceChildren(e.cv); return draw(e, now()) }
  if (!e.pet || e.pet.sp !== d.sp) { const want = d.sp; let p; try { p = await makePet(want, e.seed, e.hi ? '' : '.lo') } catch (x) { e.sig = ''; return } if (e.d.sp !== want) return p.dispose(); if (e.pet) e.pet.dispose(); e.pet = p }
  dressPet(e.pet, e.d); if (e.el && e.cv.parentNode !== e.el) e.el.replaceChildren(e.cv); draw(e, now());
}
const now = () => performance.now() / 1000, hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 9973; return h / 100 };
function mount(root = document) {
  if (!Z.ok) return;
  for (const el of root.querySelectorAll('[data-p3]')) {
    const id = el.dataset.p3, d = Z.get(id); if (!d) continue; const key = (el.dataset.slot || '') + id; let e = TH3.get(key);
    if (!e) { e = { cv: document.createElement('canvas'), seed: hash(id), vis: true, hi: el.dataset.w > 150 }; e.cv.setAttribute('aria-hidden', 'true'); TH3.set(key, e); IO.observe(e.cv); e.cv.e3 = e; if (el.dataset.spin) spinnable(e) }
    const k = dpr(), w = Math.round(el.dataset.w * k), h = Math.round(el.dataset.h * k); if (e.cv.width !== w || e.cv.height !== h) { e.cv.width = w; e.cv.height = h; e.cv.style.cssText = `width:${el.dataset.w}px;height:${el.dataset.h}px`; e.done = false }
    e.el = el; if (e.pet && e.done) el.replaceChildren(e.cv); sync(e, d); if (e.pet && !e.done) { el.replaceChildren(e.cv); draw(e, now()) } if (el.dataset.pop && e.pet && e.popd !== el.dataset.pop) { e.popd = el.dataset.pop; e.pet.play('happy') }
  }
  for (const el of root.querySelectorAll('[data-i3]')) icon(el);
  const is = root.querySelector('[data-isola]'); if (is) { isl ||= new Island({ makePet, dressPet, blit, basic, lights, dpr, level, calm: CALM, meta: sp => SPEC[sp] ? metaOf(META[SPN[SPB[sp]]], varOf(sp), sp) : META.cane, shadows: (auto, once) => { R.shadowMap.autoUpdate = auto; R.shadowMap.needsUpdate = once } }); isl.mount(is, Z.isola()) } else if (isl) isl.off();
  if (TH3.size > 150) for (const [k, e] of TH3) if (!e.cv.isConnected) { IO.unobserve(e.cv); e.pet && e.pet.dispose(); TH3.delete(k) }
}
// Il personaggio grande si gira da ogni lato (trascinando), si avvicina (rotella dopo averlo toccato, due dita) e si sposta (due dita, tasto destro o Maiusc).
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), gira = (e, dx, dy) => { e.goal = null; e.yaw += dx; e.pitch = lim((e.pitch || 0) + dy, -.45, 1.25) }, zooma = (e, k) => { e.zoom = lim((e.zoom || 1) * k, .7, 4) }, sposta = (e, x, y) => { const h = 1.6 / (e.zoom || 1) / (e.cv.clientHeight || 300); e.mx = lim((e.mx || 0) + x * h, -1, 1); e.my = lim((e.my || 0) + y * h, -1, 1) }, centra = e => { e.goal = null; e.yaw = .42; e.pitch = e.mx = e.my = 0; e.zoom = 1 };
function spinnable(e) {
  const cv = e.cv, P = new Map(); let on = false; e.spin = true; centra(e); cv.style.touchAction = 'none'; cv.style.cursor = 'grab'; const still = () => { if (CALM.matches) draw(e, now()) }, end = v => { P.delete(v.pointerId); if (!P.size) cv.style.cursor = 'grab' };
  cv.onpointerdown = v => { on = true; P.set(v.pointerId, [v.clientX, v.clientY]); cv.style.cursor = 'grabbing'; try { cv.setPointerCapture(v.pointerId) } catch (x) { } };
  cv.onpointermove = v => {
    const p = P.get(v.pointerId); if (!p) return; if (!v.buttons) return end(v); // il dito o il mouse si è alzato mentre la pagina cambiava: senza questo il modello si girava da solo
    const dx = v.clientX - p[0], dy = v.clientY - p[1], two = P.size > 1 && [...P].find(q => q[0] !== v.pointerId)[1];
    if (two) { const a = Math.hypot(p[0] - two[0], p[1] - two[1]), b = Math.hypot(v.clientX - two[0], v.clientY - two[1]); if (a > 10) zooma(e, b / a); sposta(e, dx / 2, dy / 2) } else if (v.buttons & 6 || v.shiftKey) sposta(e, dx, dy); else gira(e, dx * .012, dy * .008);
    P.set(v.pointerId, [v.clientX, v.clientY]); still();
  };
  cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = end; cv.onpointerleave = () => { if (!P.size) on = false }; cv.oncontextmenu = v => v.preventDefault(); cv.ondblclick = () => { centra(e); still() };
  cv.addEventListener('wheel', v => { if (!on) return; v.preventDefault(); zooma(e, Math.exp(-v.deltaY * .0015)); still() }, { passive: false });
}
document.addEventListener('click', v => { const b = v.target.closest && v.target.closest('[data-gr]'), c = b && b.closest('.giro').previousElementSibling, cv = c && c.querySelector('canvas'), e = cv && cv.e3; if (!e) return; const k = b.dataset.gr; if (k === 'zero') centra(e); else if (k === 'piu' || k === 'meno') zooma(e, k === 'piu' ? 1.25 : .8); else gira(e, { sx: -.5, dx: .5 }[k] || 0, { su: .3, giu: -.3 }[k] || 0); if (CALM.matches) draw(e, now()) });
// Quando si indossa qualcosa il personaggio mostra il lato giusto: la schiena per zaini e ali, il davanti per il resto. Se si vede già, resta com’è.
function mostra(e, w) { const o = e.w0; e.w0 = { ...w }; if (!o) return; const c = Object.keys(CAT).find(c => w[c] && w[c] !== o[c]); if (!c) return; const T = 2 * PI, y = e.yaw, a = y - Math.round(y / T) * T, dietro = c === 'back'; if (dietro ? Math.abs(a) > 2 : Math.abs(a) < 1) return; const g = dietro ? (a < 0 ? -2.6 : 2.6) : a < 0 ? -.42 : .42; e.goal = y + g - a }
// Icona di un cosmetico: disegnata una volta sola, poi riusata come immagine.
function icon(el) {
  const id = el.dataset.i3, a = AL.find(x => x[0] === id); if (!a || el.firstElementChild) return; const px = +el.dataset.px || 72; let u = ICO.get(id);
  if (!u) {
    const o = makeAcc(a[4], id, basic()), g = new T.Group(), cv = document.createElement('canvas'); cv.width = cv.height = 176; if (a[4] === 'back') o.rotation.y = PI; tick(o, 1.2); g.add(o); g.rotation.y = a[4] === 'eyes' ? .3 : a[4] === 'back' ? .35 : -.35; g.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(g, true), c = b.getCenter(new T.Vector3()), r = b.getBoundingSphere(new T.Sphere()).radius * .86; sc.add(g); const d = r / Math.tan(cam.fov * PI / 360); cam.aspect = 1; cam.near = .01; cam.position.set(c.x, c.y + d * .22, c.z + d); cam.lookAt(c); cam.updateProjectionMatrix(); blit(cv, sc, cam); sc.remove(g); o.traverse(x => { x.geometry && x.geometry.dispose() }); ICO.set(id, u = cv.toDataURL('image/png'));
  }
  const i = new Image(px, px); i.src = u; i.alt = ''; i.draggable = false; el.replaceChildren(i);
}
let slow = 0;
function loop(ms) {
  requestAnimationFrame(loop); if (!Z.ok || document.hidden) return; const t = ms / 1000, dt = Math.min(.2, t - last); last = t;
  if (isl && isl.on) { try { isl.draw(t, dt) } catch (e) { Z.ok = false; console.error(e); dispatchEvent(new Event('zoo3d')) } return }
  const L = []; for (const e of TH3.values()) if (e.vis && e.pet && e.cv.isConnected) L.push(e); if (!L.length) return;
  if (CALM.matches) { L.forEach(e => { if (!e.done) draw(e, 1) }); return }
  // Se il computer è lento ne ridisegna meno per volta, ma a rotazione: tutti si muovono sempre, solo con meno fotogrammi. Nessuno aspetta più di 4 giri.
  slow = slow * .9 + dt * .1; if (slow > .036) cap = Math.max(1, cap * .93); else if (slow < .024) cap = Math.min(60, cap + .3);
  const n = Math.min(L.length, Math.max(Math.floor(cap), Math.ceil(L.length / 4))); for (const e of L) if (!e.done) draw(e, t);
  for (let i = 0; i < n; i++) draw(L[(ptr + i) % L.length], t); ptr = (ptr + n) % L.length; for (const e of L) if (e.t !== t && (e.pet.t - e.pet.ev < 1.6 || e.goal != null)) draw(e, t); // chi sta facendo un gesto lo finisce
}
export const Z = window.Z3 = { ok: false, get rr() { return R }, look: lookOf, get: () => null, isola: () => null, mount, geo: loadGeo, play: (id, e = 'happy') => { for (const [k, x] of TH3) if (k.endsWith(id) && x.pet) x.pet.play(e); if (isl) isl.play(id, e) }, walk: (key, v) => { const e = TH3.get(key); if (e) e.walk = v }, stats: () => ({ cap, slow, n: TH3.size, tris: R.info.render.triangles, isl: isl && isl.lv, px: isl && [isl.cv.width, isl.cv.height], I: isl }) };
try {
  init(); sc = new T.Scene(); lights(sc); cam = new T.PerspectiveCamera(24, 1, .05, 200);
  IO = new IntersectionObserver(l => l.forEach(x => x.target.e3.vis = x.isIntersecting), { rootMargin: '80px' });
  META = await (await fetch(new URL('animali.json?v=19', base))).json(); Z.ok = true; dispatchEvent(new Event('zoo3d')); requestAnimationFrame(loop);
} catch (e) { console.warn('3D non disponibile, restano i simboli:', e) }
