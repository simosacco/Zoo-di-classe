/* Zoo di classe: pagine e azioni del docente. Sta in un file a parte perché il sito rifiuta gli script scritti dentro le pagine (vedi _headers). */
const QT={mc:'Scelta multipla',imc:'Scelta con immagini',mr:'Più risposte giuste',tf:'Vero o falso',num:'Numero',txt:'Risposta scritta / completa la frase',ord:'Riordina',mat:'Abbina le coppie',hot:'Tocca il punto sull’immagine',voce:'A voce (conferma il maestro)'};
const QI={mc:'🔘',imc:'🖼️',mr:'☑️',tf:'👍',num:'🔢',txt:'✏️',ord:'🔀',mat:'🔗',hot:'🎯',voce:'🗣️'};
const ANST={festa:'Festa',avviso:'Avviso',sfida:'Sfida',notizia:'Notizia'};
const fresh={kids:[],quiz:[],ev:[],dx:[],act:null,au:true,tm:true,view:'classe',sel:null,say:null,last:null,teachers:[{id:'t0',name:'Maestra',ic:'👩‍🏫',show:true}],kits:[{id:'x0',name:'Bravo!',stars:2,lvl:0,accs:[],deco:''}],ann:[],annAct:null,fs:false,tr:{a:'',b:'',ga:[],gb:[]},kitSel:'',log:[],sort:'ins',vm:'full',drafts:{},auc:true,kf:null,stu:{on:false,shop:true,isola:true,quiz:true,trade:false},mot:[],asg:[],shop:{price:{},hide:[]},goal:{on:false,name:'',ic:'🎉',kind:'stelle',target:100,gn:0,rew:'',deco:''},days:{},lim:{zoom:true,rot:true}};
const mk=()=>JSON.parse(JSON.stringify(fresh));
// Dati importati o condivisi: solo questi campi sono testo libero (mostrato con esc); dagli altri si tolgono i caratteri HTML.
const TXT=['nick','name','title','text','q','hint','exp','o','acc','items','pairs','x','note','rew','g'];
const clean=(v,key)=>typeof v==='string'?(TXT.includes(key)?v:(key==='img'||key==='i')&&!v.startsWith('data:image/')?'':v.replace(/[<>"'`&]/g,'')):Array.isArray(v)?v.map(i=>clean(i,key)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k.replace(/[<>"'`&]/g,''),clean(x,k)])):v;
const fix=s=>{const f=Object.assign(mk(),clean(s));f.drafts=s.drafts;f.play=null;f.qe=null;f.sh=false;f.kl=false;f.toast='';f.pop=null;f.fs=false;f.hist=false;f.msel=[];f.selmode=false;f.selx=false;f.mo=false;f.me=null;f.vd=null;f.ia=null;f.ged=false;f.cat=null;f.drafts=f.drafts||{};return f};
let DB={cur:'c1',pin:'',pub:false,list:[{id:'c1',name:'Classe 1',state:mk()}]};
try{const r=localStorage.getItem('zoo4'),o=localStorage.getItem('zoo2');if(r)DB=JSON.parse(r);else if(o)DB.list[0].state=JSON.parse(o)}catch(e){}
DB=Object.assign({kitMode:'class',gkits:[],snd:true,seen:false,pin:'',pub:false},DB);DB.list.forEach(c=>c.state=fix(c.state));
DB.list=DB.list.filter(c=>c.id!=='tour');if(!DB.list.find(c=>c.id===DB.cur))DB.cur=DB.list[0].id;
let S=DB.list.find(c=>c.id===DB.cur).state;
let WARNED=0;
const savePlain=()=>{try{const c=DB.list.find(x=>x.id===DB.cur);c.state=S;localStorage.setItem('zoo4',JSON.stringify(DB))}catch(e){if(!WARNED){WARNED=1;try{note('La memoria del browser è piena: esporta un backup e riduci le immagini dei quiz.')}catch(x){}}}};
const save=()=>{savePlain();try{if(typeof cloudSched==='function')cloudSched()}catch(e){}};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nk=id=>(S.kids.find(k=>k.id===id)||{nick:'?'}).nick;
const accE=id=>(AL.find(a=>a[0]===id)||[0,''])[1];
const sel=(id,o,v)=>`<select id='${id}'>${o.map((x,i)=>`${x[2]&&x[2]!==(o[i-1]||[])[2]?`<optgroup label='${esc(x[2])}'>`:''}<option value='${esc(x[0])}' ${String(x[0])===String(v)?'selected':''}>${esc(x[1])}</option>${x[2]&&x[2]!==(o[i+1]||[])[2]?'</optgroup>':''}`).join('')}</select>`; // il terzo elemento, se c’è, è il gruppo
const accOpts=()=>[['','nessuno']].concat(AL.map(a=>[a[0],a[1]+' '+a[2],CAT[a[4]]]));
const prz=z=>{const p=z.prize;return [p.stars?'⭐ '+p.stars:'',p.lvl?'+'+p.lvl+' liv.':'',p.acc?accE(p.acc):'',p.deco||''].filter(Boolean).join(' ')+' a '+(p.to==='all'?'tutta la classe':p.to==='right'?'chi risponde giusto':esc(nk(p.to)))};

const D3=()=>!!(window.Z3&&Z3.ok);
const p3=(id,sp,w,h,slot,x='')=>`<span class='p3' data-p3='${id}' data-slot='${slot}' data-w='${w}' data-h='${h}' ${x} style='width:${w}px;height:${h}px;--pe:${Math.round(h*.5)}px'><span class='pe'>${SPEC[sp]||sp}</span></span>`;
// Icona 3D di un cosmetico (con il simbolo di riserva se il 3D non c’è).
const accI=(id,px=34)=>{const a=AL.find(x=>x[0]===id);return a?`<span class='i3' title='${esc(a[2])}' ${D3()?`data-i3='${id}' data-px='${px}'`:''}>${a[1]}</span>`:''};
function pet(k,px,wh){
 if(D3()){const [w,h]=px===120?[440,296]:px===64?[190,118]:[Math.round(px*2),Math.round(px*2)];return p3(k.id,k.sp,w,h,(wh||'w')+px,(px===120?"data-spin='1' ":'')+(S.pop===k.id?`data-pop='${Date.now()}'`:''))}
 const w=k.worn||{},o=k.off||{};
 const em=c=>{const a=w[c]&&AL.find(x=>x[0]===w[c]);if(!a)return '';const f=o[c]||{x:0,y:0};return `<i class='${c}' style='margin:${f.y*.1}em 0 0 ${f.x*.1}em'>${a[1]}</i>`};
 const t=(wh==='c'?S.auc:S.au)?Math.min(40,Math.floor(k.lv/5)):0,m=MET[t-1]||['','#fff'];
 return `<span class='au ${t?'on':''} ${t>=12?'s':''} ${t>=15?'hi':''} ${t>=25?'k':''} ${t>=30?'sh':''}' style='font-size:${px}px;--n:${t};--c:${m[1]}'><span class='pet'><span class='b0 ${S.pop===k.id?'pop':''}' style='--d:${(k.nick.length%5)*.3}s'>${SPEC[k.sp]}</span>${em('hat')}${em('eyes')}${em('neck')}${em('toy')}</span></span>`;
}

const card=k=>{const on=S.msel.includes(k.id),n=esc(k.nick),B=(a,l,t,x='',c='')=>`<button class='${c}' data-a='${a}' data-id='${k.id}' ${x} aria-label='${l} (${n})'>${t}</button>`;
 return `<article class='card kid ${on?'sel':''}' data-n='${esc(k.nick.toLowerCase())}' ${S.selmode?`data-a='ptog' data-id='${k.id}'`:''}><div class='pw ${D3()?'d3':''}'>${pet(k,64,'c')}</div>
<div class='nm'>${n}${k.ex?` <span class='badge priv'>🚫 escluso</span>`:''}${away(k)?` <span class='badge priv'>🏠 assente oggi</span>`:''}${k.g?` <span class='badge priv'>👥 ${esc(k.g)}</span>`:''}</div>
${S.selmode?'':`<details class='more priv'><summary aria-label='Altre azioni (${n})'>•••</summary><div>${B('jks','Apri la scheda','📋 Scheda','','b')}${B('jkn','Cambia nickname','✏️ Cambia nickname','','b')}${B('jka',away(k)?'Segna presente':'Segna assente oggi',away(k)?'✅ È presente':'🏠 Assente oggi','','b')}${B('pex',k.ex?'Riammetti ai premi':'Escludi dai premi',k.ex?'✅ Riammetti ai premi':'🚫 Escludi dai premi','','b')}${B('kdel','Elimina','🗑 Elimina','','b')}</div></details>
<div class='stp priv'>${B('lv','Togli un livello','−',"data-n='-1'")}<b>Livello ${k.lv}</b>${B('lv','Aggiungi un livello','+',"data-n='1'")}</div>
<div class='stp x priv'>${B('st','Togli una stella','−',"data-n='-1'")}<b>⭐ ${k.stars}</b>${B('st','Aggiungi una stella','+',"data-n='1'")}${B('st','Aggiungi 5 stelle','+5',"data-n='5'",'sm')}</div>
<div class='mu mt priv'>${k.lv>=5?'Aura: '+MET[Math.min(40,Math.floor(k.lv/5))-1][0]:'Prima aura al livello 5'}</div>
<div class='act priv'>${B('kk','Dai il kit rapido','🎁 Kit','','b p')}${B('open','Apri armadio','👗 Armadio','','b')}${S.sort==='man'?B('omv','Sposta prima','◀',"data-d='-1'",'b')+B('omv','Sposta dopo','▶',"data-d='1'",'b'):''}</div>`}</article>`};

function classe(){
 const N=S.kids.length;
 let h=`<section class='card priv ${S.selmode?'insel':''}'><div class='top'><div><h2>${esc(DB.list.find(c=>c.id===DB.cur).name)}</h2><div class='mu'>${N} ${N===1?'animaletto':'animaletti'}</div></div><div class='row'><button class='b' data-a='undo' ${UNDO.length?'':'disabled'}>↩ Annulla</button><button class='b' data-a='hist' aria-expanded='${!!S.hist}'>📜 Cronologia</button><button class='b' data-a='share' aria-expanded='${!!S.sh}'>📤 Copia e condividi</button></div></div>
<div class='duo'><div><b>🥚 Nuovo alunno</b><div class='row'><input id='nick' maxlength='14' placeholder='Nickname di fantasia' aria-label='Nickname dell’alunno' autocomplete='off'><button class='b p' data-a='add'>Aggiungi</button></div><div class='row' style='flex-wrap:wrap'>${sel('nsp',[['','🎲 A sorpresa']].concat(spOpt()),'')}<button class='b' data-a='jkl' aria-expanded='${!!S.kl}'>📋 Aggiungi un elenco</button></div></div>
<div><b>🎁 Kit rapido</b>${KS().length?`<div class='row'>${sel('ksel',KS().map(x=>[x.id,x.name]),S.kitSel||KS()[0].id)}<button class='b p' data-a='kall' ${N?'':'disabled'}>A tutta la classe</button></div>`:`<div class='row'><button class='b' data-a='view' data-v='kit'>Crea il primo kit</button></div>`}</div></div></section>`;
 if(S.kl)h+=addMany();
 if(S.hist)h+=`<section class='card priv'><b>Cronologia</b>${S.log.length?S.log.slice(0,40).map(e=>`<div class='qrow'><span>${esc(e.x)}</span><small class='mu'>${new Date(e.t).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'})}</small></div>`).join(''):`<p class='mu'>Ancora nessuna azione.</p>`}</section>`;
 if(S.sh)h+=`<section class='card priv'><b>Manda una copia della classe</b><p class='mu'>Chi la riceve ha una classe sua, separata dalla tua. Per lavorare insieme sulla stessa classe usa invece “Condivisione” nella pagina Classi.</p><div class='row' style='margin:8px 0'><button class='b p' data-a='jsh' data-w='classe'>📤 Manda per email, codice o file</button></div><p class='mu'>Hai ricevuto il codice di una classe? Incollalo qui al posto di questo e premi Importa: la classe aperta viene sostituita.</p><textarea id='shx' rows='4' aria-label='Codice della classe'>${esc(JSON.stringify({kids:kidsPub(),quiz:S.quiz,ev:S.ev,dx:S.dx,teachers:S.teachers,kits:KS(),ann:S.ann,au:S.au}))}</textarea><div class='row' style='margin-top:8px'><button class='b p' data-a='imp'>Importa il codice incollato</button><button class='b' data-a='share'>Chiudi</button></div></section>`;
 if(!N)return h+`<section class='card empty'><div class='egg'>🥚</div><h2>Il tuo zoo è ancora vuoto</h2><p class='mu priv'>Scrivi un nickname qui sopra: l’uovo si apre e nasce un animaletto.</p><button class='b priv' data-a='demo'>Prova con una classe d’esempio</button></section>`;
 h+=`<section class='card priv ${S.selmode?'insel':''}' id='bar'><div class='top'><div class='row'><label>Vista ${sel('viewm',[['full','Schede con comandi'],['compact','Tutti (compatta)']],S.vm)}</label><label>Ordina ${sel('sortk',[['ins','Inserimento'],['az','Nome A–Z'],['lv','Livello ↓'],['st','Stelle ↓'],['man','Manuale ◀ ▶']],S.sort)}</label><label>Cerca <input id='srch' type='search' placeholder='Nome…'></label>${S.selmode?'':whySel()}</div><div class='row'><button class='b' data-a='auc' aria-pressed='${S.auc}'>${S.auc?'✨ Aure visibili':'Aure nascoste'}</button><button class='b ${S.selmode?'p':''}' data-a='psel' aria-pressed='${S.selmode}'>☑ Seleziona più alunni</button></div></div>${grpBar()}</section>${S.mo?motCard():''}${gridHTML()}`;
 // La barra della selezione sta in basso, dopo gli animali: così non li copre e resta sempre a portata di pollice.
 if(S.selmode)h+=`<section class='card priv selbar ${S.selx?'open':''}' aria-label='Alunni selezionati'><div class='top'><b role='status'>${S.msel.length===1?'1 selezionato':S.msel.length+' selezionati'}</b><div class='row'><button class='b' data-a='pall'>Tutti</button><button class='b' data-a='pnone'>Nessuno</button><button class='b p' data-a='psel'>✔ Fine</button></div></div><div class='row acts'><button class='b' data-a='pst' data-n='1'>+1 ⭐</button><button class='b' data-a='pst' data-n='5'>+5 ⭐</button><button class='b' data-a='pkit'>🎁 Kit</button><button class='b mre' data-a='pmore' aria-expanded='${!!S.selx}'>${S.selx?'Meno':'Altro'}</button><div class='ext'>${whySel()}<button class='b' data-a='undo' ${UNDO.length?'':'disabled'}>↩ Annulla</button><button class='b' data-a='pst' data-n='-1'>−1 ⭐</button><button class='b' data-a='pst' data-n='-5'>−5 ⭐</button><button class='b' data-a='plv' data-n='1'>+1 livello</button><button class='b' data-a='plv' data-n='-1'>−1 livello</button><button class='b' data-a='pexs'>🚫 Escludi / riammetti</button><button class='b' data-a='jkas'>🏠 Assenti / presenti oggi</button><button class='b' data-a='jkgs'>👥 Metti in un gruppo</button><button class='b' data-a='jkgr'>🔀 Forma gruppi a caso</button><button class='b del' data-a='jkdl' ${S.msel.length?'':'disabled'}>🗑 Elimina dalla classe</button></div></div></section>`;
 return h+`<p class='ctr priv' style='margin-top:28px'><button class='b' data-a='reset'>Svuota questa classe</button></p>`;
}

function isola(){
 const ev=S.ev.find(e=>e.id===S.act),th=ev?ev.th:'day',dec=S.dx.concat(ev?ev.deco:[]);
 const d=dec.map((e,i)=>{const a=(i*137.5+20)*Math.PI/180,r=.93+.04*(i%3),x=.5+.44*r*Math.cos(a),y=.62+.25*r*Math.sin(a),sc=.7+y*.7;return `<span class='dc' style='left:${x*100}%;top:${y*100}%;font-size:${44*sc}px;z-index:${Math.round(y*100)}'>${e}</span>`}).join('');
 walkInit();const p=S.kids.map(k=>{const q=POSN[k.id],sc=.8+q.y*.5;return `<button class='pt' data-a='say' data-id='${k.id}' style='left:${q.x*100}%;top:${q.y*100}%;z-index:${Math.round(q.y*100)+50};transform:translate(-50%,-75%) scale(${sc})'>${pet(k,S.fs?Math.max(26,innerWidth/28):Math.min(44,Math.max(24,innerWidth/26)))}${S.say===k.id?`<small>${esc(k.nick)}</small>`:''}</button>`}).join('');
 const sk=S.kids.find(k=>k.id===S.say);
 const tcs=S.teachers.filter(t=>t.show).map((t,i)=>`<div class='tc' ${t.walk?`data-id='${t.id}'`:''} style='${t.walk&&POSN[t.id]?`left:${POSN[t.id].x*100}%;top:${POSN[t.id].y*100}%;z-index:${Math.round(POSN[t.id].y*100)+50}`:`left:${34+i*11}%;top:97%;z-index:200`}'>${t.ic}<small>${esc(t.name)}</small></div>`).join('');const snow=th==='snow'?Array.from({length:14},(_,i)=>`<span class='sf' style='left:${i*7+2}%;animation-delay:-${i%7}s;animation-duration:${5+i%4}s'>❄</span>`).join(''):'';const an=S.ann.find(x=>x.id===S.annAct);const bn=an?`<div class='bn bn-${an.st}'><div style='font-size:34px'>${an.ic}</div><b style='font-size:20px'>${esc(an.title)}</b><div>${esc(an.text)}</div></div>`:'';const lk=S.fs||DB.pub,top=bn||S.goal.on?`<div class='itop'>${bn}${S.goal.on?goalBar(S.goal):''}</div>`:'';let h=(D3()?`<section class='island i3d ${S.fs?'fs':''}' data-isola>${top}${ictl(!lk||S.lim.zoom,!lk||S.lim.rot)}${S.teachers.filter(t=>t.show).map(t=>`<span class='tc3'>${esc(t.name)}</span>`).join('')}${S.kids.map(k=>`<button class='pt3' data-a='say' data-id='${k.id}' aria-label='${esc(k.nick)}'>${S.say===k.id?`<small>${esc(k.nick)}</small>`:''}</button>`).join('')}</section>`:`<section class='island th-${th} ${S.fs?'fs':''}'>${SCENE}<div class='sun'></div>${snow}${top}${tcs}${d}${p}</section>`)+`${S.fs?`<button class='b p fsx' data-a='fs'>✕ Esci</button><button class='b fsm' data-a='snd' aria-label='Musica e suoni'>🎵</button>`:''}`;if(S.fs)return h;
 h+=`<div class='row' style='margin-bottom:14px'><button class='b p' data-a='fs'>⛶ Schermo intero per la LIM</button>${D3()?`<span class='row priv' id='limo'><button class='b' data-a='jlim' data-k='zoom' aria-pressed='${S.lim.zoom}'>🔍 Zoom sulla LIM: ${S.lim.zoom?'sì':'no'}</button><button class='b' data-a='jlim' data-k='rot' aria-pressed='${S.lim.rot}'>🔄 Rotazione sulla LIM: ${S.lim.rot?'sì':'no'}</button></span><p class='mu' style='width:100%;text-align:center;margin:0'>Trascina l’isola per girarla, usa ＋ e － per ingrandirla. Tocca un animale per salutarlo. ${lk?'':'A schermo intero, se lo zoom è attivo, basta toccare un punto dell’isola per avvicinarsi.'}</p>`:''}</div>`;
 h+=`<div id='sbar'>${sk?barHTML(sk):''}</div>`;
 h+=goalCard()+timerCard();h+=`<section class='card priv' id='decc'><div class='top'><b>Decorazioni dell’isola</b><button class='b' data-a='au'>${S.au?'✨ Aure visibili':'Aure nascoste'}</button></div><div class='row' style='margin-top:8px'>${DECO.map(e=>`<button class='b ${S.dx.includes(e)?'p':''}' data-a='dx' data-e='${e}'>${e}</button>`).join('')}</div></section>`;
 h+=`<section class='card priv' id='teac'><b>Maestri sull’isola</b>`+S.teachers.map(t=>`<div class='qrow'><span>${t.ic} ${esc(t.name)}</span><span class='row'><button class='b ${S.me===t.id?'p':''}' data-a='jme' data-id='${t.id}' aria-expanded='${S.me===t.id}'>🎨 Personalizza</button><button class='b' data-a='jwk' data-id='${t.id}' aria-pressed='${!!t.walk}'>${t.walk?'🚶 Cammina':'🧍 Sta ferma'}</button><button class='b' data-a='ttog' data-id='${t.id}'>${t.show?'👁 Visibile':'Nascosto'}</button><button class='b' data-a='tdel' data-id='${t.id}'>🗑</button></span></div>${S.me===t.id?lookCard():''}`).join('')+`<div class='row' style='margin-top:8px'><input id='tn' placeholder='Nome del maestro/a'>${sel('tic',['👩‍🏫','👨‍🏫','🧑‍🏫','🧙‍♀️','🧙‍♂️','🦸'].map(x=>[x,x]),'👩‍🏫')}<button class='b' data-a='tadd'>+ Aggiungi maestro</button></div></section>`;
 h+=`<section class='card priv' id='annc'><b>Annunci</b> <span class='mu'>(solo comunicazione, senza premi)</span>`+S.ann.map(n=>`<div class='qrow'><span>${n.ic} ${esc(n.title)}</span><span class='row'>${S.annAct===n.id?`<button class='b p' data-a='anoff'>Nascondi</button>`:`<button class='b' data-a='aon' data-id='${n.id}'>📣 Mostra</button>`}<button class='b' data-a='jsh' data-w='ann' data-id='${n.id}' aria-label='Condividi ${esc(n.title)}'>📤</button><button class='b' data-a='adel' data-id='${n.id}'>🗑</button></span></div>`).join('')+`<div class='row' style='margin-top:8px'><input id='an1' placeholder='Titolo'><input id='an2' placeholder='Testo dell’annuncio'>${sel('an3',['📣','🎉','🏆','🌟','⚠️','📚','🎈','🚌'].map(x=>[x,x]),'📣')}${sel('an4',Object.keys(ANST).map(k=>[k,ANST[k]]),'festa')}<button class='b' data-a='aadd'>+ Crea annuncio</button></div></section>`;
 h+=`<section class='card priv' id='evec'><b>Eventi</b>`+S.ev.map(e=>`<div class='qrow'><span>${esc(e.name)} <small class='mu'>${TH[e.th][0]} ${e.deco.join('')}${e.stars?' ⭐'+e.stars:''}${e.acc?' '+accE(e.acc):''}${e.lv?' +'+e.lv+' liv.':''} · premio: ${{start:'all’avvio',end:'alla fine',manual:'a mano',none:'nessuno'}[e.gm||'start']}</small></span><span class='row'>${(e.gm==='manual'||e.gm==='end')&&(e.stars||e.lv||e.acc)?`<button class='b' data-a='egive' data-id='${e.id}' ${e.given?'disabled':''}>${e.given?'✔ Consegnato':'🎁 Consegna ora'}</button>`:''}${S.act===e.id?`<button class='b p' data-a='estop'>■ Termina</button>`:`<button class='b' data-a='estart' data-id='${e.id}'>▶ Avvia</button>`}<button class='b' data-a='jsh' data-w='ev' data-id='${e.id}' aria-label='Condividi ${esc(e.name)}'>📤</button><button class='b' data-a='edel' data-id='${e.id}'>🗑</button></span></div>`).join('')+
 `<div class='row' style='margin-top:10px'><input id='en' placeholder='Nome evento (es. Notte stellata)'>${sel('eth',Object.keys(TH).map(k=>[k,TH[k][0]]),'day')}<input id='ede' placeholder='Decorazioni (emoji)'><label>⭐ ${sel('est',[0,1,2,3,5,10].map(n=>[n,n]),0)}</label><label>Liv. ${sel('elv',[0,1,2,3].map(n=>[n,'+'+n]),0)}</label><label>Regalo ${sel('eac',accOpts(),'')}</label><label>Consegna ${sel('egv',[['start','all’avvio'],['end','alla fine'],['manual','a mano'],['none','nessun premio']],'start')}</label><button class='b p' data-a='eadd'>+ Crea evento</button></div></section>`;
 return h;
}

function armadio(){
 const k=S.kids.find(x=>x.id===S.sel);
 if(!k){S.view='classe';return classe()}
 let h=`<section class='card ctr'><div class='top'><button class='b' data-a='view' data-v='classe'>← Indietro</button><button class='b priv ${S.tm?'p':''}' data-a='tm'>🔧 Modalità maestro: ${S.tm?'sì':'no'}</button></div><div class='big ${D3()?'d3':''}'>${pet(k,120)}</div>${giro()}<h2>${esc(k.nick)}</h2><div class='mu'><span class='priv'>Livello ${k.lv} · </span>⭐ ${k.stars}</div>`;
 if(S.tm)h+=`<div class='row' style='margin-top:8px'>${sel('sps',spOpt(k.sp),k.sp)}<button class='b' data-a='rnd' data-id='${k.id}'>🎲 Cambia animale</button></div>`;
 h+='</section>';
 const one=c=>a=>{const pr=priceOf(a);
   const own=k.owned.includes(a[0]),on=k.worn[c]===a[0],lab=on?'Togli':own?'Metti':S.tm?'Regala':pr+' ⭐';
   const dis=!own&&!S.tm&&k.stars<pr;
   return `<span class='aw'><button class='b acc ${on?'on':''}' aria-label='${esc(a[2])}: ${lab}' title='${esc(a[2])}' data-a='${own||S.tm?'wear':'buy'}' data-id='${k.id}' data-c='${c}' data-x='${a[0]}' ${dis?'disabled':''}>${accI(a[0],64)}<small>${lab}</small></button>${S.tm&&own?`<button class='rv' data-a='rev' data-id='${k.id}' data-c='${c}' data-x='${a[0]}' aria-label='Ritira ${esc(a[2])}'>✕</button>`:''}</span>`;
  },mie=AL.filter(a=>k.owned.includes(a[0]));
 if(mie.length)h+=`<section class='card'><b>I suoi accessori</b> <span class='badge'>${mie.length}</span><div class='wd'>${pag('arm:mie',mie,a=>one(a[4])(a),40)}</div></section>`;
 h+=`<section class='card'>${srcB('arm','Cerca un accessorio (es. ali, stella, cappello…)')}</section>`;
 for(const c in ACC){
  const L=flt('arm',ACC[c].filter(a=>S.tm||!hid(a[0])||k.owned.includes(a[0])),a=>CAT[c]+' '+a[2]);if(!L.length)continue;
  h+=`<section class='card'><b>${CAT[c]}</b> <span class='badge'>${L.length}</span><div class='wd'>`+pag('arm:'+c,L,one(c),40)+'</div>';
  if(S.tm&&k.worn[c]&&!D3())h+=`<div class='row' style='margin-top:8px'><small class='mu'>Sposta:</small>${[['←',-1,0],['→',1,0],['↑',0,-1],['↓',0,1],['↺',0,0]].map(m=>`<button class='b' data-a='nud' data-id='${k.id}' data-c='${c}' data-dx='${m[1]}' data-dy='${m[2]}' data-r='${m[0]==='↺'?1:0}'>${m[0]}</button>`).join('')}</div>`;
  h+='</section>';
 }
 return h;
}

function quiz(){
 if(S.play)return play();
 if(S.qe&&!S.qe.home)return qed();
 let h=`<section class='card top'><div><h2>Quiz in classe</h2><div class='mu'>Si giocano tutti insieme alla LIM.<span class='priv'> Ogni quiz può diventare anche un <button class='lnk ted' data-a='view' data-v='compiti'>compito</button>, che ognuno svolge da solo.</span></div></div><button class='b p priv' data-a='qnew'>+ Nuovo quiz</button></section>`+iaCard('cls');const QC=S.quiz.filter(z=>!z.home);
 h+=QC.map(z=>`<article class='card top'><div><b>${esc(z.title)}</b><div class='mu'>${z.qs.length} domande · premio: ${prz(z)}</div></div><div class='row'><button class='b p' data-a='qplay' data-id='${z.id}' ${z.qs.length?'':'disabled'}>▶ Gioca</button><button class='b priv ted' data-a='jqa' data-id='${z.id}' ${z.qs.length?'':'disabled'}>📝 Dai come compito</button><button class='b priv' data-a='qedit' data-id='${z.id}'>✏️ Modifica</button><button class='b priv' data-a='jsh' data-w='quiz' data-id='${z.id}' aria-label='Condividi ${esc(z.title)}'>📤</button><button class='b priv' data-a='qdel' data-id='${z.id}'>🗑</button></div></article>`).join('');
 if(!QC.length)h+=`<p class='ctr mu'>Nessun quiz ancora.</p><p class="ctr"><button class='b priv' data-a='qdemo'>Carica un quiz d’esempio</button></p>`;
 return h;
}

function qed(){
 const z=S.qe,t=z.t,p=z.prize,dq=z.dq||(z.dq={img:null,oi:[null,null,null,null],rect:null,c1:null});
 const th=(s,w)=>s?`<span class='row' style='gap:4px'><img src='${s}' style='height:56px;border-radius:8px'><button class='b' data-a='qimgdel' data-w='${w}'>✕</button></span>`:'';
 const cs=sel('qc',[[0,'La 1 è giusta'],[1,'La 2 è giusta'],[2,'La 3 è giusta'],[3,'La 4 è giusta']],0);
 let f='';
 if(t==='mc')f=[0,1,2,3].map(i=>`<input id='qa${i}' placeholder='Risposta ${i+1}'>`).join('')+cs;
 else if(t==='mr')f=[0,1,2,3].map(i=>`<label class='in'><input type='checkbox' id='qk${i}'>giusta</label><input id='qa${i}' placeholder='Risposta ${i+1}'>`).join('');
 else if(t==='imc')f=[0,1,2,3].map(i=>`<div class='card' style='margin:0;width:100%'><b>Risposta ${i+1}</b><div class='row' style='margin-top:6px'><input id='qie${i}' maxlength='4' placeholder='Emoji, es. 🐶' style='min-width:120px'><label>oppure foto <input type='file' id='qif${i}' accept='image/*' style='min-width:0'></label>${th(dq.oi[i],'o'+i)}</div></div>`).join('')+cs;
 else if(t==='tf')f=sel('qv',[[1,'Vero'],[0,'Falso']],1);
 else if(t==='num')f=`<input id='qn' type='number' step='any' placeholder='Risposta numerica'><input id='qtl' type='number' step='any' min='0' placeholder='Tolleranza ± (facoltativa)'>`;
 else if(t==='txt')f=`<input id='qtx' placeholder='Risposte accettate, separate da |  (es. Roma|roma)'>`;
 else if(t==='ord')f=`<textarea id='qlist' rows='4' placeholder='Scrivi gli elementi nell’ordine GIUSTO, uno per riga (da 2 a 8)'></textarea>`;
 else if(t==='mat')f=`<textarea id='qpairs' rows='4' placeholder='Una coppia per riga, così:  cane = abbaia  (da 2 a 6 coppie)'></textarea>`;
 else if(t==='hot')f=dq.img?`<div style='width:100%;text-align:center'><div class='hotw' data-a='qhot'><img src='${dq.img}'>${dq.rect?`<div class='hotr' style='left:${dq.rect[0]*100}%;top:${dq.rect[1]*100}%;width:${(dq.rect[2]-dq.rect[0])*100}%;height:${(dq.rect[3]-dq.rect[1])*100}%'></div>`:''}${dq.c1?`<div class='hotr' style='left:${dq.c1[0]*100-1}%;top:${dq.c1[1]*100-1}%;width:2%;height:3%'></div>`:''}</div><div class='mu'>${dq.rect?'✔ Area giusta impostata (tocca di nuovo per ridisegnarla)':'Tocca due angoli opposti dell’area giusta'}</div><button class='b' data-a='qhotr'>Azzera area</button></div>`:`<div class='mu'>Prima carica l’immagine qui sopra, poi segna l’area giusta toccandola.</div>`;
 return `<section class='card'><b>${z.id?'Modifica':'Nuovo'} ${z.home?'questionario per i compiti':'quiz in classe'}</b><div class='row' style='margin-top:8px'><input id='qt' placeholder='Titolo del quiz' value='${esc(z.title)}'></div>
${z.home?`<p class='mu'>Il premio lo scegli quando lo assegni. Le domande “a voce” e il tempo limite nei compiti non si usano.</p>`:''}<div ${z.home?'hidden':''}><div class='row' style='margin-top:8px'><label>Modalità ${sel('qm',[['cls','Di classe: risponde tutta la classe'],['ind','Individuale: seleziono io chi risponde giusto']],z.mode||'cls')}</label></div>
<div class='mu' style='margin-top:8px'>Ricompensa (puoi combinarle):</div><div class='row' style='margin-top:4px'><label>⭐ ${sel('qs',[0,1,2,3,5,10].map(n=>[n,n]),p.stars)}</label><label>Livelli ${sel('ql',[0,1,2,3,5].map(n=>[n,'+'+n]),p.lvl)}</label><label>Accessorio ${sel('qacc',accOpts(),p.acc)}</label><label>Kit ${sel('qk',[['','nessuno']].concat(KS().map(x=>[x.id,x.name])),p.kit||'')}</label><label>Decorazione ${sel('qd',[['','nessuna']].concat(DECO.map(e=>[e,e])),p.deco)}</label></div>
<div class='row' style='margin-top:8px'><label>A ${sel('qto',[['all','tutta la classe'],['right','solo chi risponde giusto']].concat(S.kids.map(k=>[k.id,k.nick])),p.to)}</label><label>Soglia (classe o singolo) ${sel('qmin',[0,50,70,100].map(n=>[n,n+'% giuste']),p.min)}</label></div></div></section>
<section class='card'><b>Domande (${z.qs.length})</b>${z.qs.map((q,i)=>`<div class='qrow'><span>${QI[q.t]||''} ${i+1}. ${esc(q.q)} <small class='mu'>${QT[q.t]||''}${q.time?' · '+q.time+'s':''}</small></span><span class='row'><button class='b' data-a='qup' data-i='${i}'>↑</button><button class='b' data-a='qdn' data-i='${i}'>↓</button><button class='b' data-a='qrm' data-i='${i}'>✕</button></span></div>`).join('')}</section>
<section class='card'><b>Aggiungi una domanda</b><div class='row' style='margin:8px 0'>${sel('qty',Object.keys(QT).map(k=>[k,QI[k]+' '+QT[k]]),t)}</div><div class='row'><input id='qq' placeholder='Testo della domanda'></div>
<div class='row' style='margin-top:8px;justify-content:flex-start'><label>🖼️ ${t==='hot'?'Immagine (obbligatoria)':'Immagine della domanda (facoltativa)'} <input type='file' id='qimgf' accept='image/*' style='min-width:0'></label>${th(dq.img,'q')}</div>
<div class='row' style='margin-top:8px'>${f}</div>
<div class='row' style='margin-top:8px'><label>⏱ Tempo ${sel('qtm',[[0,'nessuno'],[10,'10 s'],[20,'20 s'],[30,'30 s'],[60,'60 s']],0)}</label><input id='qh' placeholder='💡 Suggerimento (facoltativo)'><input id='qx' placeholder='Spiegazione dopo la risposta (facoltativa)'></div>
<div class='row' style='margin-top:8px'><button class='b' data-a='qadd'>+ Aggiungi domanda</button></div></section>
<div class='row'><button class='b p' data-a='qsave'>Salva</button><button class='b' data-a='qcancel'>Annulla</button></div>`;
}

function play(){
 const P=S.play,z=S.quiz.find(x=>x.id===P.id);
 if(!z){S.play=null;return quiz()}
 const n=z.qs.length;
 if(P.ph==='end'){
  const cf=P.gift?`<div class='cf'>${Array.from({length:16},(_,i)=>`<span style='left:${i*6+2}%;animation-delay:${(i%6)*.3}s'>${['🎉','✨','🎊','⭐'][i%4]}</span>`).join('')}</div>`:'';
  return `${cf}<section class='card ctr'><h2>${esc(z.title)}</h2><div class='qbig'>${z.mode==='ind'?n+' domande':P.ok+' su '+n}</div><p>${P.gift?'🎁 Ricompensa: '+P.gift:'Nessuna ricompensa questa volta: riprovate!'}</p><div class='row'><button class='b p' data-a='qagain'>↻ Rigioca</button><button class='b' data-a='qquit'>Chiudi</button></div></section>`;
 }
 const q=z.qs[P.i];
 let h=`<div class='pg'><i style='width:${P.i/n*100}%'></i></div><section class='card ctr'><div class='mu'>${QI[q.t]||''} Domanda ${P.i+1} di ${n}${z.mode==='ind'?' · individuale':''}</div>`;
 if(q.time&&P.ph==='ask')h+=`<div class='pgt'><i id='tbar'></i></div>`;
 h+=`<div class='qbig'>${esc(q.q)}</div>`;
 if(q.img&&q.t!=='hot')h+=`<img class='qimg' src='${q.img}'>`;
 h+=P.ph==='fb'?fbView(z,q,P):askView(z,q,P);
 return h+'</section>';
}

function award(z,P){
 const p=z.prize,pc=Math.round(P.ok/z.qs.length*100);let T;
 if(p.to==='all'||(p.to==='right'&&z.mode!=='ind')){if(pc<p.min)return null;T=S.kids}
 else if(p.to==='right')T=S.kids.filter(k=>(P.cnt[k.id]||0)/z.qs.length*100>=Math.max(p.min,1));
 else{T=S.kids.filter(k=>k.id===p.to);if((z.mode==='ind'?(P.cnt[p.to]||0)/z.qs.length*100:pc)<p.min)T=[]}
 if(!T.length)return null;
 T=T.filter(k=>!out(k));if(!T.length)return null;lg('Quiz “'+z.title+'”: premio a '+T.length+' alunni');T.forEach(k=>{addSt(k,p.stars);k.lv+=p.lvl;if(p.acc&&!k.owned.includes(p.acc))k.owned.push(p.acc)});const kt=KS().find(x=>x.id===p.kit);if(kt)giveR(T,kt);
 if(p.deco&&!S.dx.includes(p.deco))S.dx.push(p.deco);
 return [p.stars?'⭐ '+p.stars:'',p.lvl?'+'+p.lvl+' livelli':'',p.acc?accE(p.acc):'',p.deco?'isola '+p.deco:'',kt?'kit '+esc(kt.name):''].filter(Boolean).join(' · ')+' a '+(p.to==='all'?'tutta la classe':T.map(k=>esc(k.nick)).join(', '));
}
function nextWho(P){if(!S.kids.length){P.who=null;return}if(!P.q.length)P.q=S.kids.map(k=>k.id).sort(()=>Math.random()-.5);P.who=P.q.pop()}
function readMeta(){
 const z=S.qe;if(!z||!$('#qt'))return;
 z.title=$('#qt').value;
 z.prize={stars:+$('#qs').value,lvl:+$('#ql').value,acc:$('#qacc').value,deco:$('#qd').value,to:$('#qto').value,min:+$('#qmin').value,kit:$('#qk').value};z.mode=$('#qm').value;
}

function quizAct(a,d){
 const z=S.qe,P=S.play,E0=()=>({img:null,oi:[null,null,null,null],rect:null,c1:null});
 if(z)readMeta();
 const cur=()=>S.quiz.find(x=>x.id===P.id),Qc=()=>cur().qs[P.i];
 if(a==='qnew')S.qe={id:null,title:'',qs:[],t:'mc',mode:'cls',dq:E0(),prize:{stars:2,lvl:0,acc:'',deco:'',to:'right',min:0,kit:''}};
 else if(a==='qedit'){S.qe=JSON.parse(JSON.stringify(S.quiz.find(x=>x.id===d.id)));S.qe.t='mc';S.qe.dq=E0();if(!S.qe.home)S.view='quiz'}
 else if(a==='qdel'){ask('Eliminare il quiz?',()=>{S.quiz=S.quiz.filter(x=>x.id!==d.id);render()})}
 else if(a==='qdemo')S.quiz.push(demoQuiz());
 else if(a==='qcancel')S.qe=null;
 else if(a==='qrm')z.qs.splice(+d.i,1);
 else if(a==='qup'||a==='qdn'){const i=+d.i,j=a==='qup'?i-1:i+1;if(j>=0&&j<z.qs.length){const t=z.qs[i];z.qs[i]=z.qs[j];z.qs[j]=t}}
 else if(a==='qadd'){const r=readQ(z);if(typeof r==='string'){note(r);return false}z.qs.push(r);z.dq=E0()}
 else if(a==='qimgdel'){if(d.w==='q'){z.dq.img=null;z.dq.rect=null;z.dq.c1=null}else z.dq.oi[+d.w.slice(1)]=null}
 else if(a==='qhot'){const dq=z.dq;if(dq.rect){dq.rect=null;dq.c1=[CP.x,CP.y]}else if(!dq.c1)dq.c1=[CP.x,CP.y];else{const c=dq.c1;dq.rect=[Math.min(c[0],CP.x),Math.min(c[1],CP.y),Math.max(c[0],CP.x),Math.max(c[1],CP.y)];dq.c1=null}}
 else if(a==='qhotr'){z.dq.rect=null;z.dq.c1=null}
 else if(a==='qsave'){if(!z.title.trim())z.title='Quiz senza titolo';const o=Object.assign({},z);delete o.dq;delete o.t;if(z.id)S.quiz=S.quiz.map(x=>x.id===z.id?o:x);else{o.id='z'+Date.now();S.quiz.push(o)}S.qe=null}
 else if(a==='qplay'||a==='qagain'){S.play={id:a==='qplay'?d.id:P.id,i:0,ok:0,ph:'ask',gift:null,right:[],q:[],who:null,cnt:{},sel:[]};initQ(S.play,S.quiz.find(x=>x.id===S.play.id).qs[0])}
 else if(a==='qquit')S.play=null;
 else if(a==='qans')ansQ(checkQ(Qc(),d.v,P));
 else if(a==='qnum'){const q=Qc(),v=$('#qin').value||'';if(v.trim()==='')return false;if(q.t==='num'&&isNaN(parseFloat(v)))return false;ansQ(checkQ(q,v,P))}
 else if(a==='qmr'){const i=+d.i,k=P.mrs.indexOf(i);if(k<0)P.mrs.push(i);else P.mrs.splice(k,1)}
 else if(a==='qpk')P.pick.push(+d.i);
 else if(a==='qrst'){P.pick=[];if(P.mp)P.mp={sel:null,pairs:{}}}
 else if(a==='qml')P.mp.sel=+d.i;
 else if(a==='qmrr'){if(P.mp.sel!==null){Object.keys(P.mp.pairs).forEach(k=>{if(P.mp.pairs[k]===+d.i)delete P.mp.pairs[k]});P.mp.pairs[P.mp.sel]=+d.i;P.mp.sel=null}}
 else if(a==='qmrok'||a==='qordok'||a==='qmok')ansQ(checkQ(Qc(),null,P));
 else if(a==='qhit')ansQ(checkQ(Qc(),CP,P));
 else if(a==='qhint')P.hintOn=true;
 else if(a==='qtime'){if(P&&P.ph==='ask'){if(cur().mode==='ind'){P.ph='fb';P.sel=[];P.last=null}else ansQ(false)}}
 else if(a==='qshow'){P.ph='fb';P.sel=[];P.last=null}
 else if(a==='qtog')P.sel=P.sel.includes(d.id)?P.sel.filter(x=>x!==d.id):P.sel.concat(d.id);
 else if(a==='qnext'){const zz=cur();if(zz.mode==='ind'){if((P.sel||[]).length)P.ok++;(P.sel||[]).forEach(id=>{P.cnt[id]=(P.cnt[id]||0)+1});P.sel=[]}P.i++;if(P.i>=zz.qs.length){P.ph='end';P.gift=award(zz,P)}else{P.ph='ask';initQ(P,zz.qs[P.i])}}
}

function evAct(a,d){
 if(a==='eadd'){
  const n=$('#en').value.trim();if(!n)return false;
  S.ev.push({id:'e'+Date.now(),name:n,th:$('#eth').value,deco:graph($('#ede').value.replace(/\s/g,'')),stars:+$('#est').value,acc:$('#eac').value,lv:+$('#elv').value,gm:$('#egv').value,given:false});
 }else if(a==='estart'){const e=S.ev.find(x=>x.id===d.id);S.act=e.id;if((e.gm||'start')==='start')evGive(e);
 }else if(a==='egive'){const e=S.ev.find(x=>x.id===d.id);if(e)evGive(e)}
 else if(a==='estop'){const e=S.ev.find(x=>x.id===S.act);S.act=null;if(e&&e.gm==='end')evGive(e)}
 else if(a==='edel'){S.ev=S.ev.filter(x=>x.id!==d.id);if(S.act===d.id)S.act=null}
}

function scambi(){
 const T=S.tr,A=S.kids.find(k=>k.id===T.a),B=S.kids.find(k=>k.id===T.b);
 const val=l=>l.reduce((s,id)=>s+((AL.find(a=>a[0]===id)||[0,0,0,0])[3]),0);
 const side=(k,l,w)=>k?`<section class='card'><b>${SPEC[k.sp]} ${esc(k.nick)} offre</b><div class='row' style='justify-content:flex-start;margin-top:8px'>${k.owned.length?k.owned.map(id=>`<button class='b acc ${l.includes(id)?'on':''}' data-a='xtog' data-w='${w}' data-x='${id}'>${accI(id,64)}<small>${(AL.find(a=>a[0]===id)||[0,0,''])[2]}</small></button>`).join(''):`<span class='mu'>Nessun accessorio</span>`}</div></section>`:'';
 const o=S.kids.map(k=>[k.id,SPEC[k.sp]+' '+k.nick]);
 const va=val(T.ga),vb=val(T.gb),n=T.ga.length+T.gb.length;
 return `<section class='card'><button class='b' data-a='view' data-v='kit'>← Kit</button> <b>Scambi e regali</b><div class='mu'>Qui scambi tu per loro. Se offre uno solo, è un regalo. Se vuoi che gli alunni si propongano scambi da soli, accendi “Scambi tra compagni” nella pagina Alunni.</div><div class='row' style='margin-top:8px'>${sel('xa',[['','Primo alunno']].concat(o),T.a)}<span>⇄</span>${sel('xb',[['','Secondo alunno']].concat(o),T.b)}</div></section>`+side(A,T.ga,'a')+side(B,T.gb,'b')+(A&&B&&A!==B?`<section class='card ctr'>${n&&Math.abs(va-vb)>Math.max(3,.5*Math.max(va,vb))?`<p>⚠️ Scambio molto sbilanciato (${va} ⭐ contro ${vb} ⭐)</p>`:''}<div class='row'><button class='b p' data-a='xok' ${n?'':'disabled'}>✅ Conferma ${T.ga.length&&T.gb.length?'scambio':'regalo'}</button><button class='b' data-a='xcl'>Azzera</button></div></section>`:'');
}

// why: il motivo scelto dal docente; i premi dei quiz non ne hanno.
function giveR(T,r,why=''){T=T.filter(k=>!out(k));lg('Premio a '+T.length+' alunni: '+[r.stars?'⭐'+r.stars:'',r.lvl?'+'+r.lvl+' liv.':'',(r.accs||[]).map(x=>accE(x)).join(''),r.deco||''].filter(Boolean).join(' ')+(why!==''?whyS(1):''));T.forEach(k=>{addSt(k,r.stars||0,why);k.lv+=r.lvl||0;(r.accs||[]).forEach(x=>{if(!k.owned.includes(x))k.owned.push(x)})});if(r.deco&&!S.dx.includes(r.deco))S.dx.push(r.deco)}

const kitB=(a,on)=>`<button class='b tile ${on?'on':''}' title='${esc(a[2])}' aria-label='${esc(a[2])}' data-a='ktg' data-x='${a[0]}'>${accI(a[0],52)}</button>`;
const kitT=(c,F)=>{const L=flt('kit',ACC[c],a=>CAT[c]+' '+a[2]);return L.length?`<div class='mu' style='margin-top:8px'>${CAT[c]}</div><div class='tiles'>${pag('kit:'+c,L,a=>kitB(a,F.accs.includes(a[0])),40)}</div>`:''};
function kit(){
 const F=S.kf||{id:null,accs:[]},L=KS();
 const tiles=Object.keys(ACC).map(c=>`${kitT(c,F)}`).join('');
 return `<section class='card'><div class='top'><b>Premi</b><button class='b' data-a='view' data-v='scambi'>🤝 Scambi e regali tra alunni</button></div></section>${S.mo?motCard():''}<section class='card'><b>I miei kit premio</b> <span class='badge'>${DB.kitMode==='global'?'condivisi tra tutte le classi':'solo di questa classe'}</span><div class='mu'>Pacchetti di premi preparati prima: li dai da qui, dal Kit rapido nella pagina Classe, oppure li colleghi a un quiz.</div><div class='row' style='margin-top:10px'>${whySel()}</div>${L.length?'':`<p class='mu'>Ancora nessun kit: creane uno qui sotto.</p>`}`+L.map(x=>`<div class='qrow'><span><b>${esc(x.name)}</b> <small class='mu'>${x.stars?'⭐'+x.stars+' ':''}${x.lvl?'+'+x.lvl+' liv. ':''}${(x.accs||[]).map(id=>accI(id)).join(' ')} ${x.deco||''}</small></span><span class='row'><select id='kw${x.id}'><option value='all'>tutta la classe</option>${S.kids.map(k=>`<option value='${k.id}'>${esc(k.nick)}</option>`).join('')}</select><button class='b p' data-a='kgive' data-id='${x.id}'>🎁 Dai</button><button class='b' data-a='kedit' data-id='${x.id}'>✏️</button><button class='b' data-a='jsh' data-w='kits' data-id='${x.id}' aria-label='Condividi ${esc(x.name)}'>📤</button><button class='b' data-a='kkdel' data-id='${x.id}'>🗑</button></span></div>`).join('')+`</section><section class='card'><b>${F.id?'Modifica kit':'Nuovo kit'}</b><div class='row' style='margin-top:8px'><input id='kn' placeholder='Nome (es. Premio compiti)'><label>⭐ ${sel('ks',[0,1,2,3,5,10,20].map(n=>[n,n]),0)}</label><label>Livelli ${sel('kl',[0,1,2,3,5,10].map(n=>[n,'+'+n]),0)}</label><label>Decorazione ${sel('kd',[['','nessuna']].concat(DECO.map(e=>[e,e])),'')}</label></div><div style='margin-top:10px'><b>Accessori nel kit</b> <span class='badge'>${F.accs.length} scelti</span> <span class='mu'>(tocca per aggiungere o togliere, quanti ne vuoi)</span></div>${F.accs.length?`<div class='tiles'>${AL.filter(a=>F.accs.includes(a[0])).map(a=>kitB(a,true)).join('')}</div>`:''}<div style='margin-top:10px'>${srcB('kit','Cerca un accessorio per il kit')}</div>${tiles}<div class='row' style='margin-top:12px'><button class='b p' data-a='kadd'>${F.id?'💾 Salva modifiche':'+ Crea kit'}</button>${F.id?`<button class='b' data-a='kcancel'>Annulla modifica</button>`:''}</div></section>`;
}

function miscAct(a,d){const r0=moreAct(a,d);if(r0!=='n')return r0;
 if(a==='fs'){S.fs=!S.fs;try{const p=S.fs?document.documentElement.requestFullscreen():document.fullscreenElement&&document.exitFullscreen();if(p)p.catch(()=>{})}catch(e){}}
 else if(a==='ttog'){const t=S.teachers.find(x=>x.id===d.id);t.show=!t.show}
 else if(a==='tdel')S.teachers=S.teachers.filter(x=>x.id!==d.id);
 else if(a==='tadd'){const n=$('#tn').value.trim();if(!n)return false;S.teachers.push({id:'t'+Date.now(),name:n,ic:$('#tic').value,show:true})}
 else if(a==='aadd'){const n=$('#an1').value.trim();if(!n)return false;const x={id:'a'+Date.now(),title:n,text:$('#an2').value,ic:$('#an3').value,st:$('#an4').value};S.ann.push(x);S.annAct=x.id}
 else if(a==='aon')S.annAct=d.id;
 else if(a==='anoff')S.annAct=null;
 else if(a==='adel'){S.ann=S.ann.filter(x=>x.id!==d.id);if(S.annAct===d.id)S.annAct=null}
 else if(a==='kadd'){const n=($('#kn').value||'').trim();if(!n){note('Dai un nome al kit');return false}const F=S.kf||(S.kf={id:null,accs:[]});const o={name:n,stars:+$('#ks').value,lvl:+$('#kl').value,accs:F.accs.slice(),deco:$('#kd').value};if(F.id){const k=KS().find(x=>x.id===F.id);if(k)Object.assign(k,o)}else KS().push(Object.assign({id:'x'+Date.now()},o));S.kf=null;S.toast='✅ Kit salvato'}
 else if(a==='ktg'){const F=S.kf||(S.kf={id:null,accs:[]}),i=F.accs.indexOf(d.x);if(i<0)F.accs.push(d.x);else F.accs.splice(i,1)}
 else if(a==='kedit'){const k=KS().find(x=>x.id===d.id);if(k){S.kf={id:k.id,accs:(k.accs||[]).slice()};S.drafts['kit:kn']=k.name;S.drafts['kit:ks']=String(k.stars);S.drafts['kit:kl']=String(k.lvl);S.drafts['kit:kd']=k.deco||''}}
 else if(a==='kcancel'){S.kf=null;['kn','ks','kl','kd'].forEach(i=>delete S.drafts['kit:'+i])}
 else if(a==='kkdel'){const L=KS(),i=L.findIndex(x=>x.id===d.id);if(i>=0)L.splice(i,1)}
 else if(a==='kk'){const kt=KS().find(x=>x.id===S.kitSel)||KS()[0];if(!kt){S.toast='Crea prima un kit nella pagina Kit';return}giveR(S.kids.filter(k=>k.id===d.id),kt,S.why);S.toast='🎁 “'+esc(kt.name)+'” a '+esc(nk(d.id))}
 else if(a==='kall'){const kt=KS().find(x=>x.id===S.kitSel)||KS()[0];if(!kt)return false;giveR(S.kids,kt,S.why);S.toast='🎁 “'+esc(kt.name)+'” a tutta la classe'}
 else if(a==='xtog'){const l=d.w==='a'?S.tr.ga:S.tr.gb,i=l.indexOf(d.x);if(i<0)l.push(d.x);else l.splice(i,1)}
 else if(a==='xcl')S.tr={a:'',b:'',ga:[],gb:[]};
 else if(a==='xok'){const A=S.kids.find(k=>k.id===S.tr.a),B=S.kids.find(k=>k.id===S.tr.b);if(!A||!B||A===B)return false;const mv=(f,t,l)=>l.forEach(id=>{f.owned=f.owned.filter(x=>x!==id);Object.keys(f.worn).forEach(c=>{if(f.worn[c]===id)f.worn[c]=null});if(!t.owned.includes(id))t.owned.push(id)});mv(A,B,S.tr.ga);mv(B,A,S.tr.gb);lg('Scambio: '+A.nick+' ⇄ '+B.nick);S.tr.ga=[];S.tr.gb=[];S.toast='🤝 Fatto!'}
 else if(a==='kgive'){const kt=KS().find(x=>x.id===d.id),w=$('#kw'+d.id).value;giveR(w==='all'?S.kids:S.kids.filter(k=>k.id===w),kt,S.why);S.toast='🎁 Kit “'+esc(kt.name)+'” consegnato'}
}

// Finestra nativa: btns = [testo, azione, èAnnulla?]. Senza "annulla" si chiude solo scegliendo.
function dlg(msg,btns,inp){
 const o=document.createElement('dialog'),back=document.activeElement;o.className='mdl';
 o.innerHTML=`<p>${esc(msg)}</p>${inp?`<input id='mtx' aria-label='${esc(msg)}' ${inp.pin?"type='password' inputmode='numeric' maxlength='4' autocomplete='off'":"maxlength='80'"} value='${esc(inp.v||'')}'>`:''}<div class='row'></div>`;
 const run=b=>{const v=inp&&o.querySelector('input').value;o.close();o.remove();if(back&&back.isConnected)back.focus();b[1](v)};
 btns.forEach((b,i)=>{const e=document.createElement('button');e.className='b'+(i?'':' p');e.textContent=b[0];e.onclick=()=>run(b);o.lastElementChild.appendChild(e)});
 o.addEventListener('cancel',e=>{e.preventDefault();const c=btns.find(b=>b[2]);if(c)run(c)});
 o.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='mtx'){e.preventDefault();run(btns[0])}});
 document.body.appendChild(o);o.showModal();
}
const NO=()=>{};
const note=m=>dlg(m,[['OK',NO,1]]),ask=(m,f)=>dlg(m,[['Sì',f],['Annulla',NO,1]]),askText=(m,v,f,pin)=>dlg(m,[['OK',f],['Annulla',NO,1]],{v,pin});
document.addEventListener('input',e=>{if(e.target.id==='srch'){const q=e.target.value.toLowerCase();document.querySelectorAll('.kid,.kc').forEach(c=>{c.style.display=(c.dataset.n||'').includes(q)?'':'none'})}});
let KEEP=true;const SUB=['add','tadd','aadd','eadd','kadd','qadd','qsave','qcancel','qnew','qedit','view','imp','reset','cimp','cnew','jgs','jged','jva','jaa','jqn','jct','zasg','jkadd','jks'];
const lg=x=>{S.log=S.log||[];S.log.unshift({t:Date.now(),x:x});if(S.log.length>300)S.log.length=300};
function sortedKids(){const a=S.kids.slice();if(S.sort==='az')a.sort((x,y)=>x.nick.localeCompare(y.nick,'it'));else if(S.sort==='lv')a.sort((x,y)=>y.lv-x.lv);else if(S.sort==='st')a.sort((x,y)=>y.stars-x.stars);return a}
function useClass(id){const c=DB.list.find(x=>x.id===id);if(!c)return;const v=S.view;c.state=fix(c.state);S=c.state;DB.cur=id;S.view=v||'classe';UNDO.length=0}
function doLock(){const go=()=>{DB.pub=true;S.tm=false;render()};if(DB.pin)go();else askText('Scegli un PIN di 4 cifre (ti servirà per sbloccare)','',v=>{if(/^\d{4}$/.test(v)){DB.pin=v;go()}else note('Il PIN deve avere 4 cifre')},1)}
function classi(){
 const cur=DB.cur,o=DB.list.filter(c=>c.id!==cur).map(c=>[c.id,c.name]);
 return (typeof cloudCard==='function'?cloudCard():'')+`<section class='card'><b>Le mie classi</b><div class='mu'>Ogni classe ha i suoi alunni, quiz, kit, eventi e annunci. Qui sotto puoi copiare contenuti da una classe all’altra.</div>`+DB.list.map(c=>`<div class='qrow'><span><b>${esc(c.name)}</b>${c.id===cur?' ✔ aperta':''}${c.cid?` <span class='badge'>☁ ${({owner:'tua',editor:'può modificare',viewer:'solo lettura'})[c.role]||''}</span>`:''} <small class='mu'>${c.state.kids.length} alunni · ${c.state.quiz.length} quiz · ${c.state.kits.length} kit</small></span><span class='row'>${c.id===cur?'':`<button class='b p' data-a='copen' data-id='${c.id}'>Apri</button>`}${c.cid&&c.role==='viewer'?'':`<button class='b' data-a='cren' data-id='${c.id}'>✏️ Nome</button>`}<button class='b' data-a='cdup' data-id='${c.id}' data-k='1'>⧉ Duplica</button><button class='b' data-a='cdup' data-id='${c.id}' data-k='0'>⧉ Senza alunni</button><button class='b' data-a='cdel' data-id='${c.id}' aria-label='Elimina ${esc(c.name)}'>🗑</button></span></div>${typeof cloudRow==='function'?cloudRow(c):''}`).join('')+`<div class='row' style='margin-top:10px'><input id='cln' placeholder='Nome della nuova classe (es. 3B)'><button class='b p' data-a='cnew'>+ Nuova classe</button></div></section>`
 +(o.length?`<section class='card'><b>Copia nella classe aperta</b><div class='mu'>Da un’altra classe a questa. Si aggiunge, non si cancella nulla.</div><div class='row' style='margin-top:8px'>${sel('csrc',o,o[0][0])}<button class='b' data-a='ccp' data-w='kits'>Kit</button><button class='b' data-a='ccp' data-w='quiz'>Quiz</button><button class='b' data-a='ccp' data-w='ev'>Eventi</button><button class='b' data-a='ccp' data-w='ann'>Annunci</button><button class='b' data-a='ccp' data-w='dx'>Decorazioni</button></div></section>`:'')
 +`<section class='card'><b>Kit premio: condivisi o per classe</b><div class='mu'>Ora i kit sono <b>${DB.kitMode==='global'?'condivisi tra tutte le classi':'diversi per ogni classe'}</b>. Con “condivisi” un kit creato in una classe c’è in tutte. Con “per classe” ogni classe ha i suoi e puoi copiarli da una all’altra (sezione sopra). Cambiando non perdi nulla.</div><div class='row' style='margin-top:8px'><button class='b ${DB.kitMode!=='global'?'p':''}' data-a='ckm' data-m='class'>Diversi per classe</button><button class='b ${DB.kitMode==='global'?'p':''}' data-a='ckm' data-m='global'>Condivisi tra tutte</button></div></section>
<section class='card'><b>📤 Manda una copia ai colleghi</b><div class='mu'>Scegli cosa mandare dalla classe aperta, poi scrivi una o più email Google. Puoi anche usare un codice o un file. Per un solo quiz, kit, evento o annuncio usa il pulsante 📤 accanto al suo nome.</div><div class='row' id='expc' style='margin-top:8px'>${Object.keys(PK).map(k=>`<button class='b' data-a='jsh' data-w='${k}'>${PK[k][0]}</button>`).join('')}<button class='b' data-a='jsh' data-w='classe'>La classe intera</button></div>${outbox()}<div style='margin-top:14px'><b>Importa un codice o un file</b></div><textarea id='impx' rows='3' placeholder='Incolla qui il codice ricevuto, oppure scegli un file…'></textarea><div class='row' style='margin-top:6px'><input type='file' id='impf' accept='.json,application/json'><button class='b p' data-a='cimp'>Importa</button></div><div class='row' style='margin-top:12px'><button class='b' data-a='bk'>💾 Backup di tutta l’app</button><button class='b ted' data-a='cdemo'>Aggiungi 25 alunni di prova</button></div></section>
<section class='card'><b>Modalità pubblica</b><div class='mu'>Con il pulsante “🔒 Mostra alla classe” in alto nascondi livelli e comandi, utile quando la LIM è vista da tutti. Per sbloccare serve il PIN.</div><div class='row' style='margin-top:8px'><button class='b' data-a='cpin'>${DB.pin?'Cambia PIN':'Imposta PIN'}</button></div></section>`;
}
function clsAct(a,d){
 if(typeof cloudAct==='function'){const r=cloudAct(a,d);if(r!=='n')return r}
 if(a==='copen')useClass(d.id);
 else if(a==='cnew'){const n=($('#cln').value||'').trim();if(!n)return false;DB.list.push({id:'c'+Date.now(),name:n,state:mk()})}
 else if(a==='cren'){const c=DB.list.find(x=>x.id===d.id);askText('Nuovo nome della classe',c.name,v=>{if(v.trim()){c.name=v.trim();render()}})}
 else if(a==='cdup'){const c=DB.list.find(x=>x.id===d.id),n=JSON.parse(JSON.stringify(c.state));if(d.k==='0'){n.kids=[];n.tr={a:'',b:'',ga:[],gb:[]};n.log=[];n.last=null}DB.list.push({id:'c'+Date.now(),name:c.name+' (copia)',state:n})}
 else if(a==='cdel'){if(DB.list.length<2){note('Deve restare almeno una classe');return false}ask('Eliminare la classe e tutti i suoi dati?',()=>{DB.list=DB.list.filter(x=>x.id!==d.id);if(DB.cur===d.id)useClass(DB.list[0].id);render()})}
 else if(a==='ccp'){
  const src=DB.list.find(x=>x.id===$('#csrc').value);if(!src)return false;const s=src.state;if(d.w==='kits'&&DB.kitMode==='global'){note('I kit sono già condivisi tra tutte le classi');return false}
  const nid=o=>Object.assign(JSON.parse(JSON.stringify(o)),{id:(o.id||'x')[0]+Date.now()+Math.floor(Math.random()*1e4)});let nn=0;
  if(d.w==='dx')s.dx.forEach(e=>{if(!S.dx.includes(e)){S.dx.push(e);nn++}});
  else if(d.w==='kits')s.kits.forEach(k=>{if(addKit(k))nn++});
  else s[d.w].forEach(o=>{S[d.w].push(nid(o));nn++});
  S.toast=nn?'✅ Copiati '+nn+' elementi nella classe aperta':'Niente da copiare: c’è già tutto';
 }
 else if(a==='ckm')setKitMode(d.m);
 else if(a==='cimp'){const v=$('#impx').value.trim();if(!v){note('Incolla prima un codice o scegli un file');return false}return importPack(v)}
 else if(a==='cdemo'){const nm=['Aria','Bea','Carlo','Dario','Elia','Fabio','Gina','Hugo','Ines','Jacopo','Kira','Lia','Mario','Nina','Otto','Pia','Quirino','Rita','Sara','Tito','Uma','Vito','Zeno','Yara','Ugo'];nm.forEach((n,i)=>{if(!S.kids.some(k=>k.nick===n))S.kids.push({id:'t'+Date.now()+i,nick:n,sp:spRnd(),lv:1+(i*11)%60,stars:i%9,owned:[],worn:{},off:{}})});S.toast='25 alunni di prova aggiunti'}
 else if(a==='cpin')askText('Nuovo PIN (4 cifre)','',v=>{if(/^\d{4}$/.test(v)){DB.pin=v;render()}else note('Il PIN deve avere 4 cifre')},1);
}
function moreAct(a,d){
 if(a[0]==='c')return clsAct(a,d);
 if(a==='psel'){S.selmode=!S.selmode;S.msel=[];S.selx=false;if(matchMedia('(max-width:760px)').matches)setTimeout(()=>{const e=$(S.selmode?'#grps, .grid':'#bar');if(e)e.scrollIntoView()})}
 else if(a==='pmore')S.selx=!S.selx;
 else if(a==='ptog'){if(DB.pub)return;S.selmode=true;const i=S.msel.indexOf(d.id);if(i<0)S.msel.push(d.id);else S.msel.splice(i,1)}
 else if(a==='pall')S.msel=S.kids.filter(k=>!away(k)).map(k=>k.id);
 else if(a==='pnone')S.msel=[];
 else if(a==='pst'||a==='plv'){const n=+d.n;S.kids.filter(k=>S.msel.includes(k.id)).forEach(k=>{if(a==='pst')addSt(k,n,S.why);else k.lv=Math.max(1,k.lv+n)});lg(S.msel.length+' alunni: '+(n>0?'+':'')+n+(a==='pst'?' ⭐':' liv.')+whyS(n))}
 else if(a==='pkit'){const kt=KS().find(x=>x.id===S.kitSel)||KS()[0];if(!kt){S.toast='Crea prima un kit nella pagina Kit';return}giveR(S.kids.filter(k=>S.msel.includes(k.id)),kt,S.why);S.toast='🎁 “'+esc(kt.name)+'” a '+S.msel.length+' alunni'}
 else if(a==='pexs'){const ks=S.kids.filter(k=>S.msel.includes(k.id)),all=ks.length&&ks.every(k=>k.ex);ks.forEach(k=>k.ex=!all);lg(ks.length+' alunni: '+(all?'riammessi ai premi':'esclusi dai premi'))}
 else if(a==='pex'){const k=S.kids.find(x=>x.id===d.id);k.ex=!k.ex;lg(k.nick+(k.ex?' escluso dai premi':' riammesso ai premi'))}
 else if(a==='omv'){const i=S.kids.findIndex(x=>x.id===d.id),j=i+ +d.d;if(j>=0&&j<S.kids.length){const t=S.kids[i];S.kids[i]=S.kids[j];S.kids[j]=t}}
 else return 'n';
}
function guida(){
 const G=[['Come iniziare','1) Pagina Classi: dai un nome alla classe. 2) Pagina Classe: scrivi un nickname e premi “Aggiungi”: si apre l’uovo e nasce l’animaletto. Con “📋 Aggiungi un elenco” inserisci tutta la classe in una volta. 3) Dai stelle e livelli ai bambini che si impegnano. 4) Nell’Isola guarda tutti insieme sulla LIM. 5) Crea un quiz e un kit di premi.'],
 ['Classe','Qui vedi tutti gli animaletti. Dai o togli livelli e stelle, dai un kit con 🎁, apri “•••” per vedere la scheda, cambiare nickname, segnare un’assenza, escludere un alunno dai premi o eliminarlo, ordina (nome, livello, stelle o a mano con ◀ ▶) e cerca per nome. Con “Seleziona più alunni” ne premi tanti insieme, oppure li elimini dalla classe. “Annulla” torna indietro; “Cronologia” elenca le ultime azioni.'],
 ['Isola','È il posto comune. Toccando un animale compare il suo nome. L’isola cresce con il numero di alunni e si può ingrandire e girare; decidi tu se permetterlo anche sulla LIM. Il tuo personaggio si personalizza con “🎨 Personalizza”, può essere visibile o nascosto e decidi tu se cammina per l’isola o sta fermo. Puoi creare un traguardo da raggiungere tutti insieme. Qui crei eventi (cambiano tema e regalano cose), annunci (solo messaggi, senza premi), decorazioni e puoi attivare lo schermo intero per la LIM.'],
 ['Scheda dell’alunno','In “••• → 📋 Scheda” trovi tutto di un alunno: stelle giorno per giorno e per cosa le ha ricevute, compiti, ultime azioni, i tuoi appunti privati, il cambio di animale o di nickname e lo spostamento in un’altra classe.'],
 ['Assenze, gruppi e motivi','Chi è segnato “🏠 Assente oggi” non riceve i premi dati alla classe; domani torna presente da solo. Con “Seleziona più alunni” crei gruppi, a mano o a caso, e poi li premi con un tocco. Se scegli un “Motivo del premio”, resta scritto nella cronologia, nella scheda e nel Riepilogo. Con “✏️ I tuoi motivi” aggiungi i tuoi agli 8 già pronti.'],
 ['Timer','Nella pagina Isola avvii un conto alla rovescia grande, visibile in ogni pagina e a schermo intero.'],
 ['Catalogo',SPN.length+' animali e creature e '+AL.length+' accessori in 3D: cercali per nome, filtrali per tipo e rarità e provali su qualsiasi animale prima di regalarli. Trascina l’animale per girarlo da ogni lato; con due dita, o con il tasto destro del mouse, lo avvicini e lo sposti.'],
 ['Modelli, prezzi e rarità','Nel Catalogo premi “✏️ Decidi modelli, prezzi e rarità”. In “🐾 Animali” scegli quali modelli possono avere gli alunni di questa classe. Per ogni accessorio scegli quanto costa, la rarità e se gli alunni possono comprarlo. Gli oggetti tolti dal negozio restano tuoi da regalare, per esempio negli eventi. Puoi applicare le stesse scelte ad altre classi o a tutte.'],
 ['Accesso alunni','Nella pagina Alunni crei una tessera per ogni bambino, con un QR e un codice: niente email, niente password. Con la tessera l’alunno vede solo il suo animale, compra e indossa cosmetici con le sue stelle, guarda l’isola e svolge i compiti che assegni tu. Non può cambiare animale, stelle o livello, e non vede quelli degli altri. Decidi tu cosa può fare e puoi chiudere l’accesso in ogni momento.'],
 ['Livelli e aure','Il livello lo decidi solo tu. Ogni 5 livelli cambia il materiale dell’aura (40 scalini, fino al livello 200). Il nome del materiale lo vedi solo tu. Puoi nascondere tutte le aure dall’Isola.'],
 ['Stelle e accessori','Le stelle ⭐ sono la moneta: i bambini comprano accessori nell’armadio. In “modalità maestro” puoi regalare e togliere ogni accessorio e cambiare animale.'],
 ['Quiz in classe e compiti','I “Quiz in classe” si giocano tutti insieme alla LIM. I “Compiti” li svolge ognuno da solo: un questionario, uno dei tuoi quiz (pulsante “📝 Dai come compito”), un video di YouTube da vedere tutto o un’attività da fare lontano dallo schermo. Nel Riepilogo vedi com’è andata e quali domande sono state più difficili.'],
 ['Creare quiz e compiti con una IA','<b>A cosa serve.</b> Una intelligenza artificiale può scrivere per te le domande di un quiz, un questionario per casa, idee di attività o ricerche di video, su qualsiasi argomento. Va bene quella che usi già: ChatGPT, Gemini, Claude, Copilot o un’altra, anche gratuita. Il sito non è collegato a nessuna: tu copi e incolli.</p><ol><li>Apri <b>Quiz in classe</b> (per giocare tutti insieme) o <b>Compiti</b> (per far lavorare ognuno da solo) e premi <b>“Comincia”</b> nel riquadro ✨.</li><li>Scrivi l’argomento, oppure incolla un testo da cui ricavare le domande. Scegli la classe, quante domande, la difficoltà e i tipi di domanda. In “Altre richieste” puoi aggiungere ciò che vuoi: “in inglese”, “frasi molto brevi”, “solo sulle tabelline del 7 e dell’8”.</li><li>Premi <b>“📋 Copia il prompt”</b>. Il prompt è la richiesta completa per la IA: dice anche in che forma scrivere la risposta.</li><li>Apri la tua IA, incolla il prompt e invialo.</li><li>Quando ha finito, copia <b>tutta</b> la risposta (spesso c’è un pulsante “Copia”), torna qui, incollala nel punto 3 e premi <b>“Controlla la risposta”</b>.</li><li>Leggi le domande con le risposte giuste segnate. Togli con ✕ quelle che non ti convincono e premi <b>“Salva”</b>.</li></ol><p><b>Se qualcosa non va.</b> Il sito dice quale domanda è sbagliata e perché. Premi “Copia la richiesta di correzione”, incollala nella stessa chat della IA e riporta qui la nuova risposta. Oppure correggi tu il testo incollato.</p><p><b>Due regole importanti.</b> Le IA sbagliano: controlla sempre le risposte prima di usarle. E non scrivere nella IA nomi o altri dati dei bambini. Le domande con una foto o con un punto da toccare si aggiungono a mano, con “Modifica”.'],
 ['Musica e suoni','Il pulsante 🎵 in alto apre le canzoncine, il volume e i versi degli animali. La musica parte solo se la scegli tu.'],
 ['Tipi di domanda','Dieci tipi di domanda: scelta multipla, scelta con immagini, più risposte giuste, vero/falso, numero (con tolleranza), risposta scritta o completa la frase, riordina, abbina le coppie, tocca il punto sull’immagine, a voce. Ogni domanda può avere una foto, un tempo limite, un suggerimento e una spiegazione. “Di classe”: risponde tutta la classe e il programma controlla. “Individuale”: tu segni chi ha risposto giusto. La ricompensa può combinare stelle, livelli, accessorio, decorazione e un kit.'],
 ['Account e condivisione tra docenti','Nella pagina Classi puoi accedere con Google, salvare una classe nel cloud e condividerla con uno o più docenti insieme, scrivendo le loro email e scegliendo il ruolo: può modificare o solo lettura. Le classi nel cloud si aggiornano da sole su tutti i dispositivi. Senza account tutto resta sul tuo computer.'],
 ['Kit','Pacchetti di premi preparati prima. Si danno dalla pagina Kit, dal Kit rapido in Classe o si allegano a un quiz.'],
 ['Scambi','Dalla pagina Kit scambi o regali accessori tra due alunni; se lo scambio è molto sbilanciato compare un avviso. Se vuoi, nella pagina Alunni accendi “Scambi tra compagni”: allora si propongono scambi da soli, dalla loro pagina, un oggetto per uno. Vale solo se l’altro accetta, gli scambi troppo sbilanciati sono bloccati e quelli fatti li leggi nella cronologia.'],
 ['Classi','Puoi avere più classi, rinominarle, duplicarle (anche senza alunni) e copiare kit, quiz, eventi, annunci e decorazioni dall’una all’altra.'],
 ['Modalità pubblica','Il pulsante “🔒 Mostra alla classe” in alto nasconde livelli, stelle, comandi del maestro e le pagine Quiz e Guida: restano Classe, Isola e Catalogo. Per giocare un quiz alla LIM sblocca e aprilo dalla pagina “Quiz in classe”. Si sblocca con il PIN (4 cifre). Usala quando la LIM è vista dai bambini.'],
 ['Vista compatta','Nella pagina Classe scegli “Vista: Tutti (compatta)” per vedere tutti gli alunni insieme, solo avatar e nome. Toccando un avatar lo selezioni: poi usi la selezione multipla (anche per togliere stelle o livelli, o per escludere).'],
 ['Eventi e premi','Un evento può cambiare l’isola. Scegli tu se e quando dare il premio: all’avvio, alla fine, a mano con “Consegna ora” oppure nessun premio.'],
 ['Mandare una copia ai colleghi','Con il pulsante 📤 mandi un quiz, un questionario, un kit, un evento, un annuncio, le scelte del catalogo o una classe intera. Scrivi l’email Google di una o più persone: ognuna riceve la sua copia, la trova in alto sul sito quando accede e decide se accettarla. Il sito non manda email, quindi avvisale tu: c’è un messaggio già pronto. Se preferisci puoi copiare un codice o scaricare un file; chi lo riceve usa “Importa” nella pagina Classi. Per lavorare insieme sulla stessa classe, invece, usa “Condivisione”.'],
 ['Annulla','“Annulla” torna indietro fino a 30 azioni (stelle, livelli, premi, scambi, quiz…).'],
 ['Privacy','Vedi la pagina Privacy: usa solo nickname, fai backup, puoi cancellare tutto.'],
 ['Salvataggio','Senza account i dati restano nel browser di questo computer: fai ogni tanto un “Backup” dalla pagina Classi. Con l’account, le classi salvate nel cloud ☁ si aggiornano da sole su tutti i tuoi dispositivi.']];
 return `<section class='card ctr'><h2>Guida</h2><p>È la prima volta? La guida passo passo ti mostra ogni pagina e ogni pulsante, una cosa alla volta, su una classe di prova. Le tue classi non cambiano.</p><button class='b p big1 tpriv' data-a='jtour'>▶ Inizia la guida passo passo</button></section><section class='card ctr tpriv'><b>Hai un’idea o qualcosa non funziona?</b><p>Il tuo messaggio arriva direttamente a chi crea il sito.</p><button class='b' data-a='jfb'>✉️ Scrivi un feedback</button></section><section class='card'><b>Guida rapida</b><div class='mu'>Cosa si fa in ogni pagina. Tocca un titolo per aprirlo.</div></section>`+G.map((x,i)=>`<details class='card' ${i===0?'open':''}><summary><b>${x[0]}</b></summary><p>${x[1]}</p></details>`).join('');
}
const UNDO=[];
const MUT=['st','lv','kk','kall','kgive','pst','plv','pkit','pex','pexs','omv','xok','rnd','buy','wear','rev','nud','egive','estart','estop','qnext','kdel','add','cdemo'],EDIT=MUT.concat('demo','imp','reset','cimp','ccp','dx','sps','qdemo','zon','zopt','zmk','znew','zoff','zasg','zdel','zredo','jgs','jged','jgn','jgoff','jgok','jlim','jksp','jkset','jkoff','jkadd','jkn','jka','jkas','jkgs','jkgr','jkdl','jkm','jph','jpv','jpr','jpc','jped','jme','jwk','jlk','jlw','jlr','jva','jaa','jpay','jias','jkma','jkmd');
const snap=()=>JSON.stringify({kids:S.kids,dx:S.dx,ev:S.ev,act:S.act,days:S.days,goal:S.goal});
function pushU(){UNDO.push(snap());if(UNDO.length>30)UNDO.shift()}
function dl(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove()}
let AC=null;
function tone(f,d,dl_){if(!DB.snd||typeof window==='undefined')return;setTimeout(()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;o.connect(g);g.connect(AC.destination);g.gain.setValueAtTime(.07,AC.currentTime);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.start();o.stop(AC.currentTime+d)}catch(e){}},dl_||0)}
function snd(a,d){const P=S.play,pos=!d||d.n===undefined||+d.n>0;
 if((a==='st'||a==='pst')&&pos)tone(660,.15);else if((a==='lv'||a==='plv')&&pos){tone(520,.12);tone(780,.18,120)}
 else if(['kk','kall','kgive','pkit','egive'].includes(a)){tone(523,.12);tone(659,.12,110);tone(784,.2,220)}
 else if(a==='add'){tone(400,.1);tone(600,.1,90);tone(900,.2,180)}
 else if((a==='qans'||a==='qnum')&&P){if(P.last){tone(660,.12);tone(880,.2,100)}else tone(200,.25)}
 else if(a==='qnext'&&P&&P.ph==='end'&&P.gift)[523,659,784,1047].forEach((f,i)=>tone(f,.2,i*120))}
