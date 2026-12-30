/* Lato docente: modelli ammessi, elenco degli alunni, gruppi, assenze, motivi delle stelle, scheda dell’alunno, timer. Le azioni iniziano per “jk”. */
/* ---------- modelli di animali ammessi nella classe ---------- */
// Una scelta fatta quando i modelli erano 50 (senza “nv”) vale anche per le creature nate da quei modelli: chi voleva solo animali veri continua ad avere solo quelli.
let _ns={};const noSet=()=>{const L=S.shop.nosp||[],nv=!!S.shop.nv;if(_ns.L!==L||_ns.nv!==nv){const x=new Set(L);if(!nv&&L.length){const vero=FANT.every(i=>x.has(i));SPB.forEach((b,i)=>{if(x.has(b)||vero&&isFant(i))x.add(i)})}_ns={L,nv,x}}return _ns.x};
const noSp=()=>[...noSet()],spOk=i=>!noSet().has(i);
// Se due docenti insieme li tolgono tutti, tornano validi tutti: un uovo deve sempre potersi aprire.
const spL=()=>{const A=SPEC.map((_,i)=>i),L=A.filter(spOk);return L.length?L:A};
// A caso tra i modelli ammessi, partendo da quelli che in classe si vedono meno.
// Prima si sceglie la famiglia (i 50 modelli), così una classe resta varia, poi una creatura di quella famiglia.
function spRnd(no=-1){const cn={},cb={};S.kids.forEach(k=>{cn[k.sp]=(cn[k.sp]||0)+1;cb[SPB[k.sp]]=(cb[SPB[k.sp]]||0)+1});let L=spL().filter(i=>i!==no);if(!L.length)L=spL();const min=(A,f)=>{const m=Math.min(...A.map(f));return A.filter(x=>f(x)===m)},pick=A=>A[Math.floor(Math.random()*A.length)],b=pick(min([...new Set(L.map(i=>SPB[i]))],b=>cb[b]||0));return pick(min(L.filter(i=>SPB[i]===b),i=>cn[i]||0))}
const spCmp=(a,b)=>SPB[a]===SPB[b]?a-b:SPN[SPB[a]].localeCompare(SPN[SPB[b]],'it'),spRow=i=>[i,SPEC[i]+' '+spName(i),spName(SPB[i])];
const spName=i=>SPN[i][0].toUpperCase()+SPN[i].slice(1),spOpt=(now=-1)=>spL().concat(now>=0&&!spOk(now)?[now]:[]).sort(spCmp).map(spRow);
const FANT=[7,8,42,43,44,45,46,47,48,49];
// Creature inventate anche se nate da un animale vero: quelle “di lava”, “d’oro”… e quelle con colori che in natura non esistono.
const FANTN=/^(Panda (di bambù|color|tigrato|miele|blu)|Lepre cornuta|Volpe magica|Pinguino (rosa|dorato)|Gufo muschiato|Orso (miele|lavanda)|Tigre (blu|rosa|smeraldo)|Mucca fragola|Giraffa (blu|a pallini|color|rosa)|Tartaruga azzurra|Polpo (limone|turchese)|Elefante (rosa|a pois)|Elefantino blu|Maialino d|Pecora (confetto|lilla)|Pulcino azzurro|Lupo della tempesta|Koala |Riccio (azzurro|di castagna|fragola)|Procione dorato|Coccodrillo blu|Ippopotamo (rosa|azzurro|verde|dorato)|Rinoceronte (viola|a pois)|Zebra (blu|rosa|verde)|Cervo muschiato|Canguro blu|Fenicottero azzurro|Balena rosa|Ape azzurra|Coccinella (rosa|blu)|Chiocciola (rosa|menta)|Lumaca limone|Pipistrello (blu|rosa|zebrato))/;
const isFant=i=>FANT.includes(SPB[i])||i>=50&&(NUOVE[i-50].f!==undefined||FANTN.test(SPN[i]));
// Filtro del catalogo: tutti, i 50 di partenza, una famiglia speciale (“di lava”) o tutte le creature nate da un modello.
const spF=()=>{const v=LF.spf||'';return v===''?SPN.map((_,i)=>i).sort(spCmp):v==='b'?SPN.slice(0,50).map((_,i)=>i):v[0]==='f'?NUOVE.flatMap((x,i)=>x.f===+v.slice(1)?[i+50]:[]):SPN.flatMap((_,i)=>SPB[i]===+v?[i]:[])};
const spFL=()=>[['','Tutte le famiglie'],['b','I 50 di partenza'],..._FAM.map((x,i)=>['f'+i,x[0][0].toUpperCase()+x[0].slice(1),'Speciali']),...SPN.slice(0,50).map((_,i)=>i).sort(spCmp).map(i=>[i,SPEC[i]+' '+spName(i),'Per animale'])];
document.addEventListener('change',e=>{if(e.target.id==='spf'){LF.spf=e.target.value;delete LP.sp;render()}});
function spGrid(ed){
 const off=S.kids.filter(k=>!spOk(k.sp)),L=flt('sp',spF(),i=>SPN[i]+' '+SPN[SPB[i]]);
 return `${ed?`<div class='shop' id='spbar'><p class='mu'>Scegli quali modelli possono uscire dalle uova in questa classe. Chi ha già un animale lo tiene, finché non lo cambi tu.</p><div class='row' style='justify-content:flex-start'><button class='b' data-a='jkset' data-w='all'>Tutti</button><button class='b' data-a='jkset' data-w='real'>Solo animali veri</button><button class='b' data-a='jkset' data-w='fant'>Solo creature fantastiche</button>${L.length&&L.length<SPN.length?`<button class='b' data-a='jkset' data-w='si'>Ammetti i ${L.length} trovati</button><button class='b' data-a='jkset' data-w='no'>Togli i ${L.length} trovati</button>`:''}${off.length?`<button class='b' data-a='jkoff'>🎲 Cambia ${off.length===1?'l’animale di 1 alunno':'gli animali di '+off.length+' alunni'} con un modello non ammesso</button>`:''}</div></div>`:''}<div class='row lfr'>${srcB('sp','Cerca una creatura')}${sel('spf',spFL(),LF.spf||'')}<span class='badge'>${L.length}</span></div><div class='ctg'>${pag('sp',L,i=>{const ok=spOk(i),c=S.kids.filter(k=>k.sp===i).length,on=ed?ok:catS().ysp===i;return `<button class='ct ${on&&!ed?'on':''} ${ok?'':'off'}' data-a='${ed?'jksp':'jkya'}' data-n='${i}' aria-pressed='${on}'>${D3()?p3('sp'+i,i,104,100,'g'):`<span style='font-size:52px'>${SPEC[i]}</span>`}<b>${spName(i)}</b><small>${ed?(ok?'✔ ammesso':'🚫 non ammesso'):DB.pub?'':!ok?'🚫 non ammesso':c?(c===1?'ce l’ha 1 alunno':'ce l’hanno in '+c):'&nbsp;'}</small></button>`})||`<p class='mu'>Nessuna creatura con questo nome.</p>`}</div>`;
}
/* ---------- alunni: nomi, elenco, assenze, gruppi, motivi ---------- */
// Cosa non va in un nickname, oppure una stringa vuota.
const nickKo=(v,id)=>!v?'Scrivi un nickname':/\s/.test(v)?'Usa un solo nome di fantasia, senza spazi: niente nome e cognome dei bambini':v.length>14?'Usa al massimo 14 lettere':S.kids.some(x=>x.id!==id&&x.nick.toLowerCase()===v.toLowerCase())?'Nickname già usato':'';
function addKid(nick,sp,i=0){const k={id:'k'+(Date.now()+i),nick,sp:Number.isInteger(sp)?sp:spRnd(),lv:1,stars:0,owned:[],worn:{},off:{}};S.kids.push(k);return k}
// Un elenco incollato da un foglio o da un documento: un nome per riga o separati da virgole, anche numerati.
const nickList=t=>String(t).split(/[\n,;\t]+/).map(x=>x.trim().replace(/^(?:\d+\s*[.)\-]|[-•*])\s*/,'').replace(/^\d+$/,'')).filter(Boolean);
const away=k=>k.abs===dayK(),out=k=>!!k.ex||away(k);
const WHY=['Impegno','Partecipazione','Compiti fatti','Aiuto ai compagni','Gentilezza','Ordine','Ascolto','Miglioramento'];
// I motivi del docente (S.mot) si aggiungono agli 8 di partenza. Quelli tolti restano con “off”: servono ai vecchi conteggi.
const whyL=()=>WHY.map((w,i)=>[String(i),w]).concat(lst(S.mot).map(m=>[m.id,m.name,m.off])),whyN=w=>(whyL().find(x=>!x[2]&&x[0]===String(w))||[0,''])[1];
const whyS=n=>n>0&&whyN(S.why)?' per '+(WHY[S.why]?WHY[S.why].toLowerCase():'“'+whyN(S.why)+'”'):'';
const whySel=()=>`<label>Motivo del premio ${sel('why',[['','nessuno']].concat(whyL().filter(w=>!w[2])),S.why??'')}</label><button class='b' data-a='jkmo' aria-expanded='${!!S.mo}'>✏️ I tuoi motivi</button>`;
function motCard(){
 const L=lst(S.mot).filter(m=>!m.off),o=DB.list.some(c=>c.id!==DB.cur&&!(c.cid&&c.role==='viewer'));
 return `<section class='card priv' id='motc'><b>I tuoi motivi</b><p class='mu'>Si aggiungono agli 8 già pronti e li ritrovi nella cronologia, nella scheda e nel Riepilogo. Descrivi il gesto, non il bambino: niente nomi.</p>${L.map(m=>`<div class='qrow'><span>${esc(m.name)}</span><button class='b' data-a='jkmd' data-id='${m.id}' aria-label='Togli il motivo ${esc(m.name)}'>🗑</button></div>`).join('')}<div class='row' style='margin-top:10px'><input id='mon' maxlength='40' placeholder='Es. Ha aspettato il suo turno' aria-label='Nuovo motivo' autocomplete='off'><button class='b p' data-a='jkma'>Aggiungi</button><button class='b' data-a='jkmo'>Chiudi</button></div>${o?`<label class='in' style='margin-top:6px'><input type='checkbox' id='moa'>Aggiungilo anche alle altre mie classi</label>`:''}</section>`;
}
function addMot(s,name,id){s.mot=lst(s.mot);const m=s.mot.find(x=>String(x.name).toLowerCase()===name.toLowerCase());if(m){delete m.off;return m.id}s.mot.push({id,name});return id}
const grpL=()=>[...new Set(S.kids.map(k=>k.g).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'it',{numeric:true}));
const grpBar=()=>{const G=grpL();return G.length?`<div class='row' id='grps' style='margin-top:12px;justify-content:flex-start'><b>👥 Gruppi</b>${G.map(g=>`<button class='b' data-a='jkg' data-g='${esc(g)}'>${esc(g)} (${S.kids.filter(k=>k.g===g).length})</button>`).join('')}</div>`:''};
const addMany=()=>`<section class='card priv' id='many'><b>Aggiungi tanti alunni insieme</b><p class='mu'>Scrivi o incolla un nickname per riga. Solo nomi di fantasia, senza cognomi: le righe con due parole vengono saltate.</p><textarea id='klx' rows='6' placeholder='Luna&#10;Leo&#10;Cometa'></textarea><div class='row' style='margin-top:8px'><button class='b p' data-a='jkadd'>Aggiungi tutti</button><button class='b' data-a='jkl'>Chiudi</button></div></section>`;
/* ---------- scheda dell’alunno ---------- */
function scheda(){
 const k=S.kids.find(x=>x.id===S.sel);if(!k){S.view='classe';return classe()}
 const T=stuT(),n=esc(k.nick),D=Array.from({length:30},(_,i)=>dayK(Date.now()-(29-i)*864e5)),st=D.map(d=>(S.days[d]&&S.days[d][k.id]||{}).stars||0),mx=Math.max(1,...st),W=whyL().map(([i,w])=>[w,Object.values(S.days).reduce((s,x)=>s+(x[k.id]&&+x[k.id]['w'+i]||0),0)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 const L=S.log.filter(e=>e.x.startsWith(k.nick+' ')||e.x.startsWith(k.nick+':')).slice(0,30),C=DB.list.filter(c=>c.id!==DB.cur&&!(c.cid&&c.role==='viewer')).map(c=>[c.id,c.name]);
 return `<div class='priv'><section class='card'><div class='top'><button class='b' data-a='view' data-v='classe'>← Indietro</button><button class='b' data-a='open' data-id='${k.id}'>👗 Armadio</button></div><div class='ctr'><div class='big ${D3()?'d3':''}'>${pet(k,120)}</div>${giro()}<h2>${n}</h2><div class='mu'>Livello ${k.lv} · ⭐ ${k.stars}${k.g?' · 👥 '+esc(k.g):''}${away(k)?' · 🏠 assente oggi':''}${k.ex?' · 🚫 escluso dai premi':''}</div></div>
<div class='row' style='margin-top:12px'><button class='b' data-a='jkn' data-id='${k.id}'>✏️ Cambia nickname</button><button class='b' data-a='jka' data-id='${k.id}' aria-pressed='${away(k)}'>${away(k)?'✅ È presente':'🏠 Assente oggi'}</button><button class='b' data-a='pex' data-id='${k.id}'>${k.ex?'✅ Riammetti ai premi':'🚫 Escludi dai premi'}</button><label>Animale ${sel('sps',spOpt(k.sp),k.sp)}</label></div></section>
<section class='card' id='kst'><b>Stelle negli ultimi 30 giorni</b><div class='brs' role='img' aria-label='${st.reduce((a,b)=>a+b,0)} stelle negli ultimi 30 giorni'>${D.map((d,i)=>`<span title='${dateIt(d)}: ${st[i]}'><i style='height:${st[i]/mx*100}%'></i></span>`).join('')}</div><div class='top mu'><span>${dateIt(D[0])}</span><span>oggi</span></div>${W.length?`<p><b>Per cosa le ha ricevute</b> <span class='mu'>(ultimi 4 mesi)</span></p>${W.map(w=>`<div class='qrow'><span>${esc(w[0])}</span><b>${w[1]} ⭐</b></div>`).join('')}`:`<p class='mu'>Se nella pagina Classe scegli un “Motivo del premio”, qui vedi per cosa ha ricevuto le stelle.</p>`}</section>
<section class='card' id='kas'><b>Compiti</b>${S.asg.length&&T?S.asg.map(a=>{const r=T.res.find(x=>x.kid===k.id&&x.asg===a.id),z=S.quiz.find(x=>x.id===a.quiz);return `<div class='qrow'><span>${esc(a.title||z&&z.title||'Compito')}</span><span class='badge'>${!r?'non ancora fatto':Array.isArray(r.detail)&&r.detail.length?r.good+' su '+r.total+' giuste':'✔ fatto'}</span></div>`}).join(''):`<p class='mu'>${S.asg.length?'Per vedere i risultati la classe deve essere online.':'Nessun compito assegnato.'}</p>`}</section>
<section class='card' id='kno'><b>Appunti del docente</b><p class='mu'>Gli alunni non li vedono mai. Li vedono i docenti con cui condividi la classe. Non scrivere cognomi, notizie sulla salute o sulla famiglia.</p><textarea id='knt' rows='4' maxlength='500' data-note='${k.id}' placeholder='Es. Lavora bene in coppia. Rivedere le tabelline.'>${esc(k.note||'')}</textarea></section>
<section class='card'><b>Ultime azioni</b>${L.length?L.map(e=>`<div class='qrow'><span>${esc(e.x)}</span><small class='mu'>${new Date(e.t).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'})}</small></div>`).join(''):`<p class='mu'>Ancora niente.</p>`}</section>
${C.length?`<section class='card'><b>Sposta in un’altra classe</b><p class='mu'>Porta con sé animale, stelle, accessori e appunti. Se ha una tessera, va creata di nuovo nella classe nuova.</p><div class='row' style='justify-content:flex-start'>${sel('kmv',C,C[0][0])}<button class='b' data-a='jkm' data-id='${k.id}'>Sposta</button></div></section>`:''}</div>`;
}
/* ---------- timer per la LIM ---------- */
let TMR=null;
const timerCard=()=>`<section class='card priv' id='timc'><b>⏱ Timer</b><p class='mu'>Un conto alla rovescia grande, visibile in ogni pagina e a schermo intero.</p><div class='row'>${[1,2,3,5,10,15,20,30].map(m=>`<button class='b' data-a='jkt' data-n='${m}'>${m} min</button>`).join('')}<button class='b' data-a='jkt' data-n='0'>Altro…</button></div></section>`;
function timerOff(){if(TMR){clearInterval(TMR.iv);TMR.el.remove();TMR=null}}
function timerOn(min){
 timerOff();const el=document.createElement('div');el.id='tmr';el.innerHTML=`<b role='timer'></b><button class='b' aria-label='Pausa'>⏸</button><button class='b' aria-label='Chiudi il timer'>✕</button>`;document.body.append(el);
 const T=TMR={el,left:min*6e4,end:Date.now()+min*6e4,iv:0},[p,x]=el.querySelectorAll('button');x.onclick=timerOff;
 p.onclick=()=>{if(T.end){T.left=Math.max(0,T.end-Date.now());T.end=0}else T.end=Date.now()+T.left;p.textContent=T.end?'⏸':'▶';p.setAttribute('aria-label',T.end?'Pausa':'Riprendi')};
 const tick=()=>{if(!T.end)return;const s=Math.max(0,Math.ceil((T.end-Date.now())/1000));el.firstChild.textContent=s?mmss(s):'Tempo!';el.classList.toggle('fine',s<=10);if(!s){clearInterval(T.iv);p.remove();[523,659,784,1047].forEach((f,i)=>tone(f,.35,i*180))}};
 tick();T.iv=setInterval(tick,200);
}
/* ---------- azioni ---------- */
function kidAct(a,d){
 const k=S.kids.find(x=>x.id===d.id),M=S.kids.filter(x=>S.msel.includes(x.id));
 if(a==='jksp'){const i=+d.n,L=noSp();if(spOk(i)&&spL().length<2){note('Lascia almeno un modello');return false}S.shop={...S.shop,nv:1,nosp:spOk(i)?L.concat(i):L.filter(x=>x!==i)}}
 else if(a==='jkset'){let L=[];if(d.w==='real'||d.w==='fant')L=SPEC.map((_,i)=>i).filter(i=>isFant(i)===(d.w==='real'));else if(d.w!=='all'){const T=new Set(flt('sp',spF(),i=>SPN[i]+' '+SPN[SPB[i]]));L=noSp().filter(i=>!T.has(i));if(d.w==='no')L.push(...T)}if(L.length>=SPEC.length){note('Lascia almeno un modello');return false}S.shop={...S.shop,nv:1,nosp:L}}
 else if(a==='jkoff'){pushU();const L=S.kids.filter(x=>!spOk(x.sp));L.forEach(x=>{x.sp=spRnd()});lg('Cambiato l’animale a '+L.length+' alunni');S.toast='🎲 Fatto: “Annulla” nella pagina Classe torna indietro'}
 else if(a==='jkya')catS().ysp=+d.n;
 else if(a==='jkl')S.kl=!S.kl;
 else if(a==='jkadd'){const L=nickList($('#klx').value),ko=[];let n=0;if(!L.length){note('Scrivi almeno un nickname');return false}pushU();L.slice(0,60).forEach((v,i)=>{if(nickKo(v))ko.push(v);else{addKid(v,null,i);n++}});if(n)lg('Aggiunti '+n+' alunni');S.kl=!!ko.length;S.drafts['classe:klx']=ko.join('\n');S.toast=(n?'🥚 '+(n===1?'Aggiunto 1 alunno':'Aggiunti '+n+' alunni')+'. ':'')+(ko.length?ko.length+' da correggere: due parole, più di 14 lettere o nome già usato.':'')}
 else if(a==='jks'){S.sel=d.id;S.view='scheda';stuOpen();scrollTo(0,0)}
 else if(a==='jkn'&&k){askText('Nuovo nickname per '+k.nick,k.nick,v=>{v=v.trim();const e=nickKo(v,k.id);if(e)return note(e);if(v!==k.nick){pushU();lg(k.nick+' ora si chiama '+v);k.nick=v;render()}});return false}
 else if(a==='jka'&&k){if(away(k))delete k.abs;else k.abs=dayK()}
 else if(a==='jkas'){const all=M.length&&M.every(away);M.forEach(x=>{if(all)delete x.abs;else x.abs=dayK()});S.toast=all?'Segnati presenti':'🏠 Segnati assenti per oggi: i premi alla classe non li contano'}
 else if(a==='jkg'){S.selmode=true;S.msel=S.kids.filter(x=>x.g===d.g).map(x=>x.id)}
 else if(a==='jkgs'){if(!M.length){note('Prima tocca gli alunni da mettere insieme');return false}askText('Nome del gruppo (vuoto per toglierli dal gruppo)',M[0].g||'',v=>{pushU();v=v.trim().slice(0,30);M.forEach(x=>{if(v)x.g=v;else delete x.g});render()});return false}
 else if(a==='jkdl'){if(!M.length){note('Prima tocca gli alunni da eliminare');return false}const nn=M.slice(0,6).map(x=>x.nick).join(', ')+(M.length>6?' e altri '+(M.length-6):'');ask('Eliminare '+(M.length===1?nn:M.length+' alunni ('+nn+')')+' dalla classe, con stelle e accessori? Subito dopo puoi ancora premere “Annulla”.',()=>{pushU();S.kids=S.kids.filter(x=>!M.includes(x));S.msel=[];lg((M.length===1?'Eliminato ':'Eliminati ')+nn);S.toast='🗑 '+(M.length===1?'Eliminato 1 alunno':'Eliminati '+M.length+' alunni')+': “Annulla” li riporta';render()});return false}
 else if(a==='jkgr'){askText('In quanti gruppi dividere gli alunni presenti?','4',v=>{const n=Math.round(+v),L=S.kids.filter(x=>!away(x));if(!(n>1&&n<=L.length))return note('Scrivi un numero da 2 a '+L.length);pushU();S.kids.forEach(x=>{delete x.g});shuf(L.length).forEach((j,i)=>{L[j].g='Gruppo '+(i%n+1)});render()});return false}
 else if(a==='jkm'&&k){const c=DB.list.find(x=>x.id===$('#kmv').value);if(!c)return false;if(c.state.kids.some(x=>x.id===k.id||x.nick.toLowerCase()===k.nick.toLowerCase())){note('In “'+c.name+'” c’è già un alunno con questo nickname');return false}
  ask('Spostare '+k.nick+' in “'+c.name+'”?',()=>{const t=c.state;t.kids.push(JSON.parse(JSON.stringify(k)));for(const q in S.days)if(S.days[q][k.id]){(t.days[q]||(t.days[q]={}))[k.id]=S.days[q][k.id];delete S.days[q][k.id]}lst(S.mot).forEach(m=>{t.mot=lst(t.mot);if(!t.mot.some(x=>x.id===m.id))t.mot.push({...m,off:true})});S.kids=S.kids.filter(x=>x!==k);UNDO.length=0;lg(k.nick+' spostato in “'+c.name+'”');S.view='classe';S.toast='✅ '+esc(k.nick)+' è in “'+esc(c.name)+'”';render()});return false}
 else if(a==='jkmo'){S.mo=!S.mo;S.selx=false;if(S.mo)setTimeout(()=>{const e=$('#mon');if(e){e.scrollIntoView({block:'center'});e.focus({preventScroll:true})}})}
 else if(a==='jkma'){const v=$('#mon').value.trim().slice(0,40),all=$('#moa')&&$('#moa').checked,id='m'+Date.now();if(!v)return false;if(WHY.some(w=>w.toLowerCase()===v.toLowerCase())){note('Questo motivo c’è già');return false}if(lst(S.mot).filter(m=>!m.off).length>=30){note('Al massimo 30 motivi: togline uno');return false}
  S.why=addMot(S,v,id);if(all)DB.list.filter(c=>c.id!==DB.cur&&!(c.cid&&c.role==='viewer')).forEach(c=>addMot(c.state,v,id));$('#mon').value='';delete S.drafts[S.view+':mon'];S.toast='✅ Motivo aggiunto e già scelto: vale per i prossimi premi'}
 else if(a==='jkmd'){const m=lst(S.mot).find(x=>x.id===d.id);if(m){m.off=true;if(S.why===m.id)S.why=''}}
 else if(a==='jkt'){const n=+d.n;if(n)timerOn(n);else askText('Quanti minuti?','',v=>{const m=parseFloat(String(v).replace(',','.'));if(m>0&&m<=180)timerOn(m);else note('Scrivi un numero di minuti da 1 a 180')});return false}
}
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='why'){S.why=t.value;savePlain()}
 else if(t.dataset.note){const k=S.kids.find(x=>x.id===t.dataset.note);if(k&&roleCur()!=='viewer'){const v=t.value.trim().slice(0,500);if(v)k.note=v;else delete k.note;save()}}
 else if(t.dataset.rr){const a=AL.find(x=>x[0]===t.dataset.rr),r={...(S.shop.rar||{})};if(+t.value===rar(a[3]))delete r[a[0]];else r[a[0]]=+t.value;S.shop={...S.shop,rar:r};render()}
});
