/* Canzoncine e versi degli animali, per docenti e alunni. Le musiche sono originali e suonate dal browser nota per nota:
   nessun file da scaricare e ripetizione senza stacchi. Partono solo quando qualcuno preme play. */
const SUONI=(()=>{
 // Ogni riga è una battuta di 8 crome; form = ordine delle parti.
 const SONG={
  zoo:{n:'Passeggiata allo zoo',ic:'🐾',bpm:112,sh:1,form:'ABAC',ch:{A:'C G Am F',B:'F G Em Am',C:'F G C C'},
   A:'E5 - G5 - A5 G5 E5 - | D5 - E5 - D5 - B4 - | C5 - E5 - A5 - G5 E5 | F5 - E5 D5 C5 - - -',B:'A5 - A5 G5 F5 - C5 - | B4 - D5 - G5 - - - | G5 - G5 F#5 E5 - B4 - | C5 - D5 - E5 - - -',C:'F5 - A5 - C6 - A5 - | B5 - G5 - D5 - G5 - | E5 G5 C6 - G5 - E5 - | C5 - - - C5 - - -'},
  mare:{n:'Onde tranquille',ic:'🌊',bpm:84,form:'AABC',ch:{A:'G Em C D',B:'C D Bm Em',C:'C D G G'},
   A:'B4 - - D5 - - G5 - | F#5 - E5 - - - B4 - | E5 - - G5 - - C6 - | B5 - A5 - - - - -',B:'C6 - B5 - G5 - E5 - | A5 - G5 - F#5 - D5 - | D5 - F#5 - B5 - - - | G5 - F#5 - E5 - - -',C:'E5 - G5 - C6 - B5 - | A5 - - - D5 - F#5 - | G5 - - - B5 - D6 - | G5 - - - - - - -'},
  festa:{n:'Festa sull’isola',ic:'🎉',bpm:132,sh:1,form:'ABAC',ch:{A:'F Bb C F',B:'Dm Bb Gm C',C:'Bb C F F'},
   A:'C5 F5 A5 F5 C6 - A5 - | Bb5 - A5 G5 F5 - D5 - | E5 G5 C6 G5 Bb5 - G5 - | A5 - G5 - F5 - - -',B:'D5 - F5 A5 - A5 F5 - | D5 - F5 Bb5 - Bb5 F5 - | G5 - Bb5 D6 - D6 Bb5 - | C6 - Bb5 A5 G5 - - -',C:'D6 - Bb5 - F5 - Bb5 - | C6 - G5 - E5 - G5 - | F5 A5 C6 A5 F5 A5 C6 - | F5 - C5 - F5 - - -'},
  nanna:{n:'Ninna nanna delle stelle',ic:'🌙',bpm:66,form:'AABC',ch:{A:'D A Bm G',B:'G D Em A',C:'G A D D'},
   A:'F#5 - - - A5 - - - | E5 - - - C#5 - - - | D5 - - - F#5 - - - | G5 - F#5 - D5 - - -',B:'B5 - - - G5 - - - | A5 - - - F#5 - - - | G5 - - - E5 - - - | C#5 - E5 - A5 - - -',C:'B5 - A5 - G5 - - - | E5 - - - A5 - - - | F#5 - - - D5 - - - | D5 - - - - - - -'}};
 const N={C:0,D:2,E:4,F:5,G:7,A:9,B:11},semi=s=>N[s[0]]+(s[1]==='#'?1:s[1]==='b'?-1:0),hz=m=>440*2**((m-69)/12);
 for(const s of Object.values(SONG)){s.mel=[];s.cs=[];for(const p of s.form){s.mel.push(...s[p].split('|').flatMap(b=>b.trim().split(' ')).map(t=>t==='-'?0:12*(+t.slice(-1)+1)+semi(t)));s.cs.push(...s.ch[p].split(' ').map(c=>{const r=semi(c);return[r,r+(c.endsWith('m')?3:4),r+7]}))}}
 // Una nota pizzicata: due onde morbide che si spengono.
 function pluck(x,out,m,t,g,d,k=4){const e=x.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.006);e.gain.exponentialRampToValueAtTime(.0001,t+d);e.connect(out);
  const o=x.createOscillator();o.frequency.value=hz(m);o.connect(e);o.start(t);o.stop(t+d);const h=x.createOscillator(),q=x.createGain();h.frequency.value=hz(m)*k;q.gain.setValueAtTime(.22,t);q.gain.exponentialRampToValueAtTime(.001,t+d*.25);h.connect(q).connect(e);h.start(t);h.stop(t+d*.3)}
 function step(x,out,s,i,t){const n=i%s.mel.length,b=n%8,c=s.cs[n>>3],e=30/s.bpm,soft=s.bpm<90;
  if(s.mel[n])pluck(x,out,s.mel[n],t,.2,soft?1.7:.9);
  if(b===0)pluck(x,out,36+c[0],t,.26,e*4,2);if(b===4)pluck(x,out,36+(c[2]>11?c[2]-12:c[2]),t,.2,e*4,2);
  if(b%2||soft)pluck(x,out,60+c[(b>>1)%3],t,soft?.05:.065,soft?1.4:.5,2);
  if(s.sh&&b%2===0){const g=x.createGain(),f=x.createBiquadFilter(),z=x.createBufferSource();z.buffer=noise(x);f.type='highpass';f.frequency.value=6500;g.gain.setValueAtTime(b===4?.05:.022,t);g.gain.exponentialRampToValueAtTime(.0001,t+.06);z.connect(f).connect(g).connect(out);z.start(t);z.stop(t+.07)}}
 const nb=new WeakMap();function noise(x){if(!nb.has(x)){const b=x.createBuffer(1,x.sampleRate*.1,x.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;nb.set(x,b)}return nb.get(x)}
 function room(x,g){const m=x.createGain(),w=x.createGain(),l=x.createDelay(),f=x.createGain();m.gain.value=g;l.delayTime.value=.23;f.gain.value=.24;w.gain.value=.3;m.connect(x.destination);m.connect(l);l.connect(f).connect(l);l.connect(w).connect(x.destination);return m}
 let X=null,out=null,cur='',i=0,at=0,T=0,vol=.5;try{vol=+(localStorage.zooVol??.5)}catch{}
 const ctx=()=>{X||=new(window.AudioContext||window.webkitAudioContext)();if(X.state==='suspended')X.resume();return X};
 function tick(){const s=SONG[cur];while(at<X.currentTime+.4){step(X,out,s,i++,at);at+=30/s.bpm}}
 function stop(){clearInterval(T);if(out){const o=out;o.gain.setTargetAtTime(0,X.currentTime,.12);setTimeout(()=>o.disconnect(),1500);out=null}cur='';paint()}
 function play(id){stop();if(!SONG[id])return;try{ctx();cur=id;out=room(X,vol);i=0;at=X.currentTime+.08;T=setInterval(tick,120);tick()}catch(e){cur=''}paint()}
 document.addEventListener('visibilitychange',()=>{if(!cur)return;if(document.hidden){clearInterval(T);X.suspend()}else X.resume().then(()=>{if(!cur)return;clearInterval(T);at=Math.max(at,X.currentTime+.05);T=setInterval(tick,120)})});
 const paint=()=>document.querySelectorAll('[data-mus]').forEach(b=>{const on=b.dataset.mus===cur;b.classList.toggle('p',on);b.setAttribute('aria-pressed',on)});
 // Verso dell’animale. Un verso alla volta, così venti tocchi insieme non fanno rumore.
 let v=null,fx={get:()=>{try{return localStorage.zooFx!=='0'}catch{return true}},set:on=>{try{localStorage.zooFx=on?'1':'0'}catch{}}};
 function voice(sp){if(!fx.get())return;try{if(v)v.pause();v=new Audio('suoni/v'+SPB[sp]+'.mp3');v.volume=Math.min(1,vol*1.2);v.play().catch(()=>{})}catch{}}
 function dlg(){
  const o=document.createElement('dialog');o.className='mdl';o.setAttribute('aria-label','Musica e suoni');
  o.innerHTML=`<h2>Musica e suoni</h2><p class='mu'>Scegli una canzoncina: si ripete finché non la fermi.</p><div style='display:grid;gap:8px'>${Object.entries(SONG).map(([k,s])=>`<button class='b' data-mus='${k}'>${s.ic} ${s.n}</button>`).join('')}<button class='b' data-mus='-'>⏹ Ferma la musica</button></div><label style='margin-top:14px'>Volume<input type='range' min='0' max='1' step='.05' value='${vol}' style='padding:0'></label><label class='sw'><input type='checkbox' ${fx.get()?'checked':''}>Versi degli animali ed effetti</label><button class='b p' data-x style='width:100%'>Chiudi</button>`;
  o.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('x' in b.dataset)o.close();else play(b.dataset.mus===cur?'':b.dataset.mus)});
  o.querySelector('[type=range]').oninput=e=>{vol=+e.target.value;try{localStorage.zooVol=vol}catch{}if(out)out.gain.setTargetAtTime(vol,X.currentTime,.05)};
  o.querySelector('[type=checkbox]').onchange=e=>fx.set(e.target.checked);o.addEventListener('close',()=>o.remove());document.body.append(o);o.showModal();paint()}
 return{SONG,step,room,play,stop,voice,dlg,setFx:f=>fx=f,playing:()=>cur};
})();