function setKitMode(m){
 if(m==='global'){const all=[],seen={};DB.list.forEach(c=>c.state.kits.forEach(k=>{const s=sigK(k);if(!seen[s]){seen[s]=1;all.push(k)}}));DB.gkits=all}
 else DB.list.forEach(c=>c.state.kits=JSON.parse(JSON.stringify(DB.gkits||[])));
 DB.kitMode=m;S=DB.list.find(c=>c.id===DB.cur).state;S.toast=m==='global'?'Kit ora condivisi tra tutte le classi':'Kit ora diversi per classe (ognuna ha una copia)';
}
function evGive(e){
 if(e.given||e.gm==='none')return;
 lg('Evento “'+e.name+'”: regali');
 S.kids.filter(k=>!out(k)).forEach(k=>{addSt(k,e.stars);k.lv+=e.lv;if(e.acc&&!k.owned.includes(e.acc))k.owned.push(e.acc)});
 e.given=true;S.toast='🎁 Regali dell’evento “'+esc(e.name)+'” consegnati';
}
function gridHTML(){
 const n=S.kids.length;
 if(S.vm==='compact'||S.selmode){const px=n<=12?54:n<=24?44:n<=36?36:30;return `<section class='grid cmp' style='--w:${Math.round(px*2.3)}px'>${sortedKids().map(k=>`<article class='kc ${S.msel.includes(k.id)?'sel':''}' data-n='${esc(k.nick.toLowerCase())}' ${DB.pub?'':`data-a='ptog' data-id='${k.id}'`}><div>${pet(k,px,'c')}</div><b>${esc(k.nick)}${k.ex&&!DB.pub?' 🚫':''}${away(k)&&!DB.pub?' 🏠':''}</b></article>`).join('')}</section>`}
 return `<section class='grid'>${sortedKids().map(card).join('')}</section>`;
}
const SCENE=`<svg class='scn' viewBox='0 0 1000 600' preserveAspectRatio='none' aria-hidden='true'><defs><linearGradient id='gs' x1='0' y1='0' x2='0' y2='1'><stop offset='0' style='stop-color:var(--sk1)'/><stop offset='1' style='stop-color:var(--sk2)'/></linearGradient><linearGradient id='gw' x1='0' y1='0' x2='0' y2='1'><stop offset='0' style='stop-color:var(--se1)'/><stop offset='1' style='stop-color:var(--se2)'/></linearGradient><radialGradient id='gg' cx='.5' cy='.3' r='.75'><stop offset='0' style='stop-color:var(--gr1)'/><stop offset='1' style='stop-color:var(--gr2)'/></radialGradient></defs><rect width='1000' height='600' fill='url(#gs)'/><g class='stars'>${Array.from({length:22},(_,i)=>`<ellipse cx='${(i*211)%980+10}' cy='${(i*67)%150+12}' rx='1.6' ry='2.6' fill='#fff'/>`).join('')}</g><path d='M0 176Q90 92 215 150T450 146T700 128T1000 150V232H0Z' style='fill:var(--hill)'/><path d='M0 196Q150 140 300 182T610 178T860 166T1000 188V236H0Z' style='fill:var(--hill2)'/><g class='cl' fill='#fff' opacity='.9'><path d='M120 88a24 24 0 0 1 24-24 34 34 0 0 1 64-8 26 26 0 0 1 38 14 19 19 0 0 1 8 36H138a18 18 0 0 1-18-18Z'/><path d='M560 108a18 18 0 0 1 18-18 28 28 0 0 1 52-6 21 21 0 0 1 32 12 15 15 0 0 1 4 28H574a16 16 0 0 1-14-16Z' opacity='.8'/></g><rect y='190' width='1000' height='410' fill='url(#gw)'/><g stroke='#fff' stroke-opacity='.4' stroke-width='3' stroke-linecap='round' fill='none'><path d='M30 560q15-9 30 0t30 0'/><path d='M880 575q15-9 30 0t30 0'/><path d='M70 226q15-7 30 0t30 0'/><path d='M860 232q15-7 30 0t30 0'/><path d='M470 212q15-7 30 0t30 0'/></g><ellipse cx='500' cy='410' rx='496' ry='190' fill='#fff' opacity='.28'/><ellipse cx='500' cy='408' rx='487' ry='183' fill='#fff' opacity='.4'/><ellipse cx='500' cy='408' rx='478' ry='176' style='fill:var(--cliff)'/><ellipse cx='500' cy='396' rx='478' ry='174' style='fill:var(--sand)'/><ellipse cx='500' cy='385' rx='446' ry='154' fill='#000' opacity='.09'/><ellipse cx='500' cy='379' rx='446' ry='154' fill='url(#gg)'/><path d='M110 430Q300 372 470 430T890 400' stroke='var(--sand)' stroke-width='24' fill='none' stroke-linecap='round' opacity='.85'/><ellipse cx='700' cy='462' rx='104' ry='32' style='fill:var(--sand)'/><ellipse cx='700' cy='460' rx='94' ry='26' style='fill:var(--pond)'/><path d='M640 456q14-6 28 0t28 0M700 468q12-5 24 0t24 0' stroke='#fff' stroke-width='3' stroke-linecap='round' fill='none' opacity='.6'/><g stroke='var(--tree)' stroke-width='3' stroke-linecap='round' fill='none' opacity='.65'><path d='M290 370q-5-9-8-11m8 11q0-10 0-14m0 14q5-9 8-11'/><path d='M540 295q-5-9-8-11m8 11q0-10 0-14m0 14q5-9 8-11'/><path d='M430 470q-5-9-8-11m8 11q0-10 0-14m0 14q5-9 8-11'/><path d='M720 385q-5-9-8-11m8 11q0-10 0-14m0 14q5-9 8-11'/><path d='M890 420q-5-9-8-11m8 11q0-10 0-14m0 14q5-9 8-11'/><path d='M150 370q-5-9-8-11m8 11q0-10 0-14m0 14q5-9 8-11'/><path d='M620 480q-5-9-8-11m8 11q0-10 0-14m0 14q5-9 8-11'/><path d='M380 410q-5-9-8-11m8 11q0-10 0-14m0 14q5-9 8-11'/></g><g transform='translate(235 330)'><g fill='#fff'><circle cx='-4' r='3.6'/><circle cx='4' r='3.6'/><circle cy='-4' r='3.6'/><circle cy='4' r='3.6'/></g><circle r='2.6' fill='#f0a020'/></g><g transform='translate(395 300)'><g fill='#ffd95e'><circle cx='-4' r='3.6'/><circle cx='4' r='3.6'/><circle cy='-4' r='3.6'/><circle cy='4' r='3.6'/></g><circle r='2.6' fill='#f0a020'/></g><g transform='translate(590 318)'><g fill='#fff'><circle cx='-4' r='3.6'/><circle cx='4' r='3.6'/><circle cy='-4' r='3.6'/><circle cy='4' r='3.6'/></g><circle r='2.6' fill='#f0a020'/></g><g transform='translate(655 345)'><g fill='#ff9ec4'><circle cx='-4' r='3.6'/><circle cx='4' r='3.6'/><circle cy='-4' r='3.6'/><circle cy='4' r='3.6'/></g><circle r='2.6' fill='#f0a020'/></g><g transform='translate(205 425)'><g fill='#ff9ec4'><circle cx='-4' r='3.6'/><circle cx='4' r='3.6'/><circle cy='-4' r='3.6'/><circle cy='4' r='3.6'/></g><circle r='2.6' fill='#f0a020'/></g><g transform='translate(330 500)'><g fill='#fff'><circle cx='-4' r='3.6'/><circle cx='4' r='3.6'/><circle cy='-4' r='3.6'/><circle cy='4' r='3.6'/></g><circle r='2.6' fill='#f0a020'/></g><g transform='translate(585 520)'><g fill='#ffd95e'><circle cx='-4' r='3.6'/><circle cx='4' r='3.6'/><circle cy='-4' r='3.6'/><circle cy='4' r='3.6'/></g><circle r='2.6' fill='#f0a020'/></g><g transform='translate(830 385)'><g fill='#fff'><circle cx='-4' r='3.6'/><circle cx='4' r='3.6'/><circle cy='-4' r='3.6'/><circle cy='4' r='3.6'/></g><circle r='2.6' fill='#f0a020'/></g><g transform='translate(460 350)'><g fill='#ff9ec4'><circle cx='-4' r='3.6'/><circle cx='4' r='3.6'/><circle cy='-4' r='3.6'/><circle cy='4' r='3.6'/></g><circle r='2.6' fill='#f0a020'/></g><g transform='translate(790 330)'><g fill='#ffd95e'><circle cx='-4' r='3.6'/><circle cx='4' r='3.6'/><circle cy='-4' r='3.6'/><circle cy='4' r='3.6'/></g><circle r='2.6' fill='#f0a020'/></g><g transform='translate(150 292) scale(0.95)'><ellipse cx='4' cy='40' rx='34' ry='8' fill='#000' opacity='.14'/><path d='M-6 40Q-3 12-5 0H6Q4 14 8 40Z' fill='#8a5c37'/><g style='fill:var(--tree)'><circle cx='-20' cy='-6' r='23'/><circle cx='21' cy='-6' r='22'/><circle cy='-24' r='29'/></g><g style='fill:var(--tree2)'><circle cx='-9' cy='-31' r='15'/><circle cx='-25' cy='-12' r='9'/><circle cx='17' cy='-13' r='9'/></g></g><g transform='translate(265 252) scale(0.8)'><ellipse cx='4' cy='40' rx='34' ry='8' fill='#000' opacity='.14'/><path d='M-6 40Q-3 12-5 0H6Q4 14 8 40Z' fill='#8a5c37'/><g style='fill:var(--tree)'><circle cx='-20' cy='-6' r='23'/><circle cx='21' cy='-6' r='22'/><circle cy='-24' r='29'/></g><g style='fill:var(--tree2)'><circle cx='-9' cy='-31' r='15'/><circle cx='-25' cy='-12' r='9'/><circle cx='17' cy='-13' r='9'/></g></g><g transform='translate(735 246) scale(0.78)'><ellipse cx='4' cy='40' rx='34' ry='8' fill='#000' opacity='.14'/><path d='M-6 40Q-3 12-5 0H6Q4 14 8 40Z' fill='#8a5c37'/><g style='fill:var(--tree)'><circle cx='-20' cy='-6' r='23'/><circle cx='21' cy='-6' r='22'/><circle cy='-24' r='29'/></g><g style='fill:var(--tree2)'><circle cx='-9' cy='-31' r='15'/><circle cx='-25' cy='-12' r='9'/><circle cx='17' cy='-13' r='9'/></g></g><g transform='translate(855 284) scale(1)'><ellipse cx='4' cy='40' rx='34' ry='8' fill='#000' opacity='.14'/><path d='M-6 40Q-3 12-5 0H6Q4 14 8 40Z' fill='#8a5c37'/><g style='fill:var(--tree)'><circle cx='-20' cy='-6' r='23'/><circle cx='21' cy='-6' r='22'/><circle cy='-24' r='29'/></g><g style='fill:var(--tree2)'><circle cx='-9' cy='-31' r='15'/><circle cx='-25' cy='-12' r='9'/><circle cx='17' cy='-13' r='9'/></g></g><g transform='translate(905 330) scale(0.7)'><ellipse cx='4' cy='40' rx='34' ry='8' fill='#000' opacity='.14'/><path d='M-6 40Q-3 12-5 0H6Q4 14 8 40Z' fill='#8a5c37'/><g style='fill:var(--tree)'><circle cx='-20' cy='-6' r='23'/><circle cx='21' cy='-6' r='22'/><circle cy='-24' r='29'/></g><g style='fill:var(--tree2)'><circle cx='-9' cy='-31' r='15'/><circle cx='-25' cy='-12' r='9'/><circle cx='17' cy='-13' r='9'/></g></g></svg>`;
function legal(){
 const L=[['In breve','Senza account tutto resta <b>solo nella memoria del tuo browser</b> e non viene inviato a nessun server. Se accedi con Google, le classi che salvi nel cloud vengono conservate online (vedi “Account, cloud e condivisione”). Il sito non imposta cookie e non usa tracciamento o statistiche. Nelle pagine degli alunni e alla LIM non ci sono mai annunci. In fondo ad alcune pagine del docente ci sono annunci del sito stesso; in futuro potranno esserci anche quelli di Google, solo dopo aver chiesto il consenso. Il browser usa la sua memoria locale solo per ricordare i tuoi dati e l’accesso (uso tecnico necessario al funzionamento).'],
 ['Quali dati contiene','Nickname di fantasia degli alunni, livelli, stelle e loro motivo, accessori, gruppo, ultima assenza segnata, i tuoi appunti, quiz e testi che scrivi. <b>Non inserire cognomi, foto, voci, date di nascita o altri dati personali dei bambini.</b> Il programma rifiuta i nickname con spazi per ricordartelo.'],
 ['Chi è responsabile','Il docente e/o la scuola decidono se e come usare lo strumento con gli alunni e sono responsabili di ciò che inseriscono. Prima di usarlo in classe verifica le regole della tua scuola (dirigente scolastico, responsabile della protezione dei dati) e se occorre informare le famiglie. Chi fornisce il sito e come contattarlo è scritto nell’<a href="privacy.html">Informativa privacy</a>.'],
 ['I tuoi diritti sui dati','Puoi in ogni momento <b>esportare</b> tutto (pulsante “Backup” qui sotto o nella pagina Classi) e <b>cancellare</b> tutto (pulsante qui sotto). Ogni classe si elimina anche singolarmente.'],
 ['Sicurezza e limiti','I dati nel browser non sono cifrati. Il PIN della modalità pubblica serve a evitare tocchi dei bambini, <b>non</b> protegge da chi ha accesso al computer: usa un profilo del computer protetto e fai backup regolari.'],
 ['Termini d’uso','Strumento gratuito a uso didattico. L’abbonamento facoltativo toglie solo annunci e inviti a sostenere il sito, si gestisce su Buy Me a Coffee e dà 14 giorni per ripensarci: le regole complete sono nei <a href="termini.html">Termini d’uso</a>. È fornito “così com’è”, senza garanzie: il fornitore non risponde di perdite di dati o di usi impropri. I contenuti che crei restano tuoi. Non inserire materiale protetto dal diritto d’autore di altri (testi, immagini, domande copiate da libri) senza permesso: se condividi un pacchetto con altri docenti dichiari di averne il diritto. Non usare lo strumento per offendere, discriminare o mettere in imbarazzo gli alunni.'],
 ['Crediti e licenze','Per gli account si usa la libreria libera supabase-js (licenza MIT), per il 3D three.js (MIT) e per i codici QR qrcode-generator (MIT), ospitate insieme al sito. Gli animali, i cosmetici e l’isola in 3D sono originali, creati per questo sito: le musiche sono originali. Da siti esterni arrivano solo la foto del tuo profilo Google, se accedi, e i video di YouTube che scegli come compiti. Se il dispositivo non può mostrare il 3D compaiono le emoji, che sono caratteri Unicode disegnati dal sistema del tuo dispositivo: l’aspetto cambia tra Windows, Mac e Android. I primi 22 nomi dei materiali delle aure sono metalli e leghe reali, gli altri sono inventati. Il nome “Zoo di classe” è provvisorio e non è un marchio registrato.'],
 ['Account, cloud e condivisione (solo se li attivi)','Se accedi con Google e salvi una classe nel cloud: (1) <b>dati dei docenti</b>: email, nome e foto del profilo Google, usati solo per l’accesso e per mostrare chi ha accesso alla classe; (2) <b>dati delle classi</b>: nickname, livelli, stelle, quiz (comprese le immagini che carichi) e testi sono salvati su un database Supabase con server in Irlanda (Unione Europea); (3) i docenti che inviti vedono i dati della classe condivisa secondo il ruolo, e quelli a cui mandi una copia ricevono ciò che hai scelto; (4) puoi uscire da una classe, eliminare la copia nel cloud e cancellare l’account con tutti i dati online (pagina Classi); (5) se carichi foto, assicurati di avere il diritto di usarle e che non ritraggano persone riconoscibili. Per la vendita alle scuole servono contratto di nomina del responsabile del trattamento e valutazione d’impatto (DPIA).']];
 return `<section class='card'><b>Privacy, termini e crediti</b><div class='mu'>Modello informativo, <b>non consulenza legale</b>: fallo verificare da un professionista prima di distribuire l’app.</div><div class='row' style='margin-top:8px'><button class='b' data-a='bk'>💾 Backup di tutti i dati</button><button class='b' data-a='wipe'>🗑 Cancella tutti i dati</button></div></section>`+L.map((x,i)=>`<details class='card' ${i===0?'open':''}><summary><b>${x[0]}</b></summary><p>${x[1]}</p></details>`).join('');
}
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const graph=t=>window.Intl&&Intl.Segmenter?Array.from(new Intl.Segmenter('it').segment(t),x=>x.segment):Array.from(t);
const shuf=n=>{const a=[...Array(n).keys()];for(let i=n;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const optLabel=o=>typeof o==='string'?o:(o.e||'🖼️');
let CP=null,TI=null;
const KS=()=>DB.kitMode==='global'?DB.gkits:S.kits;
const sigK=k=>JSON.stringify([k.name,k.stars,k.lvl,(k.accs||[]).slice().sort(),k.deco||'']);
function addKit(k){const L=KS(),s=sigK(k);if(L.some(x=>sigK(x)===s))return false;L.push(Object.assign({},k,{id:'x'+Date.now()+Math.floor(Math.random()*1e4)}));return true}
const cur0=()=>DB.list.find(x=>x.id===DB.cur)||{};
const roleCur=()=>{const c=cur0();return c&&c.cid?c.role:'owner'};
const EXC=['spf','lf-sp','lf-acc','lf-arm','lf-kit','lf-look','why','knt','kmv','nsp','iapr','rper','qty','sps','ysp','yau','yr','sortk','viewm','ksel','xa','xb','csrc','srch','mtx','shx'];
const SUBMIT=['jgs','jged','jva','jaa','zasg','add','tadd','aadd','eadd','kadd','qadd','qsave','imp','cimp','cnew','reset','cinv'];
const clrDraft=()=>{for(const k in S.drafts)if(k.startsWith(S.view+':'))delete S.drafts[k]};
let DT=null;
function saveDraft(e){const t=e.target;if(!t||!t.id||EXC.includes(t.id)||t.type==='file'||!['INPUT','TEXTAREA','SELECT'].includes(t.tagName))return;S.drafts[S.view+':'+t.id]=t.type==='checkbox'?(t.checked?'1':'0'):t.value;clearTimeout(DT);DT=setTimeout(savePlain,500)}
document.addEventListener('input',saveDraft);document.addEventListener('change',saveDraft);
const barHTML=k=>`<section class='card row'><b>${SPEC[k.sp]} ${esc(k.nick)}</b><button class='b' data-a='open' data-id='${k.id}'>👗 Armadio</button></section>`;
function sayPet(id){
 S.say=S.say===id?null:id;
 document.querySelectorAll('.pt small,.pt3 small').forEach(x=>x.remove());
 const k=S.kids.find(x=>x.id===S.say);
 if(k){const b=document.querySelector(".pt[data-id='"+id+"'],.pt3[data-id='"+id+"']");if(b){const s=document.createElement('small');s.textContent=k.nick;b.appendChild(s)}if(WAY&&POSN[id]&&POSN[id].a)WAY.stop(POSN[id].a,4,0);if(D3())Z3.play(id,'ciao');SUONI.voice(k.sp)}
 const bar=document.getElementById('sbar');if(bar)bar.innerHTML=k?barHTML(k):'';
}
const POSN={},CALM=matchMedia('(prefers-reduced-motion:reduce)');let _lt=0,WAY=null;
// Isola senza 3D: gli stessi cammini dell’isola vera (passi.js), su un cerchio di raggio 5 visto in prospettiva.
const walkers=()=>S.kids.concat(S.teachers.filter(t=>t.show&&t.walk));
function walkInit(){
 if(WAY===null&&!D3()){WAY=0;import('./passi.js?v=19').then(m=>{WAY=new m.Passi();WAY.world(5,-9,[])}).catch(()=>{})}
 const L=walkers(),n=Math.max(1,L.length);L.forEach((k,i)=>{if(!POSN[k.id]){const r=Math.sqrt((i+.5)/n),a=i*2.39996;POSN[k.id]={x:.5+.38*r*Math.cos(a),y:.64+.19*r*Math.sin(a)}}});
}
function walkTick(ts){
 const dt=_lt?Math.min(.1,(ts-_lt)/1000):.016;_lt=ts;if(!WAY)return;const L=walkers(),on=new Set();
 for(const k of L){const p=POSN[k.id];if(!p)continue;if(!p.a)p.a={x:(p.x-.5)/.4*5,z:(p.y-.64)/.21*5,speed:.6};if(!WAY.A.has(p.a))WAY.add(p.a,{w:.42,a:0,b:0});on.add(p.a)}
 WAY.A.forEach(a=>{if(!on.has(a))WAY.del(a)});WAY.tick(dt);
 const els={};document.querySelectorAll('.pt,.tc[data-id]').forEach(e=>{els[e.dataset.id]=e});
 for(const k of L){const p=POSN[k.id],el=els[k.id];if(!p||!p.a||!el)continue;p.x=.5+p.a.x/5*.4;p.y=.64+p.a.z/5*.21;el.style.left=p.x*100+'%';el.style.top=p.y*100+'%';el.style.zIndex=Math.round(p.y*100)+50;if(!el.classList.contains('tc'))el.style.transform='translate(-50%,-75%) scale('+(.8+p.y*.5)+')';el.classList.toggle('mv',!!p.a.trip)}
}
function walkLoop(ts){try{if(!D3()&&S.view==='isola'&&!CALM.matches&&document.querySelector('.island'))walkTick(ts);else _lt=0}catch(e){}requestAnimationFrame(walkLoop)}
if(typeof requestAnimationFrame==='function')requestAnimationFrame(walkLoop);
function readImg(file,max,cb){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.72))};im.onerror=()=>note('Immagine non leggibile');im.src=r.result};r.readAsDataURL(file)}
document.addEventListener('change',e=>{const t=e.target,id=t.id||'';if((id==='qimgf'||/^qif\d$/.test(id))&&t.files&&t.files[0]&&S.qe){readMeta();readImg(t.files[0],id==='qimgf'?800:320,u=>{if(id==='qimgf'){S.qe.dq.img=u;S.qe.dq.rect=null;S.qe.dq.c1=null}else S.qe.dq.oi[+id.slice(3)]=u;render()})}});
function initQ(P,q){P.hintOn=false;P.t0=Date.now();P.pick=[];P.mrs=[];if(q.t==='ord')P.ord=shuf(q.items.length);if(q.t==='mat'){P.mord=shuf(q.pairs.length);P.mp={sel:null,pairs:{}}}}
function ansQ(ok){const P=S.play;P.ph='fb';P.last=ok;if(ok)P.ok++}
function checkQ(q,v,P){
 switch(q.t){
  case 'mc':case 'imc':case 'tf':return +v===q.a;
  case 'voce':return +v===1;
  case 'mr':return (P.mrs||[]).slice().sort().join()===q.a.slice().sort().join();
  case 'num':return Math.abs(parseFloat(v)-q.a)<=(q.tol||0)+1e-9;
  case 'txt':return q.acc.map(norm).includes(norm(v));
  case 'ord':return P.pick.length===q.items.length&&P.pick.every((x,i)=>x===i);
  case 'mat':return q.pairs.every((_,i)=>P.mp.pairs[i]===i);
  case 'hot':{const r=q.rect,m=.01;return !!v&&v.x>=r[0]-m&&v.x<=r[2]+m&&v.y>=r[1]-m&&v.y<=r[3]+m}
 }return false}
