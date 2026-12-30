// Autocontrollo. Apri il sito in locale e nella console scrivi: await import('/test.js').then(m=>m.default())
// Serve un server locale senza Content-Security-Policy, o con 'unsafe-eval': i test usano eval, che il sito pubblicato vieta.
// Usa un database finto (da Supabase legge solo il listino pubblico) e alla fine rimette i dati del browser com'erano.
export default async()=>{
 const g=(0,eval),out=[],saved=localStorage.getItem('zoo4'),wait=ms=>new Promise(r=>setTimeout(r,ms));
 const t=(n,c)=>out.push((c?'ok   ':'ERRORE ')+n),J=x=>JSON.parse(JSON.stringify(x));
 const srv={cls:{},mem:[],off:false,n:0,box:{in:[],out:[]}};
 const wrap=f=>{if(srv.off)return{error:{message:'Failed to fetch'}};const v=f();return{data:v===undefined?null:J(v),error:null}};
 const from=tab=>{const q={op:'sel',w:{}},b={select:()=>b,delete(){q.op='del';return b},upsert(v){q.op='up';srv.up=J(v);return b},update(){q.op='upd';return b},eq(k,v){q.w[k]=v;return b},single(){q.one=1;return b},maybeSingle(){q.one=1;return b},
  then(a,z){return Promise.resolve(wrap(()=>{
   if(tab==='user_data')return q.op==='sel'?null:undefined;
   if(tab==='classes'){if(q.op==='del'){delete srv.cls[q.w.id];srv.mem=srv.mem.filter(m=>m.c!==q.w.id);return}return srv.cls[q.w.id]}
   if(tab==='class_members'&&q.op==='sel')return srv.mem.map(m=>({role:m.role,classes:srv.cls[m.c]&&{id:m.c,rev:srv.cls[m.c].rev}}));
   return []})).then(a,z)}};return b};
 const rpc=async(n,a)=>wrap(()=>{
  if(n==='create_class'){const id='srv'+(++srv.n);srv.cls[id]={id,name:a.new_name,data:a.new_data,rev:1};srv.mem.push({c:id,role:'owner'});return srv.cls[id]}
  if(n==='accept_invites')return srv.box;
  if(n==='share_send'){srv.sent=J(a);return a.p_to.length}
  if(n==='share_open')return srv.pack;
  if(n==='share_done'){srv.done=a.p_id;srv.box={in:[],out:[]};return}
  if(n==='save_class'){const c=srv.cls[a.cid];if(c.rev!==a.expected)return -1;c.name=a.new_name;c.data=J(a.new_data);return ++c.rev}});
 const ch={on(...a){if(a[1].table==='class_revs')srv.fire=a[2];return ch},subscribe(){return ch}};
 window.__sb={from,rpc,channel:()=>ch,removeChannel(){},realtime:{setAuth(){}},auth:{signOut:async()=>({})}};
 const click=(a,x='')=>document.querySelector(`[data-a='${a}']${x}`).click(),dl=()=>document.querySelector('dialog.mdl');
 const press=s=>[...dl().querySelectorAll('button')].find(b=>b.textContent===s).click();
 try{
  g("sb=window.__sb;USER=null;DB=Object.assign(DB,{pub:false,seen:1,list:[{id:'t1',name:'Uno',state:mk()}],cur:'t1'});S=DB.list[0].state=fix(mk());UNDO.length=0;S.view='classe';render()");
  t('esc protegge gli apostrofi',g("esc(\"L'<b>\")")==='L&#39;&lt;b&gt;');
  t('clean toglie HTML dagli id, non dai testi',g("JSON.stringify(clean({id:'a\\'><b',name:'L\\'uno'}))")==='{"id":"ab","name":"L\'uno"}');
  document.querySelector('#nick').value='Aria';click('add');
  document.querySelector('#nick').value='Bea';click('add');await wait(50);
  t('aggiunti due alunni',g('S.kids.length')===2);
  click('st',"[data-n='1']");t('+1 stella',g('S.kids[0].stars')===1);
  g('pushU()');click('undo');t('annulla salta i passi a vuoto',g('S.kids[0].stars')===0);
  g("S.quiz=[{id:'q',title:\"L'Italia\",qs:[],q:[]}];S.kits=[{id:'k',name:\"Kit dell'orso\",st:1,lv:0,acc:[]}];render()");
  t('nome del kit con apostrofo intero nel menu',[...document.querySelectorAll('#ksel option')].some(o=>o.textContent==="Kit dell'orso"));
  g('S.quiz=[];S.kits=[];render()');
  // online
  await g("onSess({user:{id:'u1',email:'a@b.it',user_metadata:{}}})");
  g("S.view='classi';render()");click('cup');await wait(80);
  t('classe salvata online',Object.keys(srv.cls).length===1&&g('!!DB.list[0].cid'));
  g("DB.list.push({id:'t2',name:'Due',state:fix(mk())});render()");click('cup',"[data-id='t2']");await wait(80);
  g("DB.list[0].state.kids[0].stars=7;DB.list[1].name='Due bis';0");
  await g('run(pushAll)');
  t('salvate entrambe le classi modificate',srv.cls.srv1.data.kids[0].stars===7&&srv.cls.srv2.name==='Due bis');
  srv.cls.srv1.data.kids[0].stars=9;srv.cls.srv1.rev++;await g('run(async()=>{await pullAll()})');
  t('arrivano le modifiche degli altri',g('DB.list[0].state.kids[0].stars')===9);
  srv.cls.srv1.data.kids[0].stars=20;srv.cls.srv1.rev++;g('DB.list[0].state.kids[0].stars=11;0');
  srv.cls.srv1.data.kids[1].nick='Bea2';srv.cls.srv1.data.dx=['🌈'];g("DB.list[0].state.dx=['🌻'];0");
 await g('run(async()=>{await pullAll();await pushAll()})');
 t('modifiche contemporanee unite, senza finestre',srv.cls.srv1.data.kids[0].stars===22&&srv.cls.srv1.data.kids[1].nick==='Bea2'&&srv.cls.srv1.data.dx.length===2&&!dl());
 srv.cls.srv1.data.kids[0].stars=30;srv.cls.srv1.rev++;g("S.view='classe';S.drafts={};render()");
 const nk=document.querySelector('#nick');nk.focus();nk.value='Car';nk.dispatchEvent(new Event('input',{bubbles:true}));nk.setSelectionRange(1,1);
 srv.fire({eventType:'UPDATE',new:{class_id:'srv1',rev:srv.cls.srv1.rev}});await wait(120);
 t('tempo reale: la pagina cambia da sola',document.querySelector('.kid').textContent.includes('30'));
 const n2=document.querySelector('#nick');t('tempo reale: chi sta scrivendo non perde nulla',document.activeElement===n2&&n2.value==='Car'&&n2.selectionStart===1);
 n2.value='';g('S.drafts={};0');g("DB.list[0].state.kids[0].stars=11;0");await g('run(pushAll)');
 const M=(b,m,x,k)=>window.__m=g('merge3')(b,m,x,k);
 t('unione: eliminato da me, intatto per loro',M([{id:1},{id:2}],[{id:1}],[{id:1},{id:2}]).length===1);
 t('unione: eliminato da me ma modificato da loro resta',M([{id:1},{id:2}],[{id:1,a:1}],[{id:1},{id:2,n:3}]).length===2);
 t('unione: aggiunte di entrambi',M([],[{id:1}],[{id:2}]).length===2);
 t('unione: accessori di entrambi',M(['a'],['a','b'],['c'],'owned').join()==='c,b');
 // alunni
 t('vecchie classi: accesso alunni spento',g("fix({kids:[]}).stu.on===false&&Array.isArray(fix({kids:[]}).asg)"));
 g("S.view='alunni';0");
 g("S.stu={...S.stu,on:true};S.asg=[{id:'g1',quiz:'q',stars:2,min:50}];0");await g('run(pushAll)');
 t('accesso e compiti arrivano online',srv.cls.srv1.data.stu.on===true&&srv.cls.srv1.data.asg.length===1);
 {const k=srv.cls.srv1.data.kids[0],s0=k.stars;k.stars=s0-3;k.owned=['h1'];k.worn={hat:'h1'};srv.cls.srv1.rev++;g('DB.list[0].state.kids[0].stars+=1;0');await g('run(async()=>{await pullAll();await pushAll()})');const n=srv.cls.srv1.data.kids[0];
 t('l’alunno compra mentre il docente dà una stella: valgono entrambi',n.stars===s0-2&&n.owned[0]==='h1'&&n.worn.hat==='h1');g('DB.list[0].state.kids[0].stars=11;S.stu.on=false;S.asg=[];0');await g('run(pushAll)')}
 {const c=window.ZOO_CONFIG,L=(await Promise.all([0,1000].map(o=>fetch(c.url+'/rest/v1/catalog?select=id,cat,price,name&order=id&offset='+o,{headers:{apikey:c.key}}).then(r=>r.json())))).flat(),A=g('AL');t('listino del server uguale al catalogo',L.length===A.length&&A.every(a=>L.some(x=>x.id===a[0]&&x.cat===a[4]&&x.price===a[3]&&x.name===a[2])))}
 srv.mem[0].role='viewer';await g('run(async()=>{await pullAll()})');g("S.view='classe';render()");
  t('sola lettura: comandi nascosti, pagina Classi visibile',getComputedStyle(document.querySelector('.stp')).display==='none'&&getComputedStyle(document.querySelector(".tab[data-v='classi']")).display!=='none');
  document.querySelector(".kid [data-a='st'][data-n='1']").click();t('sola lettura: le modifiche sono bloccate',g('S.kids[0].stars')===11);if(dl())press('OK');
  srv.mem[0].role='owner';await g('run(async()=>{await pullAll()})');
  g("DB.list[0].state.kids[0].stars=12;S.view='classi';render()");srv.off=true;click('cgout');press('Esci e toglile');await wait(80);
  t('senza rete non si perde nulla uscendo',g("!!USER&&DB.list.length===2"));
  srv.off=false;click('cdel',"[data-id='t2']");press('Sì');await wait(80);
  t('eliminare una classe la toglie anche online',!srv.cls.srv2&&g('DB.list.length')===1);
  click('cgout');press('Esci e toglile');await wait(80);
  t('uscita: salvata online e tolta dal computer',srv.cls.srv1.data.kids[0].stars===12&&g("!USER&&DB.list.length===1&&!DB.list[0].cid"));
  t('abbonamenti: il conto dello sconto torna',g(`TIER.map(t=>t.p+':'+t.r.reduce((s,r)=>s+r[1],0)).join()==='2:0,18:18,80:80'`));
  t('invito: dopo 10 minuti, poi ogni 30',g(`Array.from({length:80},(_,i)=>i+1).filter(invDue).join()==='10,40,70'`));
  {g(`S.view='guida';CL.ses=true;CL.sup=null;render()`);const H=()=>document.querySelector('#ad').hidden,I=()=>document.querySelector('#inv').hidden;t('annunci del sito visibili al docente',!H()&&/Annuncio di Zoo/.test(document.querySelector('#ad').textContent));g(`invite()`);t('invito visibile',!I());g(`DB.pub=true;render()`);t('alla LIM niente annunci né inviti',H()&&I());g(`DB.pub=false;CL.sup={level:'x'};render();`);t('con l’abbonamento niente annunci',H()&&!g(`promoOk()`));g(`CL.sup=null;render()`)}
  const bad=[];for(const v of ['classe','scheda','isola','catalogo','quiz','compiti','riepilogo','kit','scambi','alunni','classi','guida','sostieni','legal']){g(`S.view='${v}';S.ged=true;S.me=S.teachers[0].id;S.sel=(S.kids[0]||{}).id;S.kl=true;catS().ed=true;render()`);t('pagina '+v,document.querySelector('#app').textContent.length>40);document.querySelectorAll('#app button,#app input,#app select,#app textarea,#app img').forEach(e=>{const l=e.tagName==='IMG'?e.hasAttribute('alt'):e.getAttribute('aria-label')||(e.labels&&e.labels.length)||/[a-zà-ú0-9]{2}|\d/i.test(e.textContent)&&e.tagName==='BUTTON';if(!l)bad.push(v+':'+(e.id||e.dataset.a||e.tagName))})}
 // novità v11
 {// risposte come le danno davvero le IA: grassetti, elenchi, commenti, numeri all’italiana, tagliate a metà
 const IAX={
pulita:"```\nTITOLO: Gli Egizi\n\nDOMANDA: Qual è il fiume dell’Egitto?\nTIPO: scelta\nGIUSTA: Nilo\nSBAGLIATA: Po\nSBAGLIATA: Tevere\nSUGGERIMENTO: È lunghissimo\nSPIEGAZIONE: Il Nilo è lungo 6.650 km.\n\nDOMANDA: Le piramidi sono in Egitto.\nTIPO: vero o falso\nRISPOSTA: Vero\n\nDOMANDA: Quanto fa 3,5 + 1?\nTIPO: numero\nRISPOSTA: 4,5\n\nDOMANDA: Il re si chiamava ___.\nTIPO: testo\nRISPOSTA: faraone | Faraone\n\nDOMANDA: Riordina\nTIPO: ordina\nELEMENTO: Alba\nELEMENTO: Sera\nELEMENTO: Notte\n\nDOMANDA: Abbina\nTIPO: abbina\nCOPPIA: cane = abbaia\nCOPPIA: gatto = miagola\n\nDOMANDA: Quali sono pari?\nTIPO: più risposte\nGIUSTA: 2\nGIUSTA: 4\nSBAGLIATA: 3\n\nDOMANDA: Chi fa le uova?\nTIPO: emoji\nGIUSTA: 🐔\nSBAGLIATA: 🐶\n```",
sporca:"Certo! Ecco il quiz richiesto 😊\n\n**TITOLO:** Le tabelline\n\n---\n\n**DOMANDA 1:** Quanto fa 7 × 8?\n**TIPO:** numero\n**RISPOSTA:** 56 euro\n\n### 2. Domanda: Quali sono frutti?\n- TIPO: scelta\n- GIUSTE:\n  - Mela\n  - Pera\n- SBAGLIATE: Sedia | Tavolo\n\nDOMANDA: Leggi:\n«Il gatto\ndorme.»\nTipo: scelta\nRisposta corretta: Gatto\nRisposta sbagliata: Cane\n\nFammi sapere se vuoi altre domande: ne preparo quante vuoi!",
rotta:"TITOLO: Prova\n\nDOMANDA: Quanto fa 1000 + 234?\nTIPO: numero\nRISPOSTA: 1.234\n\nDOMANDA: Senza risposta\nTIPO: scelta\nSBAGLIATA: Uno\n\nDOMANDA: Doppie\nTIPO: abbina\nCOPPIA: uno = a\nCOPPIA: due = a\n\nDOMANDA: Un mezzo?\nTIPO: numero\nRISPOSTA: 1/2\n\nDOMANDA: Buona?\nTIPO: vero o falso\nRISPOSTA: falso\n\nDOMANDA: <img src=x onerror=alert(1)>\nTIPO: scelta\nGIUSTA: <b>a</b>\nSBAGLIATA: b\n\nDOMANDA: Tagliata a me",
attivita:"```\nATTIVITA: Disegna la cucina\nNOTA: Guardala dall’alto.\n\nATTIVITÀ: Conta le foglie\nNOTA: Scrivi il numero.\n```",
video:"CERCA: ciclo dell’acqua bambini\nNOTA: Spiega la pioggia\nLINK: https://www.youtube.com/watch?v=dQw4w9WgXcQ\n\nCERCA: vulcani scuola primaria\nLINK: non sono sicuro"};
 const P=(k,h=true)=>{window.__t=IAX[k];return g('iaParse(window.__t,'+h+')')},a=P('pulita'),b=P('sporca'),c=P('rotta'),z=a.quiz[0].qs;
 t('IA: gli 8 tipi letti bene',z.map(q=>q.t).join()==='mc,tf,num,txt,ord,mat,mr,imc'&&z[0].o[z[0].a]==='Nilo'&&z[2].a===4.5&&z[6].a.map(i=>z[6].o[i]).sort().join()==='2,4'&&z[7].o[z[7].a].e==='🐔'&&!a.err.length);
 t('IA: grassetti, elenchi e commenti non disturbano',b.quiz[0].title==='Le tabelline'&&b.quiz[0].qs.length===3&&b.quiz[0].qs[0].a===56&&b.quiz[0].qs[1].a.length===2&&!b.err.length);
 t('IA: domande sbagliate segnalate, le altre restano',c.quiz[0].qs.length===2&&c.err.map(e=>e.n).join()==='1,2,3,4,7');
 t('IA: attività e video',P('attivita').acts[1].n==='Scrivi il numero.'&&P('video').vids[0].u==='dQw4w9WgXcQ'&&P('video').vids[1].u==='');
 t('IA: domande a voce solo in classe',(window.__t='DOMANDA: Racconta\nTIPO: voce',g('iaParse(window.__t,false)')).quiz.length===1&&g('iaParse(window.__t,true)').err.length===1);
 // chi ripete il formato dell’esempio alla lettera deve ottenere domande valide
 window.__t=g("iaPrompt({k:'cls',tp:'x',cl:'x',n:5,df:'media',ex:'',t:Object.keys(IAT)})").split('ESEMPIO')[1];{const r=g('iaParse(window.__t,false)');t('IA: gli esempi del prompt sono tutti validi',r.quiz[0].qs.length===9&&!r.err.length)}
 g("S=DB.list[0].state=fix(mk());S.view='quiz';S.ia={k:'cls'};render()");document.querySelector('#iart').value=IAX.pulita;click('jiar');click('jias');t('IA: quiz salvato e giocabile',g('S.quiz.length')===1&&!!document.querySelector("[data-a='qplay']:not([disabled])"))}
 t('email lette da testo copiato',JSON.stringify(g('mails')('Anna R. <Anna@Scuola.it>; marco@gmail.com, marco@gmail.com\nrotta@x'))==='{"ok":["anna@scuola.it","marco@gmail.com"],"bad":["rotta@x"]}');
 {const r=g('sano')({quiz:[{title:'<b>',qs:[{t:'mc',q:'a',o:['x','y'],a:5},{t:'mc',q:'b',o:['x','y'],a:1,img:'https://spia.example/x.png'},{t:'hot',q:'c'},null,'z'],prize:{stars:1e9,to:'k1'}},7],kits:[{accs:['zzz','h1'],stars:'3'}],ev:'no',dx:['🌳','x'],kids:[{nick:'Anna Rossi',sp:99999,lv:-3,stars:'2'}]});
 t('pacchetto rovinato: resta solo ciò che è valido',r.quiz.length===2&&r.quiz[0].qs.length===1&&!r.quiz[0].qs[0].img&&r.quiz[0].prize.stars===100&&r.quiz[0].prize.to==='right'&&r.kits[0].accs.join()==='h1'&&r.kits[0].stars===3&&!r.ev&&r.dx.join()==='🌳'&&r.kids[0].nick==='AnnaRossi'&&r.kids[0].sp===g('SPEC.length')-1&&r.kids[0].lv===1)}
 {const full=g("S.quiz=[demoQuiz()];S.kids=[K0('a','Aria',3,12,5,['h2'],{hat:'h2'})];S.teachers[0].walk=true;JSON.stringify([S.quiz[0].qs,S.kids,S.kits,S.teachers])"),v=g('sano')(JSON.parse(JSON.stringify(g("packOf('classe').o"))),true);
 t('copia di una classe: identica all’originale',g('stab')(JSON.parse(full))===g('stab')([v.quiz[0].qs,v.kids,v.kits,v.teachers]))}
 // invio e arrivo per email
 await g("onSess({user:{id:'u1',email:'a@b.it',user_metadata:{}}})");g("S.view='quiz';render()");click('jsh',"[data-w='quiz']");dl().querySelector('#she').value='uno@x.it due@x.it a@b.it';press('Invia');await wait(80);
 t('quiz mandato a due email insieme',srv.sent&&srv.sent.p_to.join()==='uno@x.it,due@x.it'&&srv.sent.p_data.quiz.length===1&&dl().textContent.includes('2 persone'));press('Chiudi');
 srv.pack=J(srv.sent.p_data);srv.box={in:[{id:'s1',from:'collega@x.it',kind:'pack',title:'Quiz “<i>”',at:new Date().toISOString()}],out:[]};await g('run(async()=>{CL.inb=ok(await sb.rpc("accept_invites"))})');g('render()');const nq=g('S.quiz.length');
 t('posta in arrivo visibile e innocua',document.querySelector('#inb').textContent.includes('collega@x.it')&&!document.querySelector('#inb i'));click('jshok');await wait(120);t('accettato: quiz aggiunto e posta vuota',g('S.quiz.length')===nq+1&&srv.done==='s1'&&!document.querySelector('#inb'));
 g("DB.pub=true;CL.inb={in:[{id:'s2',from:'x',kind:'pack',title:'x',at:0}],out:[]};render()");t('posta nascosta quando guarda la classe',!document.querySelector('#inb'));g('DB.pub=false;CL.inb=null;render()');
 g("S.view='classi';render()");{const own=document.querySelector("[data-a='cshare']")||(click('cup'),await wait(100),document.querySelector("[data-a='cshare']"));own.click();await wait(80);document.querySelector('#cie').value='c@x.it, d@x.it';click('cinv');await wait(80);t('invito a più email insieme',Array.isArray(srv.up)&&srv.up.map(x=>x.email).join()==='c@x.it,d@x.it'&&srv.up[0].role==='editor')}
 {const {Passi,touching}=await import('/passi.js'),{sizeFor,scaleFor,bodyOf}=await import('/isola-misure.js'),M=await fetch('/modelli/animali.json').then(r=>r.json()),W=new Passi(),n=30,F=sizeFor(n);W.world(5.6*F,-3.2*F,[],1);W.rest=()=>0;const L=Array.from({length:n},(_,i)=>{const p={};W.add(p,bodyOf(Object.values(M)[i*7%50],scaleFor(n)));return p});let hit=0,go=0;for(let i=0;i<1800;i++){W.tick(1/30);if(i%15===0){go+=L.filter(p=>p.trip).length;for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)if(touching(L[a],L[b]))hit++}}t('isola con 30 animali: camminano senza scontrarsi ('+hit+' contatti)',hit<=3&&go>300)}
 {const C=await import('/cosmetici3d.js'),{basic}=await import('/zoo3d.js'),T=await import('/vendor/three-0.188.min.js'),ko=[];for(const [id,,,,c] of g('AL')){if(!C.has(c,id)){ko.push(id);continue}const b=new T.Box3().setFromObject(C.makeHuman({ic:'👩‍🏫',look:{w:{[c]:id}}},basic()),true);if(![b.min.x,b.max.y,b.min.z].every(Number.isFinite))ko.push(id)}t('ogni accessorio esiste e si costruisce anche sul docente '+ko,!ko.length)}
 await g('cloudOut()');
 // novità v10
 g("Object.assign(S,fix(mk()));S.kids=[K0('a','Aria',0,1,5,[],{}),K0('b','Bea',1,1,0,[],{})];S.view='isola';S.ged=true;S.drafts={};render()");
 document.querySelector('#gname').value='Festa';document.querySelector('#gtar').value='4';document.querySelector('#gkind').value='stelle';click('jgs');
 g("addSt(S.kids[0],3);addSt(S.kids[1],2);addSt(S.kids[0],-1);render()");
 t('traguardo: contano le stelle date, non quelle tolte o spese',g('S.goal.on&&S.goal.gn')>=4&&g('S.kids[0].stars')===7);
 g("S.goal={...S.goal,deco:'🎪'};S.dx=[];render()");click('jgok');t('traguardo raggiunto: decorazione e conteggio azzerato',g("S.dx.includes('🎪')&&!S.goal.on&&S.goal.gn===0"));
 t('riepilogo: stelle segnate nel giorno',g("S.days[dayK()].b.stars")===2);
 g("S.view='catalogo';catS().ed=true;catS().c='all';catS().yr=-1;render()");const pi=document.querySelector("[data-pr='h1']");pi.value='1';pi.dispatchEvent(new Event('change',{bubbles:true}));click('jph',"[data-x='h2']");
 g("DB.list.push({id:'t9',name:'Nove',state:fix(mk())});render()");document.querySelector("[data-pc='t9']").checked=true;{const e=document.querySelector("[data-rr='h1']");e.value='3';e.dispatchEvent(new Event('change',{bubbles:true}))}g("S.shop.nosp=[0,1];0");document.querySelector("[data-pc='t9']").checked=true;click('jpc',"[data-w='some'],[data-a='jpc']:not([data-w='all'])");press('Sì');
 t('prezzi e oggetti nascosti copiati in un’altra classe',g("(s=>s.price.h1===1&&s.hide.includes('h2')&&s.rar.h1===3&&s.nosp.length===2)(DB.list.find(c=>c.id==='t9').state.shop)"));
 g("S.view='armadio';S.sel='a';S.tm=false;render()");t('oggetto nascosto: non in vendita per l’alunno',!document.querySelector("#app [data-x='h2']"));
 // novità v12
 {t('rarità: quella del docente vince, valori strani ignorati',g("rarOf(AL[0],{rar:{h1:2}})===2&&rarOf(AL[0],{rar:{h1:9}})===1&&rarOf(AL[0])===1"));
 t('scelte ricevute da un collega ripulite',g("stab(sano({shop:{price:{h1:2},hide:['h2'],rar:{h1:3,zz:1,h2:8},nosp:[3,99999,'x',3]}}).shop)===stab({price:{h1:2},hide:['h2'],rar:{h1:3},nosp:[3]})"));
 g("S.shop={price:{},hide:[],nosp:SPEC.map((_,i)=>i).filter(i=>![5,6].includes(i))};S.kids=[];S.view='classe';S.kl=true;render()");
 document.querySelector('#klx').value='1. Luna\n2) Leo, Anna Rossi\n- Mia\nluna\nNomeTroppoLunghissimo\n12';click('jkadd');
 t('elenco incollato: aggiunti i validi, segnalati gli altri',g("S.kids.map(k=>k.nick).join()")==='Luna,Leo,Mia'&&document.querySelector('#klx').value==='Anna Rossi\nluna\nNomeTroppoLunghissimo');
 t('dalle uova solo modelli ammessi, prima i meno usati',g("S.kids.every(k=>[5,6].includes(k.sp))&&new Set(S.kids.map(k=>k.sp)).size===2&&new Set(S.kids.map(k=>k.id)).size===3"));
 g("S.shop.nosp=SPEC.map((_,i)=>i);0");t('tutti i modelli tolti: si torna a tutti',g('spL().length===SPEC.length'));
 g("S.kl=false;S.shop.nosp=[];S.kids[0].abs=dayK();S.kids[1].abs='2020-01-01';giveR(S.kids,{stars:2});0");t('assente oggi: niente premio di classe, ieri non conta',g("S.kids.map(k=>k.stars).join()")==='0,2,2');
 g("render()");const w=document.querySelector('#why');w.value='4';w.dispatchEvent(new Event('change',{bubbles:true}));click('st',"[data-n='5']");t('motivo delle stelle in cronologia e nel giorno',g("S.log[0].x==='Luna: +5 ⭐ per gentilezza'&&S.days[dayK()][S.kids[0].id].w4===5"));g("S.why='';0");
 {g("render()");click('jkmo');document.querySelector('#mon').value='Ha <b> aspettato';click('jkma');const id=g('S.mot[0].id'),k=g('S.kids[1].stars');t('motivo nuovo: aggiunto e già scelto',g('S.why')===id&&document.querySelector('#why').selectedOptions[0].textContent==='Ha <b> aspettato');
 g("S.kits=[{id:'k',name:'K',stars:2,lvl:0,accs:[],deco:''}];S.mo=false;render()");click('kk',`[data-id='${g('S.kids[1].id')}']`);t('anche i kit ricordano il motivo',g('S.kids[1].stars')===k+2&&g("S.days[dayK()][S.kids[1].id]['w'+S.mot[0].id]")===2&&g('S.log[0].x').endsWith('per “Ha <b> aspettato”'));
 g("S.view='riepilogo';render()");t('motivo nuovo nel Riepilogo',document.querySelector('#rpw').textContent.includes('Ha <b> aspettato2 ⭐'));
 g("S.view='classe';S.mo=true;render()");click('jkmd');t('motivo tolto: non si sceglie più, ma i conteggi restano',g("S.why===''&&S.mot[0].off")&&![...document.querySelectorAll('#why option')].some(o=>o.textContent.includes('aspettato'))&&g("(S.view='riepilogo',render(),document.querySelector('#rpw').textContent.includes('aspettato'))"));
 t('unione: motivi nuovi di due docenti sommati',M({wm5:1},{wm5:2},{wm5:4},'x').wm5===5);g("S.mot=[];S.mo=false;S.view='classe';S.kits=[];S.kids[1].stars-=2;S.days={[dayK()]:{[S.kids[0].id]:S.days[dayK()][S.kids[0].id]}};render()")}
 t('unione: motivi di due docenti sommati',M({w1:1},{w1:2},{w1:4},'x').w1===5);
 g("S.selmode=true;S.msel=[];render()");t('selezione: tutti gli animali visibili e barra dopo di loro',document.querySelectorAll('.kc').length===g('S.kids.length')&&!!document.querySelector('.grid').nextElementSibling.matches('.selbar'));click('jkgr');dl().querySelector('input').value='2';press('OK');t('gruppi a caso: tutti i presenti, senza assenti',g("grpL().length===2&&!S.kids[0].g&&S.kids.filter(k=>k.g).length===2"));click('jkg');t('un tocco sul gruppo lo seleziona',g('S.msel.length')===1);
 g("S.selmode=false;S.kids[0].note='x';S.view='classe';render()");t('appunti, assenze e gruppi non partono con le copie',!/"(note|abs|g)":/.test(JSON.stringify(g("packOf('classe').o.kids"))));
 click('jks');click('jkn');dl().querySelector('input').value='Leo';press('OK');t('nickname doppio rifiutato',g("S.kids[0].nick")==='Luna');press('OK');
 document.querySelector('#kmv').value='t9';click('jkm');press('Sì');t('spostato in un’altra classe con stelle e giorni',g("(s=>S.kids.length===2&&s.kids[0].nick==='Luna'&&s.kids[0].stars===5&&s.days[dayK()][s.kids[0].id].w4===5)(DB.list.find(c=>c.id==='t9').state)"));
 g("S.kids[0].stars=3;S.shop.price={h1:2};S.sel=S.kids[0].id;S.tm=false;S.view='armadio';render()");click('buy',"[data-x='h1']");t('armadio: si paga il prezzo scelto dal docente',g("S.kids[0].stars===1&&S.kids[0].owned[0]==='h1'"));
 g("Object.assign(S,fix(mk()));S.tm=true;S.kids=[K0('a','Aria',0,1,5,[],{}),K0('b','Bea',1,1,0,[],{})];timerOn(1);0");t('timer visibile',document.querySelector('#tmr b').textContent==='1:00');g('timerOff()')}
 t('unione: traguardo di due docenti sommato',M({gn:5},{gn:7},{gn:6}).gn===8);
 g("S.view='isola';S.lim={zoom:true,rot:true};render()");click('jlim',"[data-k='zoom']");g("S.fs=true;render()");t('LIM: zoom spento, rotazione accesa',!document.querySelector("[data-iz='in']")&&!!document.querySelector("[data-iz='l']"));g('S.fs=false');
 {const n0=g('DB.list.length');g('tourOn()');let ko=[];for(let i=0;i<g('TOUR.length');i++){g(`tourGo(${i})`);const s=g(`TOUR[${i}].s`);if(s&&!document.querySelector(s))ko.push(i)}g('tourOff()');t('guida passo passo: ogni passo trova il suo punto '+ko,!ko.length&&g('DB.list.length')===n0&&g('DB.cur')!=='tour')}
 // sicurezza: un collega ostile riempie una classe condivisa di codice, campo per campo. Nessuna pagina deve eseguirlo.
 {const X="x'\"><img class=evil src=x onerror=window.__evil=1>",ok3=window.Z3&&Z3.ok;if(ok3)Z3.ok=false;await g("onSess({user:{id:'u1',email:'a@b.it',user_metadata:{}}})");
 const base=J(g("(()=>{const s=fix(mk()),z=demoQuiz();z.id='q1';return cData({...s,kids:[{...K0('a','Aria',3,12,5,['h2'],{hat:'h2'}),off:{hat:{x:1,y:2}},note:'n',g:1,abs:'2020-01-01'},K0('b','Bea',1,1,9,[],{})],quiz:[z],ev:[{id:'e1',name:'Ev',th:'day',deco:['🌳'],stars:1,acc:'h1',lv:1,gm:'start',given:false}],act:'e1',ann:[{id:'n1',title:'T',text:'x',ic:'📣',st:'festa'}],annAct:'n1',kits:[{id:'x1',name:'Kit',stars:1,lvl:1,accs:['h1'],deco:'🌳'}],log:[{t:1,x:'log'}],stu:{...s.stu,on:true},asg:[{id:'g1',kind:'quiz',quiz:'q1',title:'t',stars:2,min:50,due:'2027-01-01',note:'n'},{id:'g2',kind:'video',title:'v',vid:'dQw4w9WgXcQ',dur:60,stars:1},{id:'g3',kind:'attivita',title:'a',note:'n'}],shop:{price:{h1:2},hide:['h2'],rar:{h1:2},nosp:[1]},goal:{on:true,name:'G',ic:'🎉',kind:'stelle',target:9,gn:2,rew:'r',deco:'🎪'},mot:[{id:'m1',name:'Mio'}],days:{[dayK()]:{a:{stars:3,w1:3,wm1:2}}},teachers:[{id:'t1',name:'M',ic:'👩‍🏫',show:true,walk:true,look:{sk:'#ffffff',hs:1,w:{hat:'h1'}}}]})})()"));
 const names=new Set(),walk=(v,k)=>{if(Array.isArray(v))v.forEach(x=>walk(x,k));else if(v&&typeof v==='object')Object.entries(v).forEach(([q,x])=>{names.add(q);walk(x,q)})};walk(base);
 const swap=(v,k,w)=>Array.isArray(v)?v.map(x=>swap(x,k,w)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([q,x])=>w==='k'&&q===k?[q+X,x]:[q,w==='v'&&q===k?(Array.isArray(x)?x.map(()=>X):X):swap(x,k,w)])):v;
 const holes=new Set();let nr=0;window.__evil=0;
 for(const w of ['v','k'])for(const n of names){const data=swap(base,n,w);
  for(const how of ['nuova','aggiornata']){srv.cls.ev={id:'ev',name:X,data,rev:nr+2};window.__c=J(srv.cls.ev);
   try{g(how==='nuova'?"DB.list=[newEntry(__c,'editor')];DB.cur=DB.list[0].id;S=DB.list[0].state;0":"applyRemote(DB.list[0],__c);S=DB.list[0].state;0")}catch(e){continue}
   if(how==='aggiornata'&&w==='k')continue;
   for(const v of how==='aggiornata'?['classe','compiti','riepilogo']:['classe','scheda','isola','catalogo','quiz','compiti','riepilogo','kit','scambi','alunni','classi','armadio']){nr++;try{g(`S.view='${v}';S.ged=true;S.hist=true;S.mo=true;S.selmode=${nr%2};S.why='m1';S.me=(S.teachers[0]||{}).id;S.sel=(S.kids[0]||{}).id;S.tm=true;render()`)}catch(e){}if(document.querySelector('.evil')){holes.add(v+'/'+n+(w==='k'?' (chiave)':''));document.querySelectorAll('.evil').forEach(e=>e.remove())}}}}
 await wait(50);t('dati ostili di un collega: '+nr+' pagine, nessun codice eseguito '+[...holes],nr>1000&&!holes.size&&!window.__evil);
 g("S.kids=[K0('a','x',0,1,0,[],{})];S.kids[0].nick='<img class=evil>';S.view='classe';render()");t('il testo ostile si vede, ma solo come testo',document.querySelector('#app').textContent.includes('<img class=evil>')&&!document.querySelector('.evil'));let no=0;try{await g('ytPlayer')(document.createElement('div'),X,{})}catch(e){no=e.message==='video'}t('codice video ostile rifiutato',no===true);
 delete srv.cls.ev;if(ok3)Z3.ok=true;g("USER=null;DB.list=[{id:'t1',name:'Uno',state:fix(mk())}];DB.cur='t1';S=DB.list[0].state;S.view='classe';render()")}
 // novità v19
 t('1050 creature e 1217 accessori: nomi e codici tutti diversi',g("SPN.length===1050&&new Set(SPN.map(x=>x.toLowerCase())).size===1050&&SPB.length===1050&&SPEC.length===1050&&AL.length===1217&&new Set(AL.map(a=>a[0])).size===1217&&new Set(AL.map(a=>a[2].toLowerCase())).size===1217"));
 g("S=DB.list[0].state=fix(mk());S.shop.nosp=[1];0");t('un animale tolto prima della v19 toglie anche quelli nati da lui',g("SPB.every((b,i)=>spOk(i)===(b!==1))"));
 g("S.shop={...S.shop,nosp:[...FANT]};0");t('chi voleva solo animali veri non riceve creature inventate',g("SPEC.every((_,i)=>spOk(i)===!isFant(i))&&spL().length>200"));
 g("S.shop={...S.shop,nv:1,nosp:[1]};0");t('scelta nuova: vale solo per la creatura toccata',g("spL().length===1049"));
 g("S.shop.nosp=[];S.kids=[];for(let i=0;i<50;i++)S.kids.push(K0('n'+i,'N'+i,spRnd(),1,0,[],{}));0");t('50 uova: 50 famiglie diverse',g("new Set(S.kids.map(k=>SPB[k.sp])).size===50"));
 g("S.view='classe';S.selmode=true;S.msel=['n1','n2','n3'];UNDO.length=0;render()");click('jkdl');const dt=dl().textContent;press('Sì');
 t('elimina i selezionati: chiede conferma con i nomi e toglie solo loro',dt.includes('N1, N2, N3')&&g("S.kids.length===47&&!S.kids.some(k=>['n1','n2','n3'].includes(k.id))&&!S.msel.length"));click('undo');t('eliminazione multipla: Annulla li riporta',g('S.kids.length===50'));
 g("S.selmode=false;S.quiz=[demoQuiz()];S.quiz[0].id='zz';S.view='quiz';render()");click('jqa',"[data-id='zz']");await wait(30);t('quiz di classe scelto come compito',g("S.view==='compiti'&&S.ct==='quiz'")&&document.querySelector('#zq').value==='zz');
 {const n=g('(S.asg||[]).length');document.querySelector("[data-a='zasg']").disabled=false;click('zasg');t('quiz di classe assegnato',g('S.asg.length')===n+1&&g("S.asg.some(a=>a.quiz==='zz')"))}
 g("DB.pub=true;S.view='quiz';render()");t('alla LIM niente pagine Quiz e Guida',g("S.view==='classe'")&&['quiz','guida'].every(v=>{const b=document.querySelector(`.tabs [data-v='${v}']`);return!b||getComputedStyle(b).display==='none'}));g("DB.pub=false;render()");
 g("LF.acc='DRAGO';S.view='catalogo';render()");t('ricerca accessori: senza badare a maiuscole',document.querySelectorAll('.ctg>*').length>0&&document.querySelectorAll('.ctg>*').length<=61&&g("flt('acc',AL,a=>a[2]).every(a=>/drago/i.test(a[2]))"));g("LF.acc='';0");
 if(window.Z3&&Z3.ok){g("S.kids=[K0('a','Aria',0,1,0,['h1'],{})];S.sel='a';S.view='armadio';render()");await wait(400);const cv=document.querySelector('.big canvas'),e=cv.e3,ev=(n,o)=>cv.dispatchEvent(new PointerEvent(n,{pointerId:1,bubbles:true,...o})),y=e.yaw;
  ev('pointerdown',{clientX:50,clientY:50,buttons:1});ev('pointermove',{clientX:90,clientY:70,buttons:1});const y1=e.yaw,p1=e.pitch;ev('pointermove',{clientX:300,clientY:50,buttons:0});ev('pointermove',{clientX:10,clientY:50,buttons:0});
  t('si gira trascinando, anche in alto, e si ferma se il tasto non è più premuto',y1!==y&&p1>0&&e.yaw===y1);}
 t('ogni comando ha un nome leggibile '+[...new Set(bad)],!bad.length)
 }catch(e){out.push('ERRORE '+e.stack)}
 finally{saved===null?localStorage.removeItem('zoo4'):localStorage.setItem('zoo4',saved);document.querySelectorAll('dialog').forEach(d=>d.remove())}
 return out.join('\n');
};
