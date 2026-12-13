/* Zoo di classe — account, cloud e condivisione tra docenti (Supabase).
   Si attiva solo se config.js è compilato e la libreria supabase è caricata. */
const CFG=window.ZOO_CONFIG||{};
let sb=null,USER=null,CL={st:'',busy:false,shr:null,err:''},_cs=null,_cu=null;
const cloudOn=()=>!!(CFG.url&&CFG.key&&window.supabase&&window.supabase.createClient);
const RNAME={owner:'Proprietaria',editor:'Può modificare',viewer:'Solo lettura'};
const CKEYS=['kids','quiz','ev','dx','act','au','auc','teachers','kits','ann','annAct','log'];
const cData=s=>{const o={};CKEYS.forEach(k=>{if(s[k]!==undefined)o[k]=s[k]});return o};
const cSig=e=>JSON.stringify([e.name,cData(e.state)]);
const isDirty=e=>cSig(e)!==e.sig;
const cEntry=()=>DB.list.find(c=>c.id===DB.cur);
const eh=x=>esc(x==null?'':x);
function cStatus(){if(!cloudOn())return '☁ Solo su questo PC';if(!USER)return '☁ Accedi';const n=String(USER.name||'').split(' ')[0];return '☁ '+n+(CL.st==='err'?' ⚠️':CL.busy?' …':' ✓')}
const rs=()=>{const a=document.getElementById('acc');if(a)a.textContent=cStatus()};
function cloudGuard(){if(CL.shr&&!DB.list.some(c=>c.cid===CL.shr.id))CL.shr=null}
const go=fn=>{fn().catch(e=>{CL.st='err';CL.err=String((e&&e.message)||e);try{S.toast='⚠️ '+eh(CL.err)}catch(x){}}).then(()=>{rs();render()})};