function solText(q){switch(q.t){case 'mc':return q.o[q.a];case 'imc':return optLabel(q.o[q.a]);case 'mr':return q.a.map(i=>q.o[i]).join(', ');case 'tf':return q.a?'Vero':'Falso';case 'num':return q.a+(q.tol?' (±'+q.tol+')':'');case 'txt':return q.acc.join(' / ');case 'ord':return q.items.join(' → ');case 'mat':return q.pairs.map(p=>p[0]+' = '+p[1]).join(' · ');case 'hot':return 'l’area evidenziata';default:return ''}}
function readQ(z){
 const t=z.t,dq=z.dq,g=id=>($('#'+id)&&$('#'+id).value)||'';
 const q={t:t,q:g('qq').trim()};
 if(!q.q)return 'Scrivi il testo della domanda';
 const v4=()=>[0,1,2,3].map(i=>g('qa'+i).trim());
 if(t==='mc'){const v=v4(),c=+g('qc');if(!v[c]||v.filter(Boolean).length<2)return 'Scrivi almeno 2 risposte e anche quella giusta';q.o=v.filter(Boolean);q.a=q.o.indexOf(v[c])}
 else if(t==='mr'){const v=v4(),ck=[0,1,2,3].map(i=>!!($('#qk'+i)&&$('#qk'+i).checked)),idx=[0,1,2,3].filter(i=>v[i]);if(idx.length<2||!idx.some(i=>ck[i]))return 'Scrivi almeno 2 risposte e spunta almeno una giusta';q.o=idx.map(i=>v[i]);q.a=idx.map((i,n)=>ck[i]?n:-1).filter(n=>n>=0)}
 else if(t==='imc'){const o=[0,1,2,3].map(i=>({e:g('qie'+i).trim(),i:dq.oi[i]})),idx=[0,1,2,3].filter(i=>o[i].e||o[i].i),c=+g('qc');if(idx.length<2||!(o[c].e||o[c].i))return 'Metti almeno 2 risposte (emoji o foto) e scegli quella giusta';q.o=idx.map(i=>{const x={};if(o[i].e)x.e=o[i].e;if(o[i].i)x.i=o[i].i;return x});q.a=idx.indexOf(c)}
 else if(t==='tf')q.a=+g('qv');
 else if(t==='num'){q.a=parseFloat(g('qn'));if(isNaN(q.a))return 'Scrivi la risposta numerica';q.tol=Math.max(0,parseFloat(g('qtl'))||0)}
 else if(t==='txt'){q.acc=g('qtx').split('|').map(s=>s.trim()).filter(Boolean);if(!q.acc.length)return 'Scrivi almeno una risposta accettata'}
 else if(t==='ord'){q.items=g('qlist').split('\n').map(s=>s.trim()).filter(Boolean);if(q.items.length<2||q.items.length>8)return 'Servono da 2 a 8 elementi, uno per riga'}
 else if(t==='mat'){q.pairs=g('qpairs').split('\n').map(s=>s.split('=').map(x=>x.trim())).filter(p=>p.length>=2&&p[0]&&p[1]).map(p=>[p[0],p.slice(1).join('=')]);if(q.pairs.length<2||q.pairs.length>6)return 'Servono da 2 a 6 coppie, scritte come “cane = abbaia”'}
 else if(t==='hot'){if(!dq.img||!dq.rect)return 'Carica l’immagine e segna l’area giusta';q.rect=dq.rect}
 if(dq.img)q.img=dq.img;
 const tm=+g('qtm');if(tm)q.time=tm;const h=g('qh').trim(),x=g('qx').trim();if(h)q.hint=h;if(x)q.exp=x;
 return q}
