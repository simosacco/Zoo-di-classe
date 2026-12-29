/* Zoo di classe — account, cloud e condivisione tra docenti (Supabase).
   Si attiva solo se config.js è compilato e la libreria supabase è caricata. */
const CFG=window.ZOO_CONFIG||{};
let sb=null,USER=null,CL={st:'',busy:false,shr:null,err:''},_cs=null,_cu=null;
const cloudOn=()=>!!(CFG.url&&CFG.key&&window.supabase&&window.supabase.createClient);
const RNAME={owner:'Responsabile',editor:'Può modificare',viewer:'Solo lettura'};
const CKEYS=['kids','quiz','ev','dx','act','au','auc','teachers','kits','ann','annAct','log'];
const cData=s=>{const o={};CKEYS.forEach(k=>{if(s[k]!==undefined)o[k]=s[k]});return o};
const cSig=e=>JSON.stringify([e.name,cData(e.state)]);
const isDirty=e=>!!e.cid&&e.role!=='viewer'&&cSig(e)!==e.sig;
const eh=x=>esc(x==null?'':x);
function cStatus(){if(!cloudOn())return '☁ Solo su questo PC';if(!USER)return '☁ Accedi';const n=String(USER.name||'').split(' ')[0];return '☁ '+n+(CL.st==='err'?' ⚠️':CL.busy?' …':' ✓')}
const rs=()=>{const a=document.getElementById('acc');if(a)a.textContent=cStatus()};
function cloudGuard(){if(CL.shr&&!DB.list.some(c=>c.cid===CL.shr.id))CL.shr=null}
const errTxt=x=>{const m=String((x&&x.message)||x);return /fetch|network/i.test(m)?'Nessuna connessione: riprovo da solo appena torna':m};
const ok=r=>{if(r.error)throw r.error;return r.data};
// Tutte le operazioni online passano da questa coda, una alla volta: così salvataggi, controlli e scelte sui conflitti non si accavallano.
let Q=Promise.resolve();
const run=fn=>Q=Q.then(async()=>{CL.busy=true;rs();try{await fn();CL.st='ok';CL.err='';return true}catch(e){CL.st='err';CL.err=errTxt(e);return false}finally{CL.busy=false;rs()}});
const go=fn=>{run(fn).then(good=>{if(!good)S.toast='⚠️ '+eh(CL.err);render()})};

