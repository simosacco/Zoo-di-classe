/* Catalogo dei cosmetici e gestione dell’accesso alunni (lato docente). */
const catS=()=>S.cat=S.cat||{ysp:0,yau:0,yr:-1,c:'hat',worn:{}};
const catL=()=>{const K=catS();return flt('acc',AL.filter(a=>(K.c==='all'||a[4]===K.c)&&(K.yr<0||rarOf(a,S.shop)===K.yr)),a=>CAT[a[4]]+' '+a[2])};
function catalogo(){
 const K=catS(),an=K.c==='sp',L=an?[]:catL(),lk=DB.pub;
 return `<div class='cat'><section class='card ctr prev'><b>Camerino</b><div class='big ${D3()?'d3':''}' style='margin:10px 0'>${D3()?p3('cat',K.ysp,300,290,'k',"data-spin='1'"):`<span style='font-size:110px'>${SPEC[K.ysp]}</span>`}</div>${giro()}<div class='row'>${sel('ysp',SPN.map((_,i)=>i).sort(spCmp).map(spRow),K.ysp)}<button class='b' data-a='yclr'>Spoglia</button></div>${lk?'':`<div class='row' style='margin-top:8px'><label>Aura ${sel('yau',[[0,'nessuna']].concat(MET.map((m,i)=>[i+1,m[0]+' (liv. '+(i+1)*5+')'])),K.yau)}</label></div>`}</section>
<section class='card'><div class='top'><div><h2>Catalogo</h2><div class='mu'>${an?SPN.length+' animali e creature. Tocca per vederli da vicino.':AL.length+' accessori. Tocca per provarli sull’animale.'}</div></div>${an?'':sel('yr',[[-1,'Ogni rarità']].concat(RAR.map((r,i)=>[i,r[0]])),K.yr)}</div>${lk?'':`<button class='b priv ${K.ed?'p':''}' style='margin-top:10px' data-a='jped' aria-expanded='${!!K.ed}'>${K.ed?'✔ Ho finito':'✏️ Decidi modelli, prezzi e rarità'}</button>${K.ed&&!an?shopBar(L):''}`}
<div class='chips' style='margin-top:10px'>${[['sp','🐾 Animali'],['all','Tutti gli accessori']].concat(Object.entries(CAT)).map(([c,n])=>`<button class='b ${K.c===c?'p':''}' data-a='ycat' data-c='${c}' aria-pressed='${K.c===c}'>${n}</button>`).join('')}</div>
${an?spGrid(K.ed&&!lk):`<div class='row lfr'>${srcB('acc','Cerca un accessorio (es. stella, zaino…)')}<span class='badge'>${L.length}</span></div><div class='ctg'>${pag('acc',L,a=>{if(K.ed&&!lk)return shopTile(a);const n=S.kids.filter(k=>k.owned.includes(a[0])).length,on=K.worn[a[4]]===a[0];return `<button class='ct ${on?'on':''}' data-a='ytry' data-x='${a[0]}' data-c='${a[4]}' aria-pressed='${on}'>${accI(a[0],84)}<b>${esc(a[2])}</b><span class='rar' style='background:${RAR[rarOf(a,S.shop)][1]}'>${RAR[rarOf(a,S.shop)][0]}</span><small>${hid(a[0])?'🎁 solo in regalo':priceOf(a)+' ⭐'}${lk||!n?'':` · ce l’${n===1?'ha 1 alunno':'hanno in '+n}`}</small></button>`})||`<p class='mu'>Nessun accessorio con questi filtri: prova con “Tutti gli accessori”.</p>`}</div>`}</section></div>`;
}
function catAct(a,d){const K=catS();if(a==='ycat'){K.c=d.c;delete LP.acc}else if(a==='yclr')K.worn={};else if(a==='ytry')K.worn={...K.worn,[d.c]:K.worn[d.c]===d.x?null:d.x}}