function demoQuiz(){return {id:'z'+Date.now(),title:'Quiz di prova: tutti i tipi',mode:'cls',qs:[
 {t:'mc',q:'Quanto fa 7 × 8?',o:['54','56','58','64'],a:1,exp:'7 × 8 = 56'},
 {t:'imc',q:'Quale animale fa “miao”?',o:[{e:'🐶'},{e:'🐱'},{e:'🐰'},{e:'🦊'}],a:1},
 {t:'mr',q:'Quali di questi sono frutti?',o:['Mela','Sedia','Pera','Tavolo'],a:[0,2]},
 {t:'tf',q:'9 × 9 fa 81.',a:1},
 {t:'num',q:'Quanto fa 6 × 7? (hai 20 secondi)',a:42,tol:0,time:20},
 {t:'txt',q:'La capitale d’Italia è ___.',acc:['Roma'],hint:'Ha il Colosseo'},
 {t:'ord',q:'Metti i giorni nell’ordine giusto',items:['Lunedì','Martedì','Mercoledì','Giovedì']},
 {t:'mat',q:'Abbina ogni animale al suo verso',pairs:[['🐶','abbaia'],['🐱','miagola'],['🐮','muggisce']]},
 {t:'voce',q:'Dite la tabellina del 3 fino a 30.'}],prize:{stars:2,lvl:1,acc:'',deco:'',to:'all',min:50,kit:''}}}