function cloudInit(){
 if(!cloudOn())return;
 try{sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}})}catch(e){CL.st='err';CL.err='Configurazione non valida';return}
 sb.auth.getSession().then(r=>onSess(r&&r.data&&r.data.session)).catch(()=>{});
 sb.auth.onAuthStateChange((ev,s)=>{setTimeout(()=>{if(ev==='SIGNED_IN'||ev==='SIGNED_OUT'||ev==='USER_UPDATED')onSess(s)},0)});
 setInterval(cloudPoll,15000);
 document.addEventListener('visibilitychange',()=>{if(!USER)return;if(document.hidden){clearTimeout(_cs);run(pushAll)}else cloudPoll()});
 const er=new URLSearchParams(location.search).get('error_description');if(er){note('Accesso non riuscito: '+er.slice(0,200));history.replaceState({},'',location.pathname)}
}
async function onSess(s){
 const u=s&&s.user?s.user:null;
 if(!u){if(USER){USER=null;CL.st='';render()}return}
 if(USER&&USER.id===u.id)return;
 const m=u.user_metadata||{};
 USER={id:u.id,email:String(u.email||'').toLowerCase(),name:m.full_name||m.name||u.email||'',pic:m.avatar_url||m.picture||''};
 await run(async()=>{ok(await sb.rpc('accept_invites'));await pullUD();await pullAll();await pushAll()});
 if(/[?&]code=/.test(location.search))history.replaceState({},'',location.pathname);
 render();
}
function newEntry(c,role){
 const e={id:'c'+Date.now()+Math.floor(Math.random()*1e4),cid:c.id,role:role,rev:c.rev,name:c.name,state:fix(Object.assign(mk(),JSON.parse(JSON.stringify(c.data||{})))),sig:''};
 e.sig=cSig(e);return e;
}
function applyRemote(e,c){
 Object.keys(c.data||{}).forEach(k=>{if(CKEYS.includes(k))e.state[k]=clean(c.data[k],k)});
 if(e.id===DB.cur)UNDO.length=0;
 e.name=c.name;e.rev=c.rev;e.sig=cSig(e);
}
const fetchClass=async cid=>ok(await sb.from('classes').select('id,name,data,rev').eq('id',cid).single());
// Prima chiede solo ruoli e versioni (leggero), poi scarica soltanto le classi cambiate. Restituisce true se qualcosa è cambiato.
async function pullAll(){
 const ms=(ok(await sb.from('class_members').select('role,classes(id,rev)').eq('user_id',USER.id))||[]).filter(m=>m.classes);
 let ch=false;
 for(const m of ms){
  const cid=m.classes.id,e=DB.list.find(x=>x.cid===cid);
  if(!e){DB.list.push(newEntry(await fetchClass(cid),m.role));ch=true;continue}
  if(e.role!==m.role){e.role=m.role;ch=true}
  if(m.classes.rev>e.rev){const c=await fetchClass(cid);if(isDirty(e))await cConflict(e,c);else applyRemote(e,c);ch=true}
 }
 const ids=ms.map(m=>m.classes.id),lost=DB.list.filter(e=>e.cid&&!ids.includes(e.cid));
 lost.forEach(e=>{e.cid=null;e.role='owner';e.sig=''});
 if(lost.length){S.toast='Una classe non è più online o non è più condivisa con te: qui ne resta una copia.';ch=true}
 savePlain();return ch;
}
function cConflict(e,r){
 return new Promise(res=>{dlg('Un altro docente ha modificato la classe “'+e.name+'” mentre la modificavi. Quale versione vuoi tenere?',[
  ['Usa quella online',()=>{applyRemote(e,r);res()}],
  ['Tieni la mia',()=>{e.rev=r.rev;e.sig='';res()}]])});
}
async function pushOne(e){
 while(USER&&isDirty(e)){
  const sig=cSig(e),rev=ok(await sb.rpc('save_class',{cid:e.cid,expected:e.rev,new_name:e.name,new_data:cData(e.state)}));
  if(rev===-1){await cConflict(e,await fetchClass(e.cid));render()}
  else{e.rev=rev;e.sig=sig;savePlain()}
 }
}
async function pushAll(){for(const e of DB.list.slice())await pushOne(e);await pushUD()}
function cloudSched(){
 if(!USER)return;clearTimeout(_cs);
 _cs=setTimeout(()=>{if(DB.list.some(isDirty)||JSON.stringify(udata())!==_cu)run(pushAll)},1500);
}
function cloudPoll(){
 if(!USER||CL.busy||document.hidden)return;
 let ch=false;run(async()=>{ch=await pullAll();await pushAll()}).then(()=>{if(ch){S.toast=S.toast||'🔄 Aggiornato con le ultime modifiche online';render()}});
}
const udata=()=>({kitMode:DB.kitMode,gkits:DB.gkits,snd:DB.snd});
async function pullUD(){
 const r=await sb.from('user_data').select('data').eq('user_id',USER.id).maybeSingle();
 if(r.error)throw r.error;
 if(r.data&&r.data.data){const d=r.data.data;if(d.kitMode)DB.kitMode=d.kitMode;if(Array.isArray(d.gkits))DB.gkits=clean(d.gkits);if(typeof d.snd==='boolean')DB.snd=d.snd;_cu=JSON.stringify(udata())}
 else await pushUD();
}
async function pushUD(){
 if(!USER)return;const s=JSON.stringify(udata());if(s===_cu)return;
 ok(await sb.from('user_data').upsert({user_id:USER.id,data:udata(),updated_at:new Date().toISOString()}));_cu=s
}
async function loadShare(cid){
 const m=await sb.from('class_members').select('user_id,email,role').eq('class_id',cid);
 const i=await sb.from('class_invites').select('email,role').eq('class_id',cid);
 CL.shr={id:cid,members:ok(m),invites:ok(i)};
}
function cloudCard(){
 if(!cloudOn())return `<section class='card'><b>☁ Account e condivisione tra docenti</b><p class='mu'>Il servizio online non è raggiungibile in questo momento: puoi continuare a lavorare, tutto resta salvato su questo computer. Riprova ricaricando la pagina.</p></section>`;
 if(!USER)return `<section class='card ctr'><b>☁ Account e condivisione tra docenti</b><p>Accedi con Google per salvare le classi online, usarle da più dispositivi e condividerle con altri docenti.</p><button class='b p' data-a='cgin'>Accedi con Google</button><p class='mu'>Senza accesso puoi continuare a usare il sito: i dati restano su questo computer.</p></section>`;
 return `<section class='card'><div class='top'><div class='who'>${USER.pic?`<img src='${eh(USER.pic)}' alt=''>`:'☁'}<div><b>${eh(USER.name)}</b><div class='mu'>${eh(USER.email)} · ${CL.st==='err'?'⚠️ '+eh(CL.err||'errore di sincronizzazione'):CL.busy?'sincronizzo…':'✓ sincronizzato'}</div></div></div><div class='row'><button class='b' data-a='csync'>🔄 Sincronizza ora</button><button class='b' data-a='cgout'>Esci</button></div></div><details style='margin-top:10px'><summary class='mu'>Elimina il mio account</summary><p class='mu'>Cancella per sempre il tuo account, le classi online create da te e i tuoi inviti. Gli altri docenti perderanno l’accesso a quelle classi. Su questo computer resta una copia.</p><button class='b' data-a='cacc'>🗑 Elimina account e dati online</button></details></section>`;
}
function cloudRow(c){
 if(!cloudOn()||!USER)return '';
 if(!c.cid)return `<div class='row' style='justify-content:flex-start;margin:6px 0 12px'><button class='b' data-a='cup' data-id='${c.id}'>☁ Salva nel cloud per condividerla</button></div>`;
 const sh=CL.shr&&CL.shr.id===c.cid,own=c.role==='owner';
 let h=`<div class='row' style='justify-content:flex-start;margin:6px 0 12px'><button class='b ${sh?'p':''}' data-a='cshare' data-id='${c.id}'>👥 Condivisione</button>${own?`<button class='b' data-a='cdelc' data-id='${c.id}'>Elimina la copia online</button>`:`<button class='b' data-a='cleave' data-id='${c.id}'>Esci da questa classe</button>`}</div>`;
 if(!sh)return h;
 const S2=CL.shr;
 h+=`<div class='card' style='margin:0 0 12px'><b>👥 Chi può vedere questa classe</b><div class='mu'>Responsabile: gestisce tutto e le persone. Può modificare: lavora sulla classe ma non gestisce le persone. Solo lettura: guarda senza modificare.</div>`;
 h+=S2.members.map(m=>`<div class='qrow'><span>${eh(m.email)} <span class='badge'>${RNAME[m.role]||m.role}</span></span>${own&&m.role!=='owner'?`<span class='row'><button class='b' data-a='crole' data-id='${c.id}' data-u='${m.user_id}' data-r='${m.role==='editor'?'viewer':'editor'}'>${m.role==='editor'?'Passa a sola lettura':'Passa a “può modificare”'}</button><button class='b' data-a='crm' data-id='${c.id}' data-u='${m.user_id}'>Rimuovi</button></span>`:''}</div>`).join('');
 h+=S2.invites.map(i=>`<div class='qrow'><span>${eh(i.email)} <span class='badge'>invitato · ${RNAME[i.role]||i.role}</span></span>${own?`<button class='b' data-a='cinvx' data-id='${c.id}' data-e='${eh(i.email)}'>Annulla invito</button>`:''}</div>`).join('');
 if(own)h+=`<div class='row' style='margin-top:10px'><input id='cie' type='email' aria-label='Email Google del docente' placeholder='Email Google del docente da invitare'>${sel('cir',[['editor','Può modificare'],['viewer','Solo lettura']],'editor')}<button class='b p' data-a='cinv' data-id='${c.id}'>Invita</button></div><div class='mu'>Il docente vedrà la classe appena accede al sito con quell’indirizzo Google.</div>`;
 return h+'</div>';
}
// Toglie classi da questo computer lasciando sempre almeno una classe aperta.
function dropLocal(test){
 DB.list=DB.list.filter(e=>!test(e));
 if(!DB.list.length)DB.list.push({id:'c'+Date.now(),name:'Classe 1',state:fix(mk())});
 if(!DB.list.some(c=>c.id===DB.cur))useClass(DB.list[0].id);
}
// Solo su questo dispositivo; si esce anche senza rete.
async function cloudOut(){USER=null;_cu=null;CL.st='';CL.shr=null;clearTimeout(_cs);if(sb)await sb.auth.signOut({scope:'local'})}
function cloudAct(a,d){
 const ent=()=>DB.list.find(x=>x.id===d.id);
 if(a==='cgin'){if(!sb){note('Gli account non sono configurati');return false}sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname,queryParams:{prompt:'select_account'}}}).then(r=>{if(r.error)note(errTxt(r.error))});return false}
 else if(a==='cgout'){
  const out=rm=>go(async()=>{let e=null;try{await pushAll()}catch(x){e=x}if(e&&rm)throw new Error('Non riesco a salvare online le ultime modifiche, quindi non tolgo nulla: '+errTxt(e));if(rm)dropLocal(x=>x.cid);await cloudOut()});
  dlg('Vuoi togliere le classi online da questo computer? Se lo usano altre persone è meglio di sì: le ritrovi al prossimo accesso.',[['Esci e toglile',()=>out(true)],['Esci e lasciale qui',()=>out(false)],['Annulla',NO,1]]);return false}
 else if(a==='cacc'){ask('Eliminare per sempre il tuo account e tutte le tue classi online? Non si può annullare.',()=>go(async()=>{ok(await sb.rpc('delete_account'));DB.list.forEach(e=>{if(e.cid){e.cid=null;e.role='owner';e.sig=''}});await cloudOut();S.toast='Account e dati online eliminati'}));return false}
 else if(a==='csync'){go(async()=>{ok(await sb.rpc('accept_invites'));await pullAll();await pushAll();S.toast='✓ Tutto sincronizzato'})}
 else if(a==='cdel'&&ent().cid){
  const e=ent(),own=e.role==='owner';
  if(!USER)ask('Togliere questa classe dal computer? La copia online resta e torna quando accedi.',()=>{dropLocal(x=>x===e);render()});
  else ask(own?'Eliminare la classe, anche online? La perderanno anche i docenti con cui la condividi. Non si può annullare.':'Uscire da questa classe e toglierla dal computer? Gli altri docenti la mantengono.',()=>go(async()=>{
   ok(await(own?sb.from('classes').delete().eq('id',e.cid):sb.from('class_members').delete().eq('class_id',e.cid).eq('user_id',USER.id)));dropLocal(x=>x===e);CL.shr=null}));
  return false}
 else if(a==='cup'){go(async()=>{const e=ent(),r=await sb.rpc('create_class',{new_name:e.name,new_data:cData(e.state)});if(r.error)throw r.error;e.cid=r.data.id;e.rev=r.data.rev;e.role='owner';e.sig=cSig(e);CL.st='ok';S.toast='☁ Classe salvata nel cloud'})}
 else if(a==='cshare'){const e=ent();if(CL.shr&&CL.shr.id===e.cid)CL.shr=null;else go(async()=>{await loadShare(e.cid)})}
 else if(a==='cinv'){const e=ent(),em=String(($('#cie').value||'')).trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){note('Scrivi un indirizzo email valido');return false}
  go(async()=>{const r=await sb.from('class_invites').upsert({class_id:e.cid,email:em,role:$('#cir').value,invited_by:USER.id});if(r.error)throw r.error;await loadShare(e.cid);S.toast='✉️ Invito creato per '+eh(em)})}
 else if(a==='crm'){const e=ent();ask('Rimuovere questa persona dalla classe?',()=>go(async()=>{const r=await sb.from('class_members').delete().eq('class_id',e.cid).eq('user_id',d.u);if(r.error)throw r.error;await loadShare(e.cid)}))}
 else if(a==='crole'){const e=ent();go(async()=>{const r=await sb.from('class_members').update({role:d.r}).eq('class_id',e.cid).eq('user_id',d.u);if(r.error)throw r.error;await loadShare(e.cid)})}
 else if(a==='cinvx'){const e=ent();go(async()=>{const r=await sb.from('class_invites').delete().eq('class_id',e.cid).eq('email',d.e);if(r.error)throw r.error;await loadShare(e.cid)})}
 else if(a==='cleave'){const e=ent();ask('Uscire da questa classe? Ne resterà una copia sul tuo computer.',()=>go(async()=>{const r=await sb.from('class_members').delete().eq('class_id',e.cid).eq('user_id',USER.id);if(r.error)throw r.error;e.cid=null;e.role='owner';e.sig='';CL.shr=null}))}
 else if(a==='cdelc'){const e=ent();ask('Eliminare la copia online? Chi la condivide con te la perderà. Sul tuo computer resta una copia.',()=>go(async()=>{const r=await sb.from('classes').delete().eq('id',e.cid);if(r.error)throw r.error;e.cid=null;e.role='owner';e.sig='';CL.shr=null}))}
 else return 'n';
}
cloudInit();