function cloudInit(){
 if(!cloudOn())return;
 try{sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}})}catch(e){CL.err='Configurazione non valida';return}
 sb.auth.getSession().then(r=>onSess(r&&r.data&&r.data.session)).catch(()=>{});
 sb.auth.onAuthStateChange((ev,s)=>{setTimeout(()=>{if(ev==='SIGNED_IN'||ev==='SIGNED_OUT'||ev==='USER_UPDATED')onSess(s)},0)});
 if(typeof setInterval==='function')setInterval(cloudPoll,15000);
}
async function onSess(s){
 const u=s&&s.user?s.user:null;
 if(!u){if(USER){USER=null;CL.st='';render()}return}
 if(USER&&USER.id===u.id)return;
 const m=u.user_metadata||{};
 USER={id:u.id,email:String(u.email||'').toLowerCase(),name:m.full_name||m.name||u.email||'',pic:m.avatar_url||m.picture||''};
 CL.st='';CL.busy=true;rs();
 try{await sb.rpc('accept_invites');await pullUD();await pullAll();CL.st='ok'}catch(e){CL.st='err';CL.err=String((e&&e.message)||e)}
 CL.busy=false;
 try{if(typeof location!=='undefined'&&/[?&]code=/.test(location.search))history.replaceState({},'',location.pathname)}catch(e){}
 render();
}
function newEntry(c,role){
 const e={id:'c'+Date.now()+Math.floor(Math.random()*1e4),cid:c.id,role:role,rev:c.rev,name:c.name,state:fix(Object.assign(mk(),JSON.parse(JSON.stringify(c.data||{})))),sig:''};
 e.sig=cSig(e);return e;
}
function applyRemote(e,c){
 Object.keys(c.data||{}).forEach(k=>{if(CKEYS.includes(k))e.state[k]=JSON.parse(JSON.stringify(c.data[k]))});
 e.name=c.name;e.rev=c.rev;e.sig=cSig(e);
}
async function pullAll(){
 const r=await sb.from('class_members').select('role,classes(id,name,data,rev)').eq('user_id',USER.id);
 if(r.error)throw r.error;
 const ids=[];
 for(const m of r.data||[]){
  const c=m.classes;if(!c)continue;ids.push(c.id);
  const e=DB.list.find(x=>x.cid===c.id);
  if(!e)DB.list.push(newEntry(c,m.role));
  else{e.role=m.role;if(c.rev>e.rev){if(isDirty(e))await cConflict(e,c);else applyRemote(e,c)}}
 }
 DB.list.forEach(e=>{if(e.cid&&!ids.includes(e.cid)){e.cid=null;e.role='owner';e.lost=true}});
 if(DB.list.some(e=>e.lost)){try{S.toast='Una classe non è più condivisa con te: ne resta una copia locale.'}catch(x){}DB.list.forEach(e=>delete e.lost)}
 savePlain();
}
function cConflict(e,r){
 return new Promise(res=>{modal3('Un altro docente ha modificato la classe “'+e.name+'” mentre la modificavi. Quale versione vuoi tenere?',[
  ['Usa quella online',()=>{applyRemote(e,r);res();render()}],
  ['Tieni la mia',()=>{e.rev=r.rev;e.sig='';res();pushNow(e)}]])});
}
async function pushNow(e){
 if(!USER||!e||!e.cid||e.role==='viewer'||CL.busy)return;
 const sig=cSig(e);if(sig===e.sig)return;
 CL.busy=true;rs();
 try{
  const r=await sb.rpc('save_class',{cid:e.cid,expected:e.rev,new_name:e.name,new_data:cData(e.state)});
  if(r.error)throw r.error;
  if(r.data===-1){const q=await sb.from('classes').select('id,name,data,rev').eq('id',e.cid).single();if(q.error)throw q.error;CL.busy=false;await cConflict(e,q.data)}
  else{e.rev=r.data;e.sig=sig;CL.st='ok';savePlain()}
 }catch(x){CL.st='err';CL.err=String((x&&x.message)||x)}
 CL.busy=false;rs();
 if(isDirty(e)&&CL.st==='ok')cloudSched();
}
function cloudSched(){
 if(!USER)return;clearTimeout(_cs);
 _cs=setTimeout(()=>{pushNow(cEntry());pushUD()},1500);
}
async function cloudPoll(){
 const e=cEntry();if(!USER||!e||!e.cid||CL.busy||(typeof document!=='undefined'&&document.hidden))return;
 try{
  const q=await sb.from('classes').select('id,name,data,rev').eq('id',e.cid).single();if(q.error)throw q.error;
  if(q.data.rev>e.rev){if(isDirty(e))await cConflict(e,q.data);else{applyRemote(e,q.data);S.toast='🔄 Aggiornato da un altro docente';render()}}
  CL.st='ok';rs();
 }catch(x){CL.st='err';rs()}
}
const udata=()=>({kitMode:DB.kitMode,gkits:DB.gkits,snd:DB.snd});
async function pullUD(){
 const r=await sb.from('user_data').select('data').eq('user_id',USER.id).maybeSingle();
 if(r.error)throw r.error;
 if(r.data&&r.data.data){const d=r.data.data;if(d.kitMode)DB.kitMode=d.kitMode;if(Array.isArray(d.gkits))DB.gkits=d.gkits;if(typeof d.snd==='boolean')DB.snd=d.snd;_cu=JSON.stringify(udata())}
 else await pushUD(true);
}
async function pushUD(force){
 if(!USER)return;const s=JSON.stringify(udata());if(!force&&s===_cu)return;
 try{const r=await sb.from('user_data').upsert({user_id:USER.id,data:udata(),updated_at:new Date().toISOString()});if(r.error)throw r.error;_cu=s}catch(x){CL.st='err'}
}
async function loadShare(cid){
 const m=await sb.from('class_members').select('user_id,email,role').eq('class_id',cid);
 const i=await sb.from('class_invites').select('email,role').eq('class_id',cid);
 CL.shr={id:cid,members:m.data||[],invites:i.data||[]};
}
function cloudCard(){
 if(!cloudOn())return `<section class='card'><b>☁ Account e condivisione tra docenti</b><p class='mu'>Gli account non sono ancora attivi: per ora tutto resta su questo computer. Per attivarli segui la guida “Attivare gli account” (si compila il file <b>config.js</b> con i dati del tuo database).</p></section>`;
 if(!USER)return `<section class='card ctr'><b>☁ Account e condivisione tra docenti</b><p>Accedi con Google per salvare le classi online, usarle da più dispositivi e condividerle con altri docenti.</p><button class='b p' data-a='cgin'>Accedi con Google</button><p class='mu'>Senza accesso puoi continuare a usare il sito: i dati restano su questo computer.</p></section>`;
 return `<section class='card'><div class='top'><div class='who'>${USER.pic?`<img src='${eh(USER.pic)}' alt=''>`:'☁'}<div><b>${eh(USER.name)}</b><div class='mu'>${eh(USER.email)} · ${CL.st==='err'?'⚠️ '+eh(CL.err||'errore di sincronizzazione'):CL.busy?'sincronizzo…':'✓ sincronizzato'}</div></div></div><div class='row'><button class='b' data-a='csync'>🔄 Sincronizza ora</button><button class='b' data-a='cgout'>Esci</button></div></div></section>`;
}
function cloudRow(c){
 if(!cloudOn()||!USER)return '';
 if(!c.cid)return `<div class='row' style='justify-content:flex-start;margin:-4px 0 10px'><button class='b' data-a='cup' data-id='${c.id}'>☁ Salva nel cloud per condividerla</button></div>`;
 const sh=CL.shr&&CL.shr.id===c.cid,own=c.role==='owner';
 let h=`<div class='row' style='justify-content:flex-start;margin:-4px 0 10px'><button class='b ${sh?'p':''}' data-a='cshare' data-id='${c.id}'>👥 Condivisione</button>${own?`<button class='b' data-a='cdelc' data-id='${c.id}'>Elimina la copia online</button>`:`<button class='b' data-a='cleave' data-id='${c.id}'>Esci da questa classe</button>`}</div>`;
 if(!sh)return h;
 const S2=CL.shr;
 h+=`<div class='card' style='margin:0 0 12px'><b>👥 Chi può vedere questa classe</b><div class='mu'>Proprietaria: gestisce tutto e le persone. Può modificare: lavora sulla classe ma non gestisce le persone. Solo lettura: guarda senza modificare.</div>`;
 h+=S2.members.map(m=>`<div class='qrow'><span>${eh(m.email)} <span class='badge'>${RNAME[m.role]||m.role}</span></span>${own&&m.role!=='owner'?`<span class='row'><button class='b' data-a='crole' data-id='${c.id}' data-u='${m.user_id}' data-r='${m.role==='editor'?'viewer':'editor'}'>${m.role==='editor'?'Passa a sola lettura':'Passa a “può modificare”'}</button><button class='b' data-a='crm' data-id='${c.id}' data-u='${m.user_id}'>Rimuovi</button></span>`:''}</div>`).join('');
 h+=S2.invites.map(i=>`<div class='qrow'><span>${eh(i.email)} <span class='badge'>invitato · ${RNAME[i.role]||i.role}</span></span>${own?`<button class='b' data-a='cinvx' data-id='${c.id}' data-e='${eh(i.email)}'>Annulla invito</button>`:''}</div>`).join('');
 if(own)h+=`<div class='row' style='margin-top:10px'><input id='cie' type='email' placeholder='Email Google del docente da invitare'>${sel('cir',[['editor','Può modificare'],['viewer','Solo lettura']],'editor')}<button class='b p' data-a='cinv' data-id='${c.id}'>Invita</button></div><div class='mu'>Il docente vedrà la classe appena accede al sito con quell’indirizzo Google.</div>`;
 return h+'</div>';
}
function cloudAct(a,d){
 const ent=()=>DB.list.find(x=>x.id===d.id);
 if(a==='cgin'){if(!sb){note('Gli account non sono configurati');return false}sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});return false}
 else if(a==='cgout'){go(async()=>{await sb.auth.signOut();USER=null;CL.st='';CL.shr=null})}
 else if(a==='csync'){go(async()=>{await sb.rpc('accept_invites');await pullAll();await pushNow(cEntry());await pushUD();CL.st='ok'})}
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
