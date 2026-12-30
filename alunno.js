/* Pagina dell’alunno. Mostra solo ciò che il server le manda: prezzi, stelle e correzioni si decidono là. */
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const img=s=>/^data:image\/(png|jpe?g|webp|gif);base64,/.test(s||'')?esc(s):'';
const A={v:'casa',d:null,c:'hat',try:{},t:{},say:null,q:null,vid:null,res:null,msg:'',closed:false};
let CODE='',TT;
const store={get:()=>{try{return sessionStorage.zooA||localStorage.zooA||''}catch{return ''}},set(c,keep){try{sessionStorage.zooA=c;if(keep)localStorage.zooA=c;else delete localStorage.zooA}catch{}},keep(){try{return !!localStorage.zooA}catch{return false}},out(){try{delete sessionStorage.zooA;delete localStorage.zooA}catch{}}};
const normCode=s=>String(s).toUpperCase().replace(/[^A-Z0-9]/g,'');
const D3=()=>!!(window.Z3&&Z3.ok);
const p3=(id,sp,w,h,x='')=>`<span class='p3' data-p3='${id}' data-slot='a' data-w='${w}' data-h='${h}' ${x} style='width:${w}px;height:${h}px;--pe:${Math.round(h*.5)}px'><span class='pe'>${SPEC[sp]}</span></span>`;
const pr=a=>A.d.shop&&A.d.shop.price[a[0]]!==undefined?+A.d.shop.price[a[0]]:a[3],hid=a=>!!A.d.shop&&A.d.shop.hide.includes(a[0]);
const accI=(a,px)=>`<span class='i3' ${D3()?`data-i3='${a[0]}' data-px='${px}'`:''}>${a[1]}</span>`;
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(TT);TT=setTimeout(()=>e.classList.remove('on'),4000)};
async function rpc(n,b){
 let r;try{r=await fetch(ZOO_CONFIG.url+'/rest/v1/rpc/'+n,{method:'POST',headers:{apikey:ZOO_CONFIG.key,'Content-Type':'application/json'},body:JSON.stringify({p_code:CODE,...b})})}catch{throw Error('rete')}
 const j=await r.json().catch(()=>null);if(!r.ok)throw Error(j&&j.message||'errore');return j;
}
const ERR={'scambi chiusi':'Gli scambi adesso sono chiusi.','scambio non più possibile':'Questo scambio non si può più fare: uno dei due oggetti non c’è più.','scambio sbilanciato':'I due oggetti valgono troppo diverso: scegline di simili.','proposta già inviata':'Hai già fatto una proposta a questo compagno. Riprova più avanti.','troppe proposte':'Hai già tre proposte in attesa: aspetta una risposta o ritirane una.','troppe richieste':'Vai un po’ più piano: riprova tra un minuto.',rete:'Connessione assente: riprova tra poco.','stelle insufficienti':'Non hai abbastanza stelle.','negozio chiuso':'Il negozio adesso è chiuso.','oggetto non disponibile':'Questo oggetto adesso non è in vendita.','compito già consegnato':'Hai già consegnato questo compito.','compito non più disponibile':'Questo compito non c’è più.'};
function fail(e){
 if(e.message==='codice non valido'){out('Questo codice non funziona. Controllalo o chiedi una nuova tessera.');return}
 if(e.message==='accesso chiuso'){A.closed=true;A.q=null;vidOff();render();return}
 if(!A.d){A.msg=ERR[e.message]||'Qualcosa non ha funzionato. Riprova.';render()}else toast(ERR[e.message]||'Qualcosa non ha funzionato. Riprova.');
}
function out(m){CODE='';vidOff();SUONI.stop();store.out();Object.assign(A,{d:null,q:null,res:null,try:{},t:{},v:'casa',closed:false,msg:m||''});render()}
let seq=0;
function got(d){const o=A.d;A.closed=false;if(d.same)return false;A.d=d;if(o&&d.me.stars>o.me.stars&&D3())setTimeout(()=>Z3.play('me'),80);return true}
async function load(){const n=++seq,was=A.closed;try{const d=await rpc('student_get',{known:A.closed||!A.d?0:A.d.rev});if(n!==seq)return;if((got(d)||was)&&!A.q&&!A.vid)render();else head()}catch(e){if(n===seq&&!(e.message==='rete'&&A.d))fail(e)}}
async function enter(c,keep){CODE=normCode(c);if(CODE.length!==10){A.msg='Il codice ha 10 lettere e numeri.';CODE='';render();return}A.msg='';store.set(CODE,keep);await load()}

