/* Condividere con i colleghi: per email (una o più persone), con un codice o con un file.
   Tutto ciò che arriva da fuori passa da “sano”: resta solo ciò che il sito conosce, nella forma giusta. Le azioni iniziano per “jsh”. */
const nInt=(v,a,b,d=a)=>{v=Math.round(+v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const sTx=(v,n)=>typeof v==='string'||typeof v==='number'?String(v).slice(0,n):'',lst=v=>Array.isArray(v)?v:[],ob=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const accOk=x=>AL.some(a=>a[0]===x),decOk=x=>DECO.includes(x)?x:'',imgOk=v=>typeof v==='string'&&/^data:image\/(?:png|jpe?g|webp|gif);base64,[\w+/=]+$/.test(v),idOk=v=>/^[\w-]{1,40}$/.test(v)?String(v):'';
const wornOk=w=>Object.fromEntries(Object.keys(ACC).filter(c=>ACC[c].some(a=>a[0]===ob(w)[c])).map(c=>[c,w[c]]));
function saneQ(x){
 x=ob(x);const q={t:x.t,q:sTx(x.q,2000)},A=(v,n)=>lst(v).map(y=>sTx(y,500)).filter(Boolean).slice(0,n),i=v=>Number.isInteger(+v)&&v!==null&&v!=='';let ok=!!q.q;
 if(x.t==='mc'||x.t==='mr'){q.o=A(x.o,8);q.a=x.t==='mc'?+x.a:[...new Set(lst(x.a).map(Number))].filter(n=>q.o[n]!==undefined);ok=ok&&q.o.length>1&&q.o.length===lst(x.o).length&&(x.t==='mc'?i(x.a)&&q.o[q.a]!==undefined:q.a.length>0)}
 else if(x.t==='imc'){q.o=lst(x.o).slice(0,8).map(y=>{const e=sTx(ob(y).e,16),r={};if(e)r.e=e;if(imgOk(ob(y).i))r.i=y.i;return r});q.a=+x.a;ok=ok&&q.o.length>1&&q.o.every(y=>y.e||y.i)&&!!q.o[q.a]}
 else if(x.t==='tf')q.a=+x.a?1:0;
 else if(x.t==='num'){q.a=+x.a;q.tol=Math.max(0,+x.tol||0);ok=ok&&Number.isFinite(q.a)&&x.a!==null}
 else if(x.t==='txt'){q.acc=A(x.acc,20);ok=ok&&q.acc.length>0}
 else if(x.t==='ord'){q.items=A(x.items,8);ok=ok&&q.items.length>1}
 else if(x.t==='mat'){q.pairs=lst(x.pairs).slice(0,6).map(p=>[sTx(lst(p)[0],300),sTx(lst(p)[1],300)]);ok=ok&&q.pairs.length>1&&q.pairs.every(p=>p[0]&&p[1])}
 else if(x.t==='hot'){q.rect=lst(x.rect).map(Number);ok=ok&&imgOk(x.img)&&q.rect.length===4&&q.rect.every(n=>n>=0&&n<=1)}
 else if(x.t!=='voce')ok=false;
 if(!ok)return null;if(imgOk(x.img))q.img=x.img;if(+x.time)q.time=nInt(x.time,5,600);if(sTx(x.hint,1))q.hint=sTx(x.hint,1000);if(sTx(x.exp,1))q.exp=sTx(x.exp,2000);return q;
}
// full = copia di una classe intera: gli id di alunni e kit restano validi perché viaggiano insieme.
function sano(o,full){
 o=ob(o);const r={},id=(x,p,i)=>idOk(x.id)||p+Date.now()+i,L=(k,f)=>{if(Array.isArray(o[k]))r[k]=o[k].slice(0,500).map((x,i)=>f(ob(x),i)).filter(Boolean)};
 L('kids',(x,i)=>{const n=sTx(x.nick,14).replace(/\s/g,'');return n&&{id:id(x,'k',i),nick:n,sp:nInt(x.sp,0,SPEC.length-1),lv:nInt(x.lv,1,9999),stars:nInt(x.stars,0,99999),owned:[...new Set(lst(x.owned).filter(accOk))],worn:wornOk(x.worn),off:Object.fromEntries(Object.keys(ACC).filter(c=>ob(x.off)[c]).map(c=>[c,{x:nInt(ob(x.off[c]).x,-99,99,0),y:nInt(ob(x.off[c]).y,-99,99,0)}])),...(x.ex?{ex:true}:{})}});
 L('quiz',(x,i)=>{const p=ob(x.prize),to=['all','right'].includes(p.to)||(full&&lst(r.kids).some(k=>k.id===p.to))?p.to:'right';return {id:id(x,'z',i),title:sTx(x.title,120)||'Quiz senza titolo',mode:x.mode==='ind'?'ind':'cls',...(x.home?{home:true}:{}),qs:lst(x.qs).slice(0,200).map(saneQ).filter(Boolean),prize:{stars:nInt(p.stars,0,100),lvl:nInt(p.lvl,0,50),acc:accOk(p.acc)?p.acc:'',deco:decOk(p.deco),to,min:nInt(p.min,0,100),kit:full?idOk(p.kit):''}}});
 L('kits',(x,i)=>({id:id(x,'x',i),name:sTx(x.name,80)||'Kit',stars:nInt(x.stars,0,100),lvl:nInt(x.lvl,0,50),accs:[...new Set(lst(x.accs).filter(accOk))],deco:decOk(x.deco)}));
 L('ev',(x,i)=>({id:id(x,'e',i),name:sTx(x.name,80)||'Evento',th:TH[x.th]?x.th:'day',deco:lst(x.deco).map(e=>sTx(e,16).replace(/[<>&"'\w]/g,'')).filter(Boolean).slice(0,12),stars:nInt(x.stars,0,100),acc:accOk(x.acc)?x.acc:'',lv:nInt(x.lv,0,50),gm:['start','end','manual','none'].includes(x.gm)?x.gm:'none',given:!!(full&&x.given)}));
 L('ann',(x,i)=>({id:id(x,'a',i),title:sTx(x.title,120)||'Annuncio',text:sTx(x.text,1000),ic:sTx(x.ic,16).replace(/[<>&"'\w]/g,'')||'📣',st:ANST[x.st]?x.st:'festa'}));
 L('teachers',(x,i)=>{const l=ob(x.look),k={};for(const c of ['sk','hc','cc','tr'])if(/^#[0-9a-f]{6}$/i.test(l[c]))k[c]=l[c];if(l.hs!==undefined)k.hs=nInt(l.hs,0,20);if(l.bd!==undefined)k.bd=l.bd?1:0;if(l.w)k.w=wornOk(l.w);return {id:id(x,'t',i),name:sTx(x.name,40)||'Maestro/a',ic:['👩‍🏫','👨‍🏫','🧑‍🏫','🧙‍♀️','🧙‍♂️','🦸'].includes(x.ic)?x.ic:'👩‍🏫',show:!!x.show,...(x.walk?{walk:true}:{}),...(Object.keys(k).length?{look:k}:{})}});
 if(Array.isArray(o.dx))r.dx=[...new Set(o.dx.filter(decOk))];
 if(o.shop)r.shop={price:Object.fromEntries(Object.entries(ob(ob(o.shop).price)).filter(([k,v])=>accOk(k)&&+v>=0&&+v<1000).map(([k,v])=>[k,Math.round(+v)])),hide:[...new Set(lst(ob(o.shop).hide).filter(accOk))],rar:Object.fromEntries(Object.entries(ob(ob(o.shop).rar)).filter(([k,v])=>accOk(k)&&RAR[v]).map(([k,v])=>[k,+v])),nosp:[...new Set(lst(ob(o.shop).nosp).filter(i=>Number.isInteger(i)&&SPEC[i]))],...(ob(o.shop).nv?{nv:1}:{})};
 if(o.au!==undefined)r.au=o.au!==false;return r;
}
const nuovo=(x,p)=>Object.assign(JSON.parse(JSON.stringify(x)),{id:p+Date.now()+Math.floor(Math.random()*1e6)});
const clsName=()=>cur0().name||'Classe';
// Appunti, assenze e gruppi restano al docente: non partono mai con una copia.
const kidsPub=()=>S.kids.map(({note,abs,g,...k})=>k);
// Cosa si può mandare: [titolo, contenuto]. Con un id manda solo quell’elemento.
const PK={kits:['Kit',()=>KS()],quiz:['Quiz e questionari',()=>S.quiz],ev:['Eventi',()=>S.ev.map(e=>({...e,given:false}))],ann:['Annunci',()=>S.ann],dx:['Decorazioni',()=>S.dx],shop:['Modelli, prezzi e rarità',()=>S.shop],all:['Tutto della classe, senza alunni']};
function packOf(w,id,kids=true){
 if(w==='classe')return {title:`Classe “${clsName()}”`,kind:'classe',o:{t:'zoo-classe',v:1,name:clsName(),...(kids?{kids:kidsPub()}:{}),quiz:S.quiz,ev:S.ev,dx:S.dx,teachers:S.teachers,kits:KS(),ann:S.ann,shop:S.shop,au:S.au}};
 const o={t:'zoo-pack',v:1,da:clsName()};if(id){const x=PK[w][1]().find(y=>y.id===id);o[w]=[x];return {title:{kits:'Kit',quiz:x.home?'Questionario':'Quiz',ev:'Evento',ann:'Annuncio'}[w]+` “${x.title||x.name}”`,kind:'pack',o}}
 for(const k of w==='all'?['kits','quiz','ev','ann','dx','shop']:[w])o[k]=PK[k][1]();return {title:w==='all'?`Tutto di “${clsName()}”, senza alunni`:`${PK[w][0]} di “${clsName()}”`,kind:'pack',o};
}
function importPack(txt){
 let o;try{o=clean(JSON.parse(txt))}catch(e){note('Codice non valido');return false}
 if(o&&o.t==='zoo-full'&&o.db&&Array.isArray(o.db.list)&&o.db.list.length){ask('Questo backup sostituirà TUTTI i dati attuali. Continuare?',()=>{DB=Object.assign({kitMode:'class',gkits:[],snd:true,seen:true,pin:'',pub:false},o.db);DB.list.forEach(c=>c.state=fix(c.state));if(!DB.list.find(c=>c.id===DB.cur))DB.cur=DB.list[0].id;S=DB.list.find(c=>c.id===DB.cur).state;UNDO.length=0;render()});return false}
 if(!o||!['zoo-pack','zoo-classe'].includes(o.t)){note('Questo file non è un pacchetto di Zoo di classe');return false}
 S.toast=addPack(o);
}
function addPack(o){
 if(o.t==='zoo-classe'){const n=(sTx(o.name,70)||'Classe')+' (copia)',s=fix({...mk(),...sano(o,true)});if(DB.kitMode==='global')s.kits.forEach(addKit);DB.list.push({id:'c'+Date.now(),name:n,state:s});return `✅ Aggiunta la classe “${esc(n)}”`}
 const r=sano(o),n=[],W={kits:['kit','kit'],quiz:['quiz','quiz'],ev:['evento','eventi'],ann:['annuncio','annunci']};
 for(const k in W){let m=0;lst(r[k]).forEach(x=>{if(k==='kits'){if(addKit(x))m++}else if(k!=='quiz'||x.qs.length){S[k].push(nuovo(x,{quiz:'z',ev:'e',ann:'a'}[k]));m++}});if(m)n.push(m+' '+W[k][m>1?1:0])}
 const d=lst(r.dx).filter(e=>!S.dx.includes(e));if(d.length){S.dx=S.dx.concat(d);n.push('decorazioni')}if(r.shop){S.shop=r.shop;n.push('modelli, prezzi e rarità')}
 return n.length?'✅ Aggiunto: '+n.join(', '):'Non c’era niente di nuovo da aggiungere';
}
/* ---------- finestra “Condividi” ---------- */
// Accetta anche “Anna Rossi <anna@scuola.it>; marco@gmail.com” copiato dalla posta.
function mails(t){const g=[...new Set((String(t).match(/[^\s,;<>()"“”]+@[^\s,;<>()"“”]+/g)||[]).map(x=>x.toLowerCase().replace(/^mailto:|\.$/g,'')))],ok=g.filter(x=>/^[^@]+@[^@.]+(\.[^@.]+)+$/.test(x));return {ok,bad:g.filter(x=>!ok.includes(x))}}
// Più persone: in copia nascosta, così gli indirizzi non girano tra chi non si conosce.
const mailTo=(L,t)=>`mailto:${L.length>1?'?bcc=':''}${L.map(encodeURIComponent).join(',')}${L.length>1?'&':'?'}subject=${encodeURIComponent('Zoo di classe: '+t)}&body=${encodeURIComponent(`Ciao!\n\nSu Zoo di classe, il gioco gratuito per incoraggiare gli alunni, ti ho mandato: ${t}.\n\nPer vederlo apri ${location.origin+location.pathname} e accedi con Google usando questo indirizzo email: lo trovi in alto, pronto da accettare.`)}`;
function shareDlg(w,id){
 const P=packOf(w,id),o=document.createElement('dialog'),back=document.activeElement,on=typeof USER!=='undefined'&&USER;o.className='mdl shd';
 o.innerHTML=`<h2>Condividi</h2><p><b>${esc(P.title)}</b></p>${w==='classe'?`<p><label class='in'><input type='checkbox' id='shk' checked>Con gli alunni (nickname, livelli, stelle, accessori)</label></p>`:''}
<div data-s='1'>${on?`<label for='she'>Email Google di uno o più colleghi</label><textarea id='she' rows='2' inputmode='email' autocapitalize='off' spellcheck='false' placeholder='anna@scuola.it, marco@gmail.com'></textarea><p class='mu'>Separale con una virgola o uno spazio. Ognuno riceve una copia: la trova qui sul sito quando accede con quell’indirizzo, e decide se accettarla.</p><p role='alert' class='shr'></p><div class='row'><button class='b p' data-k='send'>Invia</button></div>`:`<p>Per mandarlo scrivendo solo l’email dei colleghi devi accedere con Google.</p>${typeof sb!=='undefined'&&sb?`<div class='row'><button class='b p' data-k='in'>Accedi con Google</button></div>`:''}`}</div>
<p class='mu' style='margin:16px 0 8px'>Oppure mandalo come preferisci:</p><div class='row'><button class='b' data-k='copy'>📋 Copia il codice</button><button class='b' data-k='file'>⬇ Scarica il file</button></div><p class='mu' style='margin-top:8px'>Chi lo riceve lo importa dalla pagina Classi.</p><div class='row'><button class='b' data-k='x'>Chiudi</button></div>`;
 const q=s=>o.querySelector(s),end=()=>{o.close();o.remove();if(back&&back.isConnected)back.focus()},cur=()=>packOf(w,id,!q('#shk')||q('#shk').checked),say=m=>{q('.shr').textContent=m};
 o.addEventListener('cancel',e=>{e.preventDefault();end()});
 o.addEventListener('click',async e=>{
  const b=e.target.closest('[data-k]');if(!b||b.disabled)return;const k=b.dataset.k;
  if(k==='x')end();else if(k==='in'){end();cloudAct('cgin',{})}
  else if(k==='copy'){end();copyTx(JSON.stringify(cur().o),'📋 Codice copiato')}
  else if(k==='file')dl('zoo-'+norm(P.title).replace(/ /g,'-').slice(0,50)+'.json',JSON.stringify(cur().o));
  else if(k==='send'){
   const m=mails(q('#she').value),c=cur();if(m.bad.length)return say('Controlla questa email: '+m.bad.join(', '));m.ok=m.ok.filter(x=>x!==USER.email);if(!m.ok.length)return say('Scrivi almeno un’email, diversa dalla tua.');
   b.disabled=true;b.textContent='Invio…';say('');
   try{ok(await sb.rpc('share_send',{p_to:m.ok,p_kind:c.kind,p_title:P.title,p_data:c.o}))}catch(x){b.disabled=false;b.textContent='Invia';return say(errTxt(x).replace('riprovo da solo appena torna','riprova tra poco'))}
   q('[data-s]').innerHTML=`<p>✅ Inviato a ${m.ok.length===1?esc(m.ok[0]):m.ok.length+' persone'}.</p><p class='mu'>Il sito non manda email: avvisale tu, a voce o con un messaggio già scritto.</p><div class='row'><a class='b p' href='${esc(mailTo(m.ok,P.title))}'>✉️ Scrivi l’avviso</a></div>`;cloudSync();
  }});
 document.body.append(o);o.showModal();
}
/* ---------- posta in arrivo ---------- */
const INB=()=>typeof CL!=='undefined'&&USER&&CL.inb||{in:[],out:[]};
function inbox(){
 const L=INB().in,ro=roleCur()==='viewer';if(!L.length||DB.pub||TO)return '';
 return `<section class='card priv' id='inb'><b>📬 Per te</b>${L.slice(0,6).map(x=>`<div class='qrow'><span><b>${esc(x.title)}</b><br><small class='mu'>da ${esc(x.from)} · ${new Date(x.at).toLocaleDateString('it-IT',{day:'numeric',month:'long'})}</small></span><span class='row'><button class='b p' data-a='jshok' data-id='${esc(x.id)}' ${ro&&x.kind!=='classe'?'disabled':''}>${x.kind==='classe'?'Aggiungi come nuova classe':`Aggiungi a “${esc(clsName())}”`}</button><button class='b' data-a='jshno' data-id='${esc(x.id)}'>Rifiuta</button></span></div>`).join('')}${L.length>6?`<p class='mu'>…e altri ${L.length-6}.</p>`:''}<p class='mu'>Accetta solo cose di persone che conosci. Si aggiungono a ciò che hai già: non si cancella nulla${L.some(x=>/^Prezzi|^Tutto/.test(x.title))?', ma i prezzi del negozio vengono sostituiti':''}.</p></section>`;
}
const outbox=()=>{const L=INB().out;return L.length?`<div style='margin-top:14px'><b>Inviati, in attesa di risposta</b>${L.map(x=>`<div class='qrow'><span>${esc(x.title)}<br><small class='mu'>${x.to.map(esc).join(', ')}</small></span><button class='b' data-a='jshx' data-id='${esc(x.id)}'>Annulla l’invio</button></div>`).join('')}</div>`:''};
function shAct(a,d){
 if(a==='jsh'){shareDlg(d.w,d.id);return false}
 const x=INB().in.find(y=>y.id===d.id),rm=k=>{CL.inb={...CL.inb,[k]:INB()[k].filter(y=>y.id!==d.id)}};
 if(a==='jshok'&&x)go(async()=>{const v=ok(await sb.rpc('share_open',{p_id:d.id}));if(!v){rm('in');S.toast='Chi l’aveva mandato lo ha ritirato';return}S.toast=addPack(clean(v));savePlain();ok(await sb.rpc('share_done',{p_id:d.id}));rm('in');cloudSched()});
 else if(a==='jshno'&&x)ask(`Rifiutare “${x.title}”?`,()=>go(async()=>{ok(await sb.rpc('share_done',{p_id:d.id}));rm('in')}));
 else if(a==='jshx')go(async()=>{ok(await sb.rpc('share_cancel',{p_id:d.id}));rm('out')});
 return false;
}