/* ---------- alunni ---------- */
const stuUrl=c=>new URL('alunno.html',location.href.split(/[?#]/)[0]).href+'#'+c;
const code5=c=>c.slice(0,5)+' '+c.slice(5);
async function loadStu(){
 const cid=cur0().cid;if(!cid||!USER||cur0().role==='viewer'){CL.stu=null;return}
 const c=ok(await sb.from('student_codes').select('code,kid,seen').eq('class_id',cid)),r=ok(await sb.from('student_results').select('kid,asg,good,total,stars,detail,at').eq('class_id',cid));
 CL.stu={cid,codes:c,res:r};
}
const STUV=['alunni','compiti','riepilogo'];
function stuOpen(){if(USER&&cur0().cid)run(loadStu).then(()=>{if(STUV.includes(S.view))render()})}
function alunni(){
 const e=cur0(),o=S.stu;
 const intro=`<section class='card'><h2>Accesso alunni</h2><p class='mu'>Ogni bambino entra con una tessera (QR o codice): niente email, password o nome vero. Vede solo il suo animale e le sue stelle.</p>`;
 if(typeof USER==="undefined")return intro+`</section>`;
 if(!onl())return intro+`<p>Per usarlo la classe deve essere online: ${USER?'salvala nel cloud':'accedi con Google e salva la classe nel cloud'}, poi torna qui.</p><button class='b p' data-a='view' data-v='classi'>Vai alla pagina Classi</button></section>`;
 const T=stuT();if(!T){return intro+`<p class='mu'>Carico le tessere…</p></section>`}
 const by=Object.fromEntries(T.codes.map(c=>[c.kid,c])),miss=S.kids.filter(k=>!by[k.id]).length;
 const sw=(k,t,s)=>`<label class='sw'><input type='checkbox' data-a='zopt' data-k='${k}' ${o[k]?'checked':''}><span><b>${t}</b><br><small class='mu'>${s}</small></span></label>`;
 let h=intro+`<button class='b ${o.on?'':'p'}' data-a='zon' aria-pressed='${!!o.on}'>${o.on?'🔓 Accesso aperto: chiudi':'🔒 Accesso chiuso: apri'}</button>${o.on?`<div style='margin-top:10px'>${sw('shop','Negozio','Può comprare cosmetici con le sue stelle. Indossare ciò che ha già è sempre permesso.')}${sw('isola','Isola','Vede l’isola con i nickname e gli animali dei compagni, mai le loro stelle.')}${sw('quiz','Compiti','Può svolgere i questionari, i video e le attività che assegni nella pagina Compiti.')}${sw('trade','Scambi tra compagni','Può proporre a un compagno di scambiare un accessorio, uno per uno: vale solo se l’altro accetta. Vede nickname, animale e accessori dei compagni, mai le stelle. Gli scambi fatti li leggi nella Cronologia.')}</div>`:''}</section>`;
 h+=`<section class='card'><div class='top'><b>Tessere</b><div class='row'>${miss?`<button class='b p' data-a='zmk'>Crea ${miss===1?'la tessera mancante':'le '+miss+' tessere mancanti'}</button>`:''}<button class='b' data-a='zprint' ${T.codes.length?'':'disabled'}>🖨 Stampa le tessere</button></div></div><p class='mu'>Chi ha il codice entra come quell’alunno: consegnalo solo a lui. Se si perde, rinnovalo e il vecchio smette di funzionare.</p>${S.kids.map(k=>{const c=by[k.id];return `<div class='qrow'><span class='row' style='justify-content:flex-start'>${D3()?p3(k.id,k.sp,60,60,'s'):SPEC[k.sp]} <b>${esc(k.nick)}</b> ${c?`<span class='code'>${code5(c.code)}</span> <small class='mu'>${c.seen?'ultimo accesso '+new Date(c.seen).toLocaleDateString('it-IT'):'mai entrato'}</small>`:`<small class='mu'>senza tessera</small>`}</span>${c?`<span class='row'><button class='b' data-a='zprint' data-id='${k.id}' aria-label='Stampa la tessera di ${esc(k.nick)}'>🖨</button><button class='b' data-a='znew' data-id='${k.id}'>Rinnova</button><button class='b' data-a='zoff' data-id='${k.id}'>Togli</button></span>`:''}</div>`}).join('')||`<p class='mu'>Prima aggiungi gli alunni nella pagina Classe.</p>`}</section>`;
 h+=`<section class='card top'><div><b>Compiti</b><div class='mu'>Questionari, video e attività si assegnano nella loro pagina.</div></div><button class='b' data-a='view' data-v='compiti'>📝 Vai ai compiti</button></section>`;
 return h;
}
function stuAct(a,d){
 const e=cur0(),re=(fn,msg)=>go(async()=>{await pushAll();await fn();await loadStu();if(msg)S.toast=msg});
 if(a==='zon'){S.stu={...S.stu,on:!S.stu.on};S.toast=S.stu.on?'🔓 Gli alunni ora possono entrare':'🔒 Accesso alunni chiuso'}
 else if(a==='zopt')S.stu={...S.stu,[d.k]:!S.stu[d.k]};
 else if(a==='zmk')re(async()=>ok(await sb.rpc('make_student_codes',{cid:e.cid,kid_ids:S.kids.map(k=>k.id)})),'🎒 Tessere create');
 else if(a==='znew'){ask('Rinnovare la tessera? Il codice vecchio smette subito di funzionare.',()=>re(async()=>ok(await sb.rpc('make_student_codes',{cid:e.cid,kid_ids:[d.id],renew:true})),'Nuovo codice pronto'));return false}
 else if(a==='zoff'){ask('Togliere la tessera? L’alunno non potrà più entrare finché non ne crei una nuova.',()=>re(async()=>ok(await sb.from('student_codes').delete().eq('class_id',e.cid).eq('kid',d.id))));return false}
 else if(a==='zasg'){const z=S.quiz.find(x=>x.id===$('#zq').value);if(!z)return false;S.asg=[{id:'g'+Date.now(),kind:'quiz',quiz:z.id,stars:+$('#zs').value,min:+$('#zm').value,due:$('#jdu').value,note:$('#jno').value.trim()}].concat(S.asg);S.toast=S.stu.on?'📝 Compito assegnato':'Compito assegnato. Ricordati di aprire l’accesso alunni.'}
 else if(a==='zdel'){ask('Chiudere il compito? Sparisce agli alunni e i risultati vengono cancellati. Le stelle già vinte restano.',()=>{S.asg=S.asg.filter(x=>x.id!==d.id);re(async()=>{ok(await sb.from('student_results').delete().eq('class_id',e.cid).eq('asg',d.id));ok(await sb.from('student_video').delete().eq('class_id',e.cid).eq('asg',d.id))})});return false}
 else if(a==='zredo'){const r=CL.stu.res.find(x=>x.kid===d.id&&x.asg===d.x),as=S.asg.find(x=>x.id===d.x),pd=as&&(as.paid||[]).includes(d.id),won=r&&r.stars||(pd?+as.stars:0);ask('Farlo rifare? Il risultato si cancella'+(won?' e le '+won+' stelle vinte tornano indietro':'')+'.',()=>{const k=S.kids.find(x=>x.id===d.id);re(async()=>{ok(await sb.from('student_results').delete().eq('class_id',e.cid).eq('kid',d.id).eq('asg',d.x));ok(await sb.from('student_video').delete().eq('class_id',e.cid).eq('kid',d.id).eq('asg',d.x));if(pd)as.paid=as.paid.filter(x=>x!==d.id);if(k&&won)addSt(k,-won)})});return false}
 else if(a==='zprint'){stuPrint(d.id);return false}
}
async function stuPrint(id){
 if(!window.qrcode)await new Promise((y,n)=>{const s=document.createElement('script');s.src='vendor/qrcode-2.0.4.js';s.onload=y;s.onerror=n;document.head.append(s)}).catch(()=>{});
 if(!window.qrcode)return note('Non riesco a caricare i codici QR: controlla la connessione e riprova');
 $('#stampa').innerHTML=CL.stu.codes.filter(c=>!id||c.kid===id).map(c=>{const k=S.kids.find(x=>x.id===c.kid);if(!k)return '';const q=qrcode(0,'M');q.addData(stuUrl(c.code));q.make();const cv=document.querySelector(`[data-p3='${CSS.escape(k.id)}'] canvas`);return `<div class='tes'>${q.createSvgTag({cellSize:4,margin:0,scalable:true})}<div>${cv?`<img src='${cv.toDataURL()}' alt=''>`:''}<h3>${esc(k.nick)}</h3><p class='code'>${code5(c.code)}</p><p>${esc(stuUrl('').replace(/^https?:\/\/|#$/g,''))}</p></div></div>`}).join('');
 document.body.classList.add('st');window.addEventListener('afterprint',()=>document.body.classList.remove('st'),{once:true});window.print();
}
/* ---------- collegamento al 3D ---------- */
addEventListener('zoo3d',()=>{
 Z3.get=id=>{if(/^sp\d+$/.test(id))return{sp:+id.slice(2),worn:{},n:0};if(id==='hum'){const t=lookT();return t&&{hum:{ic:t.ic,look:JSON.parse(JSON.stringify(t.look||{}))}}}if(id==='cat'){const K=catS();return{sp:K.ysp,worn:K.worn,n:DB.pub?0:K.yau}}const k=S.kids.find(x=>x.id===id);return k&&{sp:k.sp,worn:k.worn||{},n:S.auc?auraN(k.lv):0}};
 Z3.isola=()=>{const ev=S.ev.find(e=>e.id===S.act);return{th:ev?ev.th:'day',deco:S.dx.concat(ev?ev.deco:[]),ctl:(l=>({zoom:!l||S.lim.zoom,rot:!l||S.lim.rot,tap:!!S.fs}))(S.fs||DB.pub),teachers:S.teachers.filter(t=>t.show).map(t=>({id:t.id,ic:t.ic,look:t.look,walk:!!t.walk})),kids:S.kids.map(k=>({id:k.id,sp:k.sp,worn:k.worn||{},n:S.au?auraN(k.lv):0}))}};
 render();
});