/* ---------- pagine ---------- */
const login=()=>`<section class='card ctr' style='max-width:460px;margin:8vh auto'><img src='logo.png' alt='' width='96' height='96'><h2>Entra nel tuo zoo</h2><p class='mu'>Scrivi il codice della tua tessera, oppure inquadra il QR.</p><form id='f'><input id='code' class='code' style='width:100%;text-align:center;text-transform:uppercase;font-size:24px' aria-label='Codice della tessera' placeholder='ABCDE FGHJK' maxlength='14' autocomplete='off' autocapitalize='characters' spellcheck='false'><label class='sw' style='justify-content:center'><input type='checkbox' id='keep'>Ricordami su questo dispositivo</label><button class='b p' style='width:100%'>Entra</button></form><p role='alert'>${esc(A.msg)}</p></section>`;
const closed=()=>`<section class='card ctr' style='max-width:460px;margin:8vh auto'><h2>Lo zoo ora è chiuso</h2><p>L’accesso lo apre l’insegnante. Questa pagina si riapre da sola.</p></section>`;
function casa(){
 const m=A.d.me,an=A.d.ann,own=AL.filter(a=>m.owned.includes(a[0])),todo=(A.d.quiz||[]).filter(q=>q.total==null).length,ask=props().length;
 return `${an?`<section class='card'><b>${esc(an.ic)} ${esc(an.title)}</b><p>${esc(an.text)}</p></section>`:''}<section class='card ctr'><div class='big ${D3()?'d3':''}'>${D3()?p3('me',m.sp,440,296,"data-spin='1'"):`<span style='font-size:120px'>${SPEC[m.sp]}</span>`}</div>${giro()}<div class='row' style='margin-top:12px'><button class='b' data-a='ciao'>👋 Saluta</button><button class='b' data-a='festa'>🎉 Fai festa</button>${todo?`<button class='b p' data-a='v' data-v='compiti'>📝 ${todo===1?'Hai un compito':'Hai '+todo+' compiti'}</button>`:''}${ask?`<button class='b p' data-a='v' data-v='scambi'>🤝 ${ask===1?'Hai una proposta':'Hai '+ask+' proposte'}</button>`:''}</div></section>
<section class='card'><b>Il mio armadio</b>${own.length?Object.entries(CAT).map(([c,n])=>{const L=own.filter(a=>a[4]===c);return L.length?`<h3 class='mu' style='margin:12px 0 6px'>${n}</h3><div class='row' style='justify-content:flex-start'>${L.map(a=>{const on=m.worn[c]===a[0];return `<button class='b acc ${on?'on':''}' data-a='wear' data-x='${a[0]}' aria-pressed='${on}'>${accI(a,64)}<small>${esc(a[2])}</small></button>`}).join('')}</div>`:''}).join(''):`<p class='mu'>È ancora vuoto.${A.d.opt.shop?' Vai nel negozio a scegliere qualcosa.':''}</p>`}</section>
<label class='sw' style='justify-content:center'><input type='checkbox' data-a='keep' ${store.keep()?'checked':''}>Ricordami su questo dispositivo (non usarlo su un computer di scuola)</label>`;
}
function negozio(){
 const m=A.d.me,L=flt('neg',AL.filter(a=>(A.c==='all'||a[4]===A.c)&&(!hid(a)||m.owned.includes(a[0]))),a=>CAT[a[4]]+' '+a[2]),w={...m.worn,...A.try},T=Object.values(A.try).filter(Boolean).map(id=>AL.find(a=>a[0]===id)).filter(a=>!m.owned.includes(a[0]));
 return `<div class='cat'><section class='card ctr prev'><b>Prova</b><div class='big ${D3()?'d3':''}' style='margin:10px 0'>${D3()?p3('try',m.sp,300,290,"data-spin='1'"):`<span style='font-size:110px'>${SPEC[m.sp]}</span>`}</div>${giro()}${T.map(a=>`<div class='qrow'><span>${accI(a,40)} ${esc(a[2])}</span><button class='b p' data-a='buy' data-x='${a[0]}' ${m.stars<pr(a)?'disabled':''}>${m.stars<pr(a)?`Mancano ${pr(a)-m.stars} ⭐`:`Compra per ${pr(a)} ⭐`}</button></div>`).join('')||`<p class='mu'>Tocca un oggetto per provarlo: non spendi niente finché non lo compri.</p>`}${Object.keys(A.try).length?`<button class='b' data-a='rst'>Togli le prove</button>`:''}</section>
<section class='card'><h2>Negozio</h2><div class='chips' style='margin-top:10px'>${[['all','Tutti']].concat(Object.entries(CAT)).map(([c,n])=>`<button class='b ${A.c===c?'p':''}' data-a='cat' data-x='${c}' aria-pressed='${A.c===c}'>${n}</button>`).join('')}</div><div class='row lfr'>${srcB('neg','Cerca (es. stella, zaino…)')}</div><div class='ctg'>${pag('neg',L,a=>{const on=w[a[4]]===a[0],r=RAR[rarOf(a,A.d.shop)];return `<button class='ct ${on?'on':''}' data-a='try' data-x='${a[0]}' aria-pressed='${on}'>${accI(a,84)}<b>${esc(a[2])}</b><span class='rar' style='background:${r[1]}'>${r[0]}</span><small>${m.owned.includes(a[0])?'✔ ce l’hai':pr(a)+' ⭐'}</small></button>`})||`<p class='mu'>Non ho trovato niente: prova un’altra parola, oppure premi “Tutti”.</p>`}</div></section></div>`;
}
/* Scambi, solo se il docente li ha accesi: un oggetto per uno, e vale quando l’altro accetta. Le regole le controlla il server. */
const itm=id=>AL.find(a=>a[0]===id),mate=id=>(A.d.trade&&A.d.trade.kids||[]).find(k=>k.id===id);
const props=mine=>(A.d.trade&&A.d.trade.list||[]).filter(x=>!!x.mine===!!mine&&mate(x.who)&&itm(x.give)&&itm(x.get));
const farOff=(a,b)=>Math.abs(pr(a)-pr(b))>Math.max(3,.5*Math.max(pr(a),pr(b)));
function scambi(){
 const m=A.d.me,t=A.t,K=A.d.trade.kids||[],k=mate(t.who),one=a=>`<span class='itm'>${accI(a,48)}<b>${esc(a[2])}</b></span>`,say=x=>`tu dai ${one(itm(x.give))} e ricevi ${one(itm(x.get))}`;
 const L=k?AL.filter(a=>m.owned.includes(a[0])&&!k.owned.includes(a[0])):[],R=k?AL.filter(a=>k.owned.includes(a[0])&&!m.owned.includes(a[0])):[];
 if(!L.some(a=>a[0]===t.g))t.g=null;if(!R.some(a=>a[0]===t.r))t.r=null;
 const btn=(a,w,on,no)=>`<button class='b acc ${on?'on':''}' data-a='${w}' data-x='${a[0]}' aria-pressed='${on}' ${no?'disabled':''}>${accI(a,64)}<small>${esc(a[2])}</small><small>${pr(a)} ⭐</small></button>`,g=itm(t.g),r=itm(t.r),In=props(),Mi=props(1),wait=k&&Mi.some(x=>x.who===k.id);
 return `${In.length?`<section class='card'><h2>Proposte per te</h2>${In.map(x=>{const q=mate(x.who);return `<div class='qrow'><span>${SPEC[q.sp]} <b>${esc(q.nick)}</b> ti propone: ${say(x)}</span><span class='row'><button class='b p' data-a='tyes' data-x='${esc(x.id)}'>${t.ok===x.id?'Sì, sono sicuro':'Accetta'}</button><button class='b' data-a='tno' data-x='${esc(x.id)}'>No, grazie</button></span></div>`}).join('')}</section>`:''}
<section class='card'><h2>Proponi uno scambio</h2><p class='mu'>Un oggetto tuo per uno di un compagno. Decide lui se accettare: può anche dire di no, e va bene così.</p>${K.length?`<div class='chips' role='group' aria-label='Scegli il compagno'>${K.map(q=>`<button class='b ${t.who===q.id?'p':''}' data-a='tw' data-x='${esc(q.id)}' aria-pressed='${t.who===q.id}'>${SPEC[q.sp]} ${esc(q.nick)}</button>`).join('')}</div>`:`<p class='mu'>Non ci sono ancora compagni.</p>`}
${!k?'':wait?`<p>Hai già fatto una proposta a ${esc(k.nick)}: guarda qui sotto.</p>`:!L.length||!R.length?`<p>${!L.length?`Non hai oggetti che mancano a ${esc(k.nick)}.`:`${esc(k.nick)} non ha oggetti che ti mancano.`}</p>`:`<h3 class='mu' style='margin:16px 0 6px'>Tu dai</h3><div class='row' style='justify-content:flex-start'>${L.map(a=>btn(a,'tg',t.g===a[0])).join('')}</div>${g?`<h3 class='mu' style='margin:16px 0 6px'>${esc(k.nick)} ti dà</h3><div class='row' style='justify-content:flex-start'>${R.map(a=>btn(a,'tr',t.r===a[0],farOff(a,g))).join('')}</div>${R.some(a=>farOff(a,g))?`<p class='mu'>Quelli spenti valgono molto di più o di meno: non sarebbe uno scambio giusto.</p>`:''}`:''}${g&&r?`<p style='margin-top:16px'>Se accetta, ${say({give:t.g,get:t.r})}</p><button class='b p' data-a='toff'>🤝 Manda la proposta</button>`:''}`}</section>
${Mi.length?`<section class='card'><b>Le tue proposte</b>${Mi.map(x=>{const q=mate(x.who);return `<div class='qrow'><span>${SPEC[q.sp]} <b>${esc(q.nick)}</b>: ${say(x)}</span>${x.no?`<span class='badge'>Questa volta no</span>`:`<button class='b' data-a='tno' data-x='${esc(x.id)}'>Ritira</button>`}</div>`}).join('')}</section>`:''}`;
}
async function trade(b,msg){const n=++seq;try{const d=await rpc('student_trade',b);if(n!==seq)return;A.d=d;A.t={};toast(msg);render()}catch(e){A.t.ok=null;fail(e);if(CODE)await load();render()}}
function isola(){
 const I=A.d.isola;if(!D3())return `<section class='card'><h2>L’isola della classe</h2>${I.goal?goalBar(I.goal):''}<p class='mu'>Questo dispositivo non può mostrare l’isola in 3D.</p><div class='row'>${(I.kids||[]).map(k=>`<span class='ct'><span style='font-size:44px'>${SPEC[k.sp]}</span><b>${esc(k.nick)}</b></span>`).join('')}</div></section>`;
 return `<section class='island i3d' data-isola>${I.ev||I.goal?`<div class='itop'>${I.ev?`<div class='bn bn-festa'>${esc(I.ev.name)}</div>`:''}${I.goal?goalBar(I.goal):''}</div>`:''}${ictl(1,1)}${(I.teachers||[]).map(t=>`<span class='tc3'>${esc(t.name)}</span>`).join('')}${(I.kids||[]).map(k=>`<button class='pt3' data-a='say' data-id='${esc(k.id)}' aria-label='${esc(k.nick)}${k.me?' (il tuo)':''}'>${k.me||A.say===k.id?`<small>${k.me?'Tu':esc(k.nick)}</small>`:''}</button>`).join('')}</section><p class='mu ctr'>Trascina l’isola per girarla, usa ＋ e － per ingrandirla. Tocca un animale per salutarlo.</p>`;
}
function compiti(){
 if(A.res)return risultato();if(A.q)return domanda();if(A.vid)return video();const Q=A.d.quiz||[],K={quiz:'📝',video:'🎬',attivita:'📖'},D=d=>/^\d{4}-\d\d-\d\d$/.test(d||'')?' · entro il '+new Date(d+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'long'}):'',btn=q=>q.kind==='video'?`<button class='b p' data-a='vstart' data-x='${esc(q.id)}'>${q.sec>5?'Continua':'Guarda'}</button>`:q.kind==='attivita'?`<button class='b p' data-a='fatto' data-x='${esc(q.id)}'>Ho finito</button>`:`<button class='b p' data-a='start' data-x='${esc(q.id)}'>Inizia</button>`;
 return `<section class='card'><h2>Compiti</h2>${Q.map(q=>`<div class='qrow'><span><b>${K[q.kind]||''} ${esc(q.title)}</b>${q.note?`<br>${esc(q.note)}`:''}<br><small class='mu'>${q.kind==='video'?'video di '+mmss(q.dur):q.kind==='attivita'?'attività':+q.n+(+q.n===1?' domanda':' domande')}${q.total!=null?`${q.kind==='quiz'?` · giuste ${+q.good} su ${+q.total}`:''}${+q.won?` · +${+q.won} ⭐`:''}`:(+q.stars?` · fino a ${+q.stars} ⭐`:'')+D(q.due)}</small></span>${q.total!=null?`<span class='badge'>✔ Fatto</span>`:btn(q)}</div>`).join('')||`<p class='mu'>Nessun compito per ora.</p>`}</section>`;
}
/* Video: si può fermare e tornare indietro, mai saltare avanti. Il server accetta solo il tempo davvero passato. */
const video=()=>{const V=A.vid;return `<section class='card ctr'><h2>${esc(V.title)}</h2><div class='ytb'></div><div class='pg' style='margin-top:12px'><i id='vbar' style='width:${V.max/V.dur*100}%'></i></div><p id='vtx' class='mu' role='status'>Carico il video…</p><div class='row'><button class='b' data-a='vback'>⏪ Indietro 10 secondi</button><button class='b p' data-a='vplay'>▶ Guarda</button><button class='b' data-a='vesci'>Chiudi</button></div><p class='mu'>Puoi fermarti e tornare indietro, ma non andare avanti. Se chiudi, riprendi da qui.</p></section>`};
function vidOff(){if(A.vid){clearInterval(A.vid.iv);A.vid=null}}
async function vidOn(q){
 const V=A.vid={id:q.id,vid:q.vid,title:q.title,dur:+q.dur,max:+q.sec||0,last:0};render();scrollTo(0,0);const tx=t=>{const e=$('#vtx');if(e&&A.vid===V)e.textContent=t};
 const beat=async()=>{if(V.busy)return;V.busy=1;V.last=Date.now();try{const r=await rpc('student_task',{p_asg:V.id,p_sec:Math.floor(V.max*10)/10});if(A.vid!==V)return;if(r.done){vidOff();toast(r.won?'Bravo! Hai visto tutto: +'+r.won+' ⭐':'Bravo! Hai visto tutto il video.');await load();render()}else V.srv=r.sec}catch(e){if(A.vid!==V)return;if(e.message!=='rete'){vidOff();await load();fail(e);render()}else tx('Connessione assente: aspetto che torni…')}finally{V.busy=0}};
 try{
  V.p=await ytPlayer($('.ytb'),V.vid,{error:()=>tx('Questo video adesso non si apre. Dillo all’insegnante.'),state:s=>{if(A.vid!==V)return;const b=$("[data-a='vplay']");if(b)b.textContent=s===1?'⏸ Pausa':'▶ Guarda'}});
  if(A.vid!==V)return;if(V.max>2)V.p.seekTo(Math.max(0,V.max-2),true);await beat();if(A.vid!==V)return;tx(mmss(V.max)+' di '+mmss(V.dur));
  V.iv=setInterval(()=>{
   const s=V.p.getPlayerState(),t=V.p.getCurrentTime();if(document.hidden&&s===1){V.p.pauseVideo();return}
   if(t>V.max+2.5&&s!==0)V.p.seekTo(V.max,true);else if(s===1||s===0)V.max=Math.max(V.max,Math.min(t,V.max+2.5));
   const end=V.max>=V.dur-3||s===0;$('#vbar').style.width=Math.min(100,V.max/V.dur*100)+'%';tx(end?'Finito! Sto registrando…':mmss(V.max)+' di '+mmss(V.dur));
   if((s===1||end)&&Date.now()-V.last>(end?2500:8000))beat();
  },500);
 }catch(e){if(e.message==='rete')tx('Non riesco a raggiungere YouTube: forse questa rete lo blocca.')}
}
const fatto=(q,u)=>u!==undefined&&u!==''&&!(Array.isArray(u)&&!u.length)&&!(q.t==='ord'&&u.length<q.items.length)&&!(q.t==='mat'&&Object.keys(u).length<q.left.length);
function domanda(){
 const Q=A.q,q=Q.qs[Q.i],u=Q.u[Q.i],n=Q.qs.length,num=k=>k>=0?`<span class='ordn'>${k+1}</span>`:'';let b='';
 const opt=(i,h,on,a='pick',c=i%4)=>`<button class='b qa c${c}' style='${on?'outline:5px solid var(--text);outline-offset:3px':''}' data-a='${a}' data-x='${i}' aria-pressed='${!!on}'>${on?'✔ ':''}${h}</button>`;
 if(q.t==='mc')b=`<div class='qans'>${q.o.map((o,i)=>opt(i,esc(o),u===i)).join('')}</div>`;
 else if(q.t==='imc')b=`<div class='qans'>${q.o.map((o,i)=>opt(i,(img(o.i)?`<img src='${img(o.i)}' alt='Risposta ${i+1}'>`:'')+(o.e?`<span class='em'>${esc(o.e)}</span>`:''),u===i).replace('b qa','b qa qopt')).join('')}</div>`;
 else if(q.t==='tf')b=`<div class='qans'>${opt(1,'👍 Vero',u===1,'pick',2)}${opt(0,'👎 Falso',u===0,'pick',0)}</div>`;
 else if(q.t==='mr')b=`<div class='qans'>${q.o.map((o,i)=>opt(i,esc(o),(u||[]).includes(i),'multi')).join('')}</div><p class='mu'>Puoi sceglierne più di una.</p>`;
 else if(q.t==='num'||q.t==='txt')b=`<input id='ans' aria-label='La tua risposta' placeholder='La tua risposta' autocomplete='off' ${q.t==='num'?"inputmode='decimal'":''} value='${esc(u||'')}' style='font-size:24px;width:min(100%,420px)'>`;
 else if(q.t==='ord')b=`<div class='qans'>${q.items.map((o,i)=>`<button class='b qa c${i%4}' data-a='ord' data-x='${i}'>${num((u||[]).indexOf(i))}${esc(o)}</button>`).join('')}</div><p class='mu'>Tocca gli elementi nell’ordine giusto. Tocca di nuovo per togliere.</p>`;
 else if(q.t==='mat'){const P=u||{};b=`<div class='row' style='align-items:flex-start'><div class='qans' style='flex:1;min-width:140px'>${q.left.map((o,l)=>`<button class='b qa c0' style='${Q.sel===l?'outline:5px solid var(--text);outline-offset:3px':''}' aria-pressed='${Q.sel===l}' data-a='ml' data-x='${l}'>${P[l]!==undefined?num(l):''}${esc(o)}</button>`).join('')}</div><div class='qans' style='flex:1;min-width:140px'>${q.right.map((o,r)=>{const l=Object.keys(P).find(k=>P[k]===r);return `<button class='b qa c1' data-a='mr' data-x='${r}'>${l!==undefined?num(+l):''}${esc(o)}</button>`}).join('')}</div></div><p class='mu'>Tocca una casella a sinistra e poi la sua coppia a destra.</p>`}
 else if(q.t==='hot')b=`<div class='hotw' data-a='hot' tabindex='0' role='button' aria-label='Immagine: sposta il mirino con le frecce'><img src='${img(q.img)}' alt='Immagine della domanda'>${u?`<span class='aim' style='left:${u[0]*100}%;top:${u[1]*100}%'></span>`:''}</div><p class='mu'>Tocca il punto giusto sull’immagine.</p>`;
 const last=Q.i===n-1,miss=Q.qs.filter((x,i)=>!fatto(x,Q.u[i])).length;
 return `<div class='pg'><i style='width:${(Q.i+1)/n*100}%'></i></div><section class='card ctr'><div class='mu'>${esc(Q.title)} · domanda ${Q.i+1} di ${n}</div><h2 style='margin:12px 0'>${esc(q.q)}</h2>${q.t!=='hot'&&img(q.img)?`<img class='qimg' src='${img(q.img)}' alt='Immagine della domanda'>`:''}${b}${q.hint?`<details style='margin-top:12px'><summary>💡 Un aiuto</summary><p>${esc(q.hint)}</p></details>`:''}</section>
<div class='row'><button class='b' data-a='prev' ${Q.i?'':'disabled'}>← Indietro</button>${last?`<button class='b p' data-a='send' ${Q.busy?'disabled':''}>Consegna</button>`:`<button class='b p' data-a='next'>Avanti →</button>`}</div>${last&&miss?`<p class='mu ctr'>${miss===1?'Manca ancora una risposta':'Mancano ancora '+miss+' risposte'}. Dopo la consegna non puoi più cambiare.</p>`:last?`<p class='mu ctr'>Dopo la consegna non puoi più cambiare.</p>`:''}`;
}
function risultato(){const R=A.res;return `<section class='card ctr'><h2>Consegnato!</h2><p style='font-size:22px'>Risposte giuste: <b>${+R.good} su ${+R.total}</b></p>${+R.won?`<p style='font-size:22px'>Hai vinto ${+R.won} ⭐</p>`:''}</section><section class='card'><b>Rivediamole insieme</b>${R.sol.map((s,i)=>`<div class='qrow'><span>${R.ok[i]?'✅':'🔎'} ${esc(s.q)}${s.sol?`<br><small class='mu'>${R.ok[i]?'':'La risposta era: '}<b>${esc(s.sol)}</b></small>`:''}${s.exp?`<br><small class='mu'>💡 ${esc(s.exp)}</small>`:''}</span></div>`).join('')}</section><div class='ctr'><button class='b p' data-a='fine'>Torna ai compiti</button></div>`}
const TABS=[['casa','🏠','Il mio animale'],['negozio','🛍️','Negozio','shop'],['isola','🏝️','Isola','isola'],['compiti','📝','Compiti','quiz'],['scambi','🤝','Scambi','trade']];
function head(){
 const d=A.d;$('#hd').hidden=!d||A.closed;if(!d)return;$('#nm').textContent=d.me.nick;$('#cl').textContent=d.class;$('#st').textContent='⭐ '+d.me.stars;$('#st').setAttribute('aria-label',d.me.stars+' stelle');
 $('#nav').innerHTML=TABS.filter(t=>!t[3]||d.opt[t[3]]).map(t=>`<button class='tab ${A.v===t[0]?'on':''}' data-a='v' data-v='${t[0]}' ${A.v===t[0]?"aria-current='page'":''}><span aria-hidden='true'>${t[1]}</span>${t[2]}${t[0]==='scambi'&&props().length?` (${props().length})`:''}</button>`).join('');
}
function render(){
 if(A.vid&&A.v==='compiti'&&$('#vbar')){head();return}
 const f=document.activeElement,k=f&&f.dataset&&f.dataset.a?`[data-a='${f.dataset.a}']`+['x','v','id'].filter(p=>f.dataset[p]!==undefined).map(p=>`[data-${p}='${CSS.escape(f.dataset[p])}']`).join(''):'';
 if(A.d){const t=TABS.find(x=>x[0]===A.v);if(t[3]&&!A.d.opt[t[3]]){A.v='casa';A.q=null}}
 head();$('#app').innerHTML=A.closed?closed():!A.d?(CODE?`<p class='ctr mu' style='margin-top:20vh'>Apro il tuo zoo…</p>`:login()):{casa,negozio,isola,compiti,scambi}[A.v]();
 if(D3())Z3.mount($('#app'));if(k){const e=document.querySelector(k);if(e)e.focus({preventScroll:true})}
}
/* ---------- azioni ---------- */
async function act(a,x){const n=++seq;try{const d=await rpc('student_act',{act:a,item:x});if(n!==seq)return;const o=A.d;A.d=d;if(a==='buy'){A.try={};SUONI.voice(d.me.sp);toast('È tuo! Lo trovi nel tuo armadio.')}render();if(D3())Z3.play(A.v==='casa'?'me':'try')}catch(e){fail(e)}}
const answers=()=>A.q.qs.map((q,i)=>{const u=A.q.u[i];if(!fatto(q,u))return null;return q.t==='num'?parseFloat(String(u).replace(',','.')):q.t==='ord'?u.map(j=>q.items[j]):q.t==='mat'?q.left.map((_,l)=>q.right[u[l]]):u});
const draft=()=>{try{sessionStorage['zooQ'+A.q.id]=JSON.stringify(A.q.u)}catch{}};
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='f')enter($('#code').value,$('#keep').checked)});
document.addEventListener('input',e=>{if(e.target.id==='ans'){A.q.u[A.q.i]=e.target.value;draft()}});
document.addEventListener('keydown',e=>{const h=e.target.closest&&e.target.closest('.hotw'),m={ArrowLeft:[-.03,0],ArrowRight:[.03,0],ArrowUp:[0,-.03],ArrowDown:[0,.03]}[e.key];if(h&&m){e.preventDefault();const u=A.q.u[A.q.i]||[.5,.5];A.q.u[A.q.i]=u.map((v,i)=>Math.min(.99,Math.max(.01,v+m[i])));draft();render()}});
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-a]');if(!t||t.disabled)return;const a=t.dataset.a,x=t.dataset.x,Q=A.q;
 if(a==='esci')return out();
 if(a==='mus')return SUONI.dlg();
 if(a==='vplay'||a==='vback'){const p=A.vid&&A.vid.p;if(p&&p.getPlayerState){if(a==='vback')p.seekTo(Math.max(0,p.getCurrentTime()-10),true);else if(p.getPlayerState()===1)p.pauseVideo();else p.playVideo()}return}
 if(a==='vstart'){const q=A.d.quiz.find(y=>y.id===x);if(q)vidOn(q);return}
 if(a==='fatto'){t.disabled=true;try{const r=await rpc('student_task',{p_asg:x});toast(r.won?'+'+r.won+' ⭐':'Ottimo! L’insegnante lo vedrà.');await load()}catch(r){fail(r);await load()}render();return}
 if(a==='keep')return store.set(CODE,t.checked);
 if(a==='v'){A.v=t.dataset.v;A.res=null;vidOff();if(A.v!=='compiti')A.q=null;A.try={};A.t={};scrollTo(0,0)}
 else if(a==='ciao'||a==='festa'){SUONI.voice(A.d.me.sp);if(D3())Z3.play('me',a==='ciao'?'ciao':'happy');return}
 else if(a==='wear'||a==='buy')return act(a,x);
 else if(a==='tw')A.t={who:x};
 else if(a==='tg'||a==='tr')A.t[a[1]]=x;
 else if(a==='toff'){t.disabled=true;return trade({act:'offer',p_who:A.t.who,p_give:A.t.g,p_want:A.t.r},'Proposta mandata! Ora decide il tuo compagno.')}
 else if(a==='tyes'){if(A.t.ok!==x)A.t.ok=x;else{t.disabled=true;return trade({act:'yes',p_id:x},'Scambio fatto! Lo trovi nel tuo armadio.')}}
 else if(a==='tno'){t.disabled=true;const mine=props(1).some(p=>p.id===x);return trade({act:'no',p_id:x},mine?'Proposta ritirata.':'Va bene così: hai detto di no.')}
 else if(a==='cat'){A.c=x;delete LP.neg}
 else if(a==='rst')A.try={};
 else if(a==='try'){const c=AL.find(y=>y[0]===x)[4],w={...A.d.me.worn,...A.try};A.try[c]=w[c]===x?null:x}
 else if(a==='say'){const id=t.dataset.id;A.say=A.say===id?null:id;render();{const k=A.d.isola.kids.find(y=>y.id===id);if(k)SUONI.voice(k.sp)}if(D3())Z3.play(id,'ciao');return}
 else if(a==='start'){try{const q=await rpc('student_quiz',{p_asg:x});let u=[];try{u=JSON.parse(sessionStorage['zooQ'+x]||'[]')}catch{}A.q={...q,id:x,i:0,u};scrollTo(0,0)}catch(r){return fail(r)}}
 else if(a==='pick')Q.u[Q.i]=+x;
 else if(a==='multi'){const u=Q.u[Q.i]||[];Q.u[Q.i]=u.includes(+x)?u.filter(y=>y!==+x):u.concat(+x)}
 else if(a==='ord'){const u=Q.u[Q.i]||[];Q.u[Q.i]=u.includes(+x)?u.filter(y=>y!==+x):u.concat(+x)}
 else if(a==='ml'){Q.sel=+x;if(Q.u[Q.i])delete Q.u[Q.i][x]}
 else if(a==='mr'){if(Q.sel==null)return;const p={...Q.u[Q.i]};for(const l in p)if(p[l]===+x)delete p[l];p[Q.sel]=+x;Q.u[Q.i]=p;Q.sel=null}
 else if(a==='hot'){const b=t.querySelector('img').getBoundingClientRect();Q.u[Q.i]=[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]}
 else if(a==='next'||a==='prev'){Q.i+=a==='next'?1:-1;Q.sel=null;scrollTo(0,0)}
 else if(a==='send'){if(Q.busy)return;Q.busy=1;render();try{A.res=await rpc('student_quiz',{p_asg:Q.id,answers:answers()});try{delete sessionStorage['zooQ'+Q.id]}catch{}A.q=null;scrollTo(0,0);load()}catch(r){Q.busy=0;if(/già|più/.test(r.message)){A.q=null;load()}fail(r)}}
 else if(a==='fine')A.res=null;
 else if(a==='vesci')vidOff();
 if(A.q)draft();render();
});
addEventListener('zoo3d',()=>{
 Z3.get=id=>{const m=A.d&&A.d.me;return m&&(id==='me'?{sp:m.sp,worn:m.worn,n:m.n}:{sp:m.sp,worn:{...m.worn,...A.try},n:m.n})};
 Z3.isola=()=>{const I=A.d&&A.d.isola;return I&&{th:I.ev?I.ev.th:'day',deco:(I.dx||[]).concat(I.ev&&I.ev.deco||[]),teachers:I.teachers||[],kids:I.kids||[]}};
 render();
});
function boot(){const h=normCode(location.hash.replace('#a=','#'));if(location.hash)history.replaceState(null,'',location.pathname);if(h.length===10){Object.assign(A,{d:null,q:null,res:null,v:'casa'});enter(h,store.keep()&&store.get()===h)}else{CODE=store.get();if(CODE)load()}render()}
addEventListener('hashchange',()=>{if(location.hash.length>1)boot()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&CODE)load()});
setInterval(()=>{if(CODE&&!document.hidden)load()},10000);
boot();