function askView(z,q,P){
 let h='';
 if(q.hint)h+=P.hintOn?`<p class='mu'>💡 ${esc(q.hint)}</p>`:`<div class='row' style='margin-bottom:6px'><button class='b' data-a='qhint'>💡 Suggerimento</button></div>`;
 if(z.mode==='ind')return h+`<button class='b p' data-a='qshow'>👀 Mostra la risposta</button>`;
 switch(q.t){
  case 'mc':return h+`<div class='qans'>${q.o.map((o,i)=>`<button class='b qa c${i%4}' data-a='qans' data-v='${i}'>${esc(o)}</button>`).join('')}</div>`;
  case 'imc':return h+`<div class='qans'>${q.o.map((o,i)=>`<button class='b qa qopt c${i%4}' data-a='qans' data-v='${i}'>${o.i?`<img src='${o.i}'>`:''}${o.e?`<span class='em'>${o.e}</span>`:''}</button>`).join('')}</div>`;
  case 'mr':return h+`<div class='qans'>${q.o.map((o,i)=>`<button class='b qa c${i%4}' style='${P.mrs.includes(i)?'outline:5px solid #fff;filter:brightness(1.25)':''}' data-a='qmr' data-i='${i}'>${P.mrs.includes(i)?'✔ ':''}${esc(o)}</button>`).join('')}</div><div class='row' style='margin-top:12px'><button class='b p' data-a='qmrok' ${P.mrs.length?'':'disabled'}>Verifica</button></div><div class='mu'>Puoi sceglierne più di una.</div>`;
  case 'tf':return h+`<div class='qans'><button class='b qa c2' data-a='qans' data-v='1'>👍 Vero</button><button class='b qa c0' data-a='qans' data-v='0'>👎 Falso</button></div>`;
  case 'voce':return h+`<p class='mu'>L’alunno risponde a voce, poi il maestro conferma.</p><div class='qans'><button class='b qa c2' data-a='qans' data-v='1'>✔ Giusta</button><button class='b qa c0' data-a='qans' data-v='0'>✘ Sbagliata</button></div>`;
  case 'num':case 'txt':return h+`<div class='row'><input id='qin' ${q.t==='num'?"type='number' step='any'":''} placeholder='Risposta'><button class='b p' data-a='qnum'>Verifica</button></div>`;
  case 'ord':return h+`<div class='qans'>${P.ord.map(i=>{const pos=P.pick.indexOf(i);return `<button class='b qa c${i%4}' data-a='qpk' data-i='${i}' ${pos>=0?'disabled':''}>${pos>=0?`<span class='ordn'>${pos+1}</span>`:''}${esc(q.items[i])}</button>`}).join('')}</div><div class='row' style='margin-top:12px'><button class='b p' data-a='qordok' ${P.pick.length===q.items.length?'':'disabled'}>Verifica</button><button class='b' data-a='qrst'>Ricomincia</button></div><div class='mu'>Tocca gli elementi nell’ordine giusto.</div>`;
  case 'mat':{const nums=P.mp.pairs,ks=Object.keys(nums),lnum=l=>nums[l]!==undefined?`<span class='ordn'>${ks.indexOf(String(l))+1}</span>`:'',rnum=r=>{const l=ks.find(k=>nums[k]===r);return l!==undefined?`<span class='ordn'>${ks.indexOf(l)+1}</span>`:''};return h+`<div class='row' style='align-items:flex-start'><div class='qans' style='flex:1;min-width:240px'>${q.pairs.map((p,l)=>`<button class='b qa c0' style='${P.mp.sel===l?'outline:5px solid #fff':''}' data-a='qml' data-i='${l}'>${lnum(l)}${esc(p[0])}</button>`).join('')}</div><div class='qans' style='flex:1;min-width:240px'>${P.mord.map(r=>`<button class='b qa c1' data-a='qmrr' data-i='${r}'>${rnum(r)}${esc(q.pairs[r][1])}</button>`).join('')}</div></div><div class='row' style='margin-top:12px'><button class='b p' data-a='qmok' ${ks.length===q.pairs.length?'':'disabled'}>Verifica</button><button class='b' data-a='qrst'>Ricomincia</button></div><div class='mu'>Tocca un elemento a sinistra e poi quello che gli corrisponde a destra.</div>`}
  case 'hot':return h+`<div class='hotw' data-a='qhit'><img src='${q.img}'></div><div class='mu'>Tocca il punto giusto sull’immagine.</div>`;
 }
 return h;
}
function fbView(z,q,P){
 const sol=solText(q),ex=q.exp?`<p class='mu'>💡 ${esc(q.exp)}</p>`:'',hotImg=q.t==='hot'?`<div class='hotw'><img src='${q.img}'><div class='hotr' style='left:${q.rect[0]*100}%;top:${q.rect[1]*100}%;width:${(q.rect[2]-q.rect[0])*100}%;height:${(q.rect[3]-q.rect[1])*100}%'></div></div>`:'';
 if(z.mode==='ind')return `<p>La risposta è: <b>${esc(sol||'—')}</b></p>${hotImg}${ex}<div class='mu'>Chi ha risposto giusto?</div><div class='row'>${S.kids.map(k=>`<button class='b ${(P.sel||[]).includes(k.id)?'p':''}' data-a='qtog' data-id='${k.id}'>${SPEC[k.sp]} ${esc(k.nick)}</button>`).join('')}</div><button class='b p' data-a='qnext' style='margin-top:12px'>Avanti ▶</button>`;
 return `<div class='qbig'>${P.last?'🎉 Giusto!':'😅 Quasi!'}</div>${!P.last&&sol?`<p>La risposta era: <b>${esc(sol)}</b></p>`:''}${P.last?'':hotImg}${ex}<button class='b p' data-a='qnext'>Avanti ▶</button>`;
}
function timerTick(){const P=S.play;if(!P||P.ph!=='ask'||S.view!=='quiz')return;const z=S.quiz.find(x=>x.id===P.id);if(!z)return;const q=z.qs[P.i];if(!q||!q.time)return;const el=Date.now()-P.t0,b=document.getElementById('tbar');if(b)b.style.width=Math.max(0,1-el/(q.time*1000))*100+'%';if(el>=q.time*1000){quizAct('qtime',{});render()}}
if(typeof setInterval==='function')TI=setInterval(timerTick,250);
// Nomi per lettori di schermo e uso da tastiera, in un punto solo per tutte le pagine.
const LBL={'🗑':'Elimina','✏️':'Modifica','↑':'Sposta su','↓':'Sposta giù','✕':'Togli','◀':'Sposta a sinistra','▶':'Sposta a destra','▲':'Sposta in alto','▼':'Sposta in basso'};
function a11y(){
 document.querySelectorAll('#app input,#app textarea,#app select').forEach(e=>{if(!e.labels.length&&!e.getAttribute('aria-label'))e.setAttribute('aria-label',e.placeholder||SELN[e.id]||'Scelta')});
 document.querySelectorAll('#app button').forEach(e=>{const l=LBL[e.textContent.trim()];if(l&&!e.getAttribute('aria-label')){const r=e.closest('.qrow,.card'),n=r&&r.querySelector('b,span');e.setAttribute('aria-label',l+(n?': '+n.textContent.trim().slice(0,60):''))}});
 document.querySelectorAll("#app [data-a=dx],#app [data-a=ktg]").forEach(e=>{const t=e.textContent.trim(),x=AL.find(q=>q[0]===e.dataset.x);e.setAttribute("aria-label",x?x[2]:DECN[DECO.indexOf(t)]||t);e.setAttribute("aria-pressed",e.classList.contains("on")||e.classList.contains("p"))});
 document.querySelectorAll('#app img:not([alt])').forEach(e=>{const o=e.closest('.qopt');e.alt=o?'Immagine della risposta '+(+o.dataset.v+1):'Immagine della domanda'});
 document.querySelectorAll('#app [data-a]:not(button)').forEach(e=>{e.tabIndex=0;e.setAttribute('role','button');if(e.classList.contains('hotw'))e.setAttribute('aria-label','Immagine: sposta il mirino con le frecce e premi Invio');if(e.dataset.a==='ptog')e.setAttribute('aria-pressed',S.msel.includes(e.dataset.id))});
}
const DECN=["Albero","Tulipano","Fungo","Fontana","Casa","Arcobaleno","Girasole","Tendone","Scivolo","Giostra","Palma","Tenda"];
const SELN={nsp:'Animale del nuovo alunno',kmv:'Classe in cui spostarlo',ksel:'Kit rapido',qty:'Tipo di domanda',ysp:'Animale da vestire',yau:'Aura da provare',yr:'Rarità',zq:'Questionario da assegnare',qc:'Risposta giusta',qv:'Risposta giusta',xa:'Primo alunno',xb:'Secondo alunno',csrc:'Classe da cui copiare',cir:'Permesso'};
let AIM=[.5,.5];
document.addEventListener('keydown',e=>{
 const t=e.target;if(!t.matches||!t.matches('#app [data-a]:not(button)'))return;
 const hot=t.classList.contains('hotw'),mv={ArrowLeft:[-.03,0],ArrowRight:[.03,0],ArrowUp:[0,-.03],ArrowDown:[0,.03]}[e.key];
 if(hot&&mv){e.preventDefault();AIM=AIM.map((v,i)=>Math.min(.99,Math.max(.01,v+mv[i])));let m=t.querySelector('.aim');if(!m){m=document.createElement('span');m.className='aim';t.appendChild(m)}m.style.left=AIM[0]*100+'%';m.style.top=AIM[1]*100+'%'}
 else if(e.key==='Enter'||e.key===' '){e.preventDefault();const r=(t.querySelector('img')||t).getBoundingClientRect();(t.querySelector('img')||t).dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+r.width*AIM[0],clientY:r.top+r.height*AIM[1]}))}
});
let TT=null;
// Un animale fa festa quando le sue stelle o il livello salgono, anche se è stato un altro docente o un compito.
let _ch={};function cheer(){const id=DB.cur,n={};S.kids.forEach(k=>n[k.id]=k.stars+k.lv*100);if(_ch.id===id&&D3())S.kids.forEach(k=>{if(_ch.n[k.id]!==undefined&&n[k.id]>_ch.n[k.id])setTimeout(()=>Z3.play(k.id),60)});_ch={id,n}}
function render(){if(typeof cloudGuard==='function')cloudGuard();if((DB.pub&&['quiz','guida','scheda','kit','scambi','classi','alunni','compiti','riepilogo','sostieni'].includes(S.view))||(roleCur()==='viewer'&&['scheda','kit','scambi','alunni','compiti','riepilogo'].includes(S.view)))S.view='classe';const keep={},f0=document.activeElement,fk=f0&&f0.closest('#app')?(f0.id?'#'+CSS.escape(f0.id):f0.dataset.a?''+['a','id','n','x','c','v','i','w','e','d'].filter(k=>f0.dataset[k]!==undefined).map(k=>`[data-${k}="${CSS.escape(f0.dataset[k])}"]`).join(''):''):'';let car=null;try{if(fk&&f0.selectionStart!=null)car=[f0.selectionStart,f0.selectionEnd]}catch(x){}$('#app').style.setProperty('--t',(performance.now()/1000).toFixed(2));if(KEEP)document.querySelectorAll('#app input[id],#app textarea[id]').forEach(e=>keep[e.id]=e.value);
 $('#app').innerHTML=inbox()+(roleCur()==='viewer'?`<div class='ro'>👁 Questa classe è in sola lettura: puoi guardare ma non modificare.</div>`:'')+(!DB.seen?`<div class='card ctr'><h2>Benvenuto nello Zoo di classe</h2><p>Usa solo nickname di fantasia, mai i cognomi dei bambini. Senza account i dati restano su questo dispositivo; se accedi con Google puoi salvarli online e condividerli con altri docenti.</p><button class='b p' data-a='seen'>Ho capito</button></div>`:'')+(S.view==='quiz'?quiz():S.view==='kit'?kit():S.view==='scambi'?scambi():S.view==='classi'?classi():S.view==='catalogo'?catalogo():S.view==='alunni'?alunni():S.view==='compiti'?compiti():S.view==='riepilogo'?riepilogo():S.view==='sostieni'?sostieni():S.view==='guida'?guida():S.view==='legal'?legal():S.view==='isola'?isola():S.view==='armadio'?armadio():S.view==='scheda'?scheda():classe());
 if(S.toast){const t=$('#toast');t.innerHTML=S.toast;t.classList.add('on');clearTimeout(TT);TT=setTimeout(()=>t.classList.remove('on'),4000)}
 S.toast='';S.pop=null;
 for(const id in keep){const e=document.getElementById(id);if(e&&id!=='shx'&&!e.value&&keep[id])e.value=keep[id]}
 document.querySelectorAll('#app input[id],#app textarea[id],#app select[id]').forEach(e=>{if(EXC.includes(e.id)||e.type==='file')return;const v=S.drafts[S.view+':'+e.id];if(v===undefined)return;if(e.type==='checkbox')e.checked=v==='1';else if(e.tagName==='SELECT'){if([...e.options].some(o=>o.value===v))e.value=v}else e.value=v});
 {const sr=document.getElementById('srch');if(sr&&sr.value)sr.dispatchEvent(new Event('input',{bubbles:true}))}
 document.body.classList.toggle('pub',!!DB.pub);document.body.classList.toggle('view',roleCur()==='viewer');{const cn=$('#cn'),lk=$('#lk');cn.textContent=DB.list.find(c=>c.id===DB.cur).name;lk.textContent=DB.pub?'🔓 Sblocca':'🔒 Mostra alla classe';lk.dataset.a=DB.pub?'unlock':'lock';$('#snd').textContent='🎵';$('#snd').setAttribute('aria-label','Musica e suoni');$('#acc').textContent=typeof cStatus==='function'?cStatus():'☁ Account'}
 const cur=['armadio','scheda'].includes(S.view)?'classe':S.view==='scambi'?'kit':S.view==='riepilogo'?'compiti':S.view;
 document.querySelectorAll('.tab').forEach(t=>{const on=t.dataset.v===cur;t.classList.toggle('on',on);if(on)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current')});
 a11y();cheer();ads();if(D3())Z3.mount($('#app'));
 if(fk&&document.activeElement===document.body){const e=document.querySelector('#app '+fk);if(e){e.focus({preventScroll:true});if(car)try{e.setSelectionRange(car[0],car[1])}catch(x){}}}
 save();
}

document.addEventListener('change',e=>{KEEP=true;if(e.target.id==='sortk'){S.sort=e.target.value;render()}if(e.target.id==='viewm'){S.vm=e.target.value;render()}if(e.target.id==='impf'&&e.target.files[0])e.target.files[0].text().then(t=>{const x=document.getElementById('impx');if(x)x.value=t});
 if(e.target.id==='qty'){readMeta();S.qe.t=e.target.value;render()}
 if(e.target.id==='ksel')S.kitSel=e.target.value;
 if(['ysp','yau','yr'].includes(e.target.id)){catS()[e.target.id]=+e.target.value;render()}
 if(e.target.id==='xa'||e.target.id==='xb'){S.tr[e.target.id==='xa'?'a':'b']=e.target.value;S.tr.ga=[];S.tr.gb=[];render()}
 if(e.target.id==='sps'){const k=S.kids.find(x=>x.id===S.sel);if(k){k.sp=+e.target.value;render()}}
});

const ENTER={mon:'jkma',nick:'add',cln:'cnew',qin:'qnum',cie:'cinv',tn:'tadd',an2:'aadd'};
document.addEventListener('keydown',e=>{const a=e.key==='Enter'&&ENTER[e.target.id],b=a&&document.querySelector("#app [data-a='"+a+"']");if(b){e.preventDefault();b.click();const n=document.getElementById(e.target.id);if(n)n.focus()}});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&S.fs){S.fs=false;render()}});
document.addEventListener('click',e=>{
 document.querySelectorAll('.more[open]').forEach(m=>{if(!m.contains(e.target))m.open=false});
 const t=e.target.closest('[data-a]');
 if(!t||t.disabled)return;
 const d=t.dataset,a=d.a,k=S.kids.find(x=>x.id===d.id);if(a==='say'){sayPet(d.id);return}if(roleCur()==='viewer'&&EDIT.includes(a)){S.toast='👁 Classe in sola lettura';render();return}if(a==='qhot'||a==='qhit'){const bb=t.getBoundingClientRect();CP={x:(e.clientX-bb.left)/bb.width,y:(e.clientY-bb.top)/bb.height}}KEEP=!SUB.includes(a);if(MUT.includes(a))pushU();
 if(a==='view'){S.view=d.v;if(['alunni','compiti','riepilogo'].includes(d.v))stuOpen();scrollTo(0,0)}
 else if(a==='snd'){SUONI.dlg();return}
 else if(a[0]==='j'){if(extraAct(a,d)===false)return}
 else if(a[0]==='y')catAct(a,d);
 else if(a[0]==='z'){if(stuAct(a,d)===false)return}
 else if(a==='add'){
  const v=($('#nick').value||'').trim();if(!v)return;const ko=nickKo(v);if(ko){note(ko);return}
  const ns=$('#nsp').value,n=addKid(v,ns===''?null:+ns);lg(v+': nuovo animaletto '+SPEC[n.sp]);S.pop=n.id;SUONI.voice(n.sp);S.toast='🥚 L’uovo si è aperto: è nato '+SPEC[n.sp]+' '+esc(v)+'!';
 }
 else if(a==='st'&&k){const n=+d.n;addSt(k,n,S.why);S.last={id:k.id,ds:n,dl:0};lg(k.nick+': '+(n>0?'+':'')+n+' ⭐'+whyS(n))}
 else if(a==='lv'&&k){const n=+d.n;k.lv=Math.max(1,k.lv+n);S.last={id:k.id,ds:0,dl:n};lg(k.nick+': '+(n>0?'+':'')+n+' liv.'+whyS(n))}
 else if(a==='undo'&&UNDO.length){const now=snap();let r=UNDO.pop();while(r===now&&UNDO.length)r=UNDO.pop();const u=JSON.parse(r);S.kids=u.kids;S.dx=u.dx;S.ev=u.ev;S.act=u.act;S.days=u.days;S.goal=u.goal;S.msel=[];S.toast='↩ Annullato'}
 else if(a==='kdel'&&k){ask('Eliminare questo animaletto?',()=>{S.kids=S.kids.filter(x=>x!==k);S.msel=S.msel.filter(x=>x!==k.id);render()})}
 else if(a==='open'&&k){S.sel=k.id;S.view='armadio'}
 else if(a==='au')S.au=!S.au;
 else if(a==='tm')S.tm=!S.tm;
 else if(a==='dx')S.dx=S.dx.includes(d.e)?S.dx.filter(x=>x!==d.e):S.dx.concat(d.e);
 else if(a==='rnd'&&k)k.sp=spRnd(k.sp);
 else if(a==='buy'&&k){const x=AL.find(y=>y[0]===d.x),p=priceOf(x);if(k.stars>=p&&!hid(x[0])&&!k.owned.includes(x[0])){k.stars-=p;k.owned.push(x[0]);k.worn[d.c]=x[0]}}
 else if(a==='wear'&&k){if(!k.owned.includes(d.x))k.owned.push(d.x);k.worn[d.c]=k.worn[d.c]===d.x?null:d.x}
 else if(a==='rev'&&k){k.owned=k.owned.filter(x=>x!==d.x);if(k.worn[d.c]===d.x)k.worn[d.c]=null}
 else if(a==='nud'&&k){k.off=k.off||{};if(d.r==='1')k.off[d.c]={x:0,y:0};else{const f=k.off[d.c]||{x:0,y:0};k.off[d.c]={x:f.x+ +d.dx,y:f.y+ +d.dy}}}
 else if(a==='share')S.sh=!S.sh;
 else if(a==='imp'){
  try{const v=clean(JSON.parse($('#shx').value)),o=sano(v,true);if(!v||!Array.isArray(v.kids))throw 0;S.kids=o.kids;S.quiz=o.quiz||[];S.ev=o.ev||[];S.dx=o.dx||[];S.teachers=o.teachers||S.teachers;(o.kits||[]).forEach(k=>addKit(k));S.ann=o.ann||[];S.annAct=null;S.act=null;S.au=o.au!==false;S.sh=false;S.toast='✅ Classe importata'}
  catch(x){note('Codice non valido')}
 }
 else if(a==='demo'){S.kids=['Luna','Leo','Mia','Teo','Sole','Gaia'].map((n,i)=>({id:'d'+i,nick:n,sp:[0,1,4,20,30,42].map(x=>spOk(x)?x:spRnd())[i],lv:[1,3,6,10,15,22][i],stars:5,owned:[],worn:{},off:{}}))}
 else if(a==='reset'){ask('Svuotare questa classe? Si cancellano alunni, quiz, eventi e annunci'+(cur0().cid?', anche online e per gli altri docenti':'')+'. Non si può annullare.',()=>{S=fix(mk());UNDO.length=0;render()})}
 else if(a==='auc')S.auc=!S.auc;
 else if(a==='seen')DB.seen=true;
 else if(a==='bk')dl('zoo-backup-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({t:'zoo-full',v:1,db:DB}));
 else if(a==='wipe')ask('Cancellare TUTTI i dati di tutte le classi da questo dispositivo? Non si può annullare. Le classi salvate online restano nel tuo account.',()=>{try{localStorage.removeItem('zoo4');localStorage.removeItem('zoo2')}catch(e){}DB={cur:'c1',pin:'',pub:false,kitMode:'class',gkits:[],snd:true,seen:true,list:[{id:'c1',name:'Classe 1',state:fix(mk())}]};S=DB.list[0].state;UNDO.length=0;if(typeof cloudOut==='function')cloudOut();render()});
 else if(a==='hist')S.hist=!S.hist;
 else if(a==='lock')doLock();
 else if(a==='unlock')askText('Inserisci il PIN','',v=>{if(v===DB.pin){DB.pub=false;render()}else note('PIN sbagliato')},1);
 else if('tafkxcpo'.includes(a[0])){if(miscAct(a,d)===false)return}
 else if(a[0]==='q'){if(quizAct(a,d)===false)return}
 else if(a[0]==='e'){if(evAct(a,d)===false)return}
 if(SUBMIT.includes(a))clrDraft();try{snd(a,d)}catch(x){}
 render();
});
