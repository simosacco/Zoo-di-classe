// Autocontrollo. Apri il sito in locale e nella console scrivi: await import('/test.js').then(m=>m.default())
// Usa un database finto (da Supabase legge solo il listino pubblico) e alla fine rimette i dati del browser com'erano.
export default async()=>{
 const g=(0,eval),out=[],saved=localStorage.getItem('zoo4'),wait=ms=>new Promise(r=>setTimeout(r,ms));
 const t=(n,c)=>out.push((c?'ok   ':'ERRORE ')+n),J=x=>JSON.parse(JSON.stringify(x));
 const srv={cls:{},mem:[],off:false,n:0};
 const wrap=f=>{if(srv.off)return{error:{message:'Failed to fetch'}};const v=f();return{data:v===undefined?null:J(v),error:null}};
 const from=tab=>{const q={op:'sel',w:{}},b={select:()=>b,delete(){q.op='del';return b},upsert(){q.op='up';return b},update(){q.op='upd';return b},eq(k,v){q.w[k]=v;return b},single(){q.one=1;return b},maybeSingle(){q.one=1;return b},
  then(a,z){return Promise.resolve(wrap(()=>{
   if(tab==='user_data')return q.op==='sel'?null:undefined;
   if(tab==='classes'){if(q.op==='del'){delete srv.cls[q.w.id];srv.mem=srv.mem.filter(m=>m.c!==q.w.id);return}return srv.cls[q.w.id]}
   if(tab==='class_members'&&q.op==='sel')return srv.mem.map(m=>({role:m.role,classes:srv.cls[m.c]&&{id:m.c,rev:srv.cls[m.c].rev}}));
   return []})).then(a,z)}};return b};
 const rpc=async(n,a)=>wrap(()=>{
  if(n==='create_class'){const id='srv'+(++srv.n);srv.cls[id]={id,name:a.new_name,data:a.new_data,rev:1};srv.mem.push({c:id,role:'owner'});return srv.cls[id]}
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
 {const c=window.ZOO_CONFIG,L=await fetch(c.url+'/rest/v1/catalog?select=id,cat,price,name',{headers:{apikey:c.key}}).then(r=>r.json()),A=g('AL');t('listino del server uguale al catalogo',L.length===A.length&&A.every(a=>L.some(x=>x.id===a[0]&&x.cat===a[4]&&x.price===a[3]&&x.name===a[2])))}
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
  const bad=[];for(const v of ['classe','isola','catalogo','quiz','compiti','riepilogo','kit','scambi','alunni','classi','guida','sostieni','legal']){g(`S.view='${v}';S.ged=true;S.me=S.teachers[0].id;catS().ed=true;render()`);t('pagina '+v,document.querySelector('#app').textContent.length>40);document.querySelectorAll('#app button,#app input,#app select,#app textarea,#app img').forEach(e=>{const l=e.tagName==='IMG'?e.hasAttribute('alt'):e.getAttribute('aria-label')||(e.labels&&e.labels.length)||/[a-zà-ú0-9]{2}|\d/i.test(e.textContent)&&e.tagName==='BUTTON';if(!l)bad.push(v+':'+(e.id||e.dataset.a||e.tagName))})}
 // novità v10
 g("Object.assign(S,fix(mk()));S.kids=[K0('a','Aria',0,1,5,[],{}),K0('b','Bea',1,1,0,[],{})];S.view='isola';S.ged=true;S.drafts={};render()");
 document.querySelector('#gname').value='Festa';document.querySelector('#gtar').value='4';document.querySelector('#gkind').value='stelle';click('jgs');
 g("addSt(S.kids[0],3);addSt(S.kids[1],2);addSt(S.kids[0],-1);render()");
 t('traguardo: contano le stelle date, non quelle tolte o spese',g('S.goal.on&&S.goal.gn')>=4&&g('S.kids[0].stars')===7);
 g("S.goal={...S.goal,deco:'🎪'};S.dx=[];render()");click('jgok');t('traguardo raggiunto: decorazione e conteggio azzerato',g("S.dx.includes('🎪')&&!S.goal.on&&S.goal.gn===0"));
 t('riepilogo: stelle segnate nel giorno',g("S.days[dayK()].b.stars")===2);
 g("S.view='catalogo';catS().ed=true;catS().c='all';catS().yr=-1;render()");const pi=document.querySelector("[data-pr='h1']");pi.value='1';pi.dispatchEvent(new Event('change',{bubbles:true}));click('jph',"[data-x='h2']");
 g("DB.list.push({id:'t9',name:'Nove',state:fix(mk())});render()");document.querySelector("[data-pc='t9']").checked=true;click('jpc',"[data-w='some'],[data-a='jpc']:not([data-w='all'])");press('Sì');
 t('prezzi e oggetti nascosti copiati in un’altra classe',g("(s=>s.price.h1===1&&s.hide.includes('h2'))(DB.list.find(c=>c.id==='t9').state.shop)"));
 g("S.view='armadio';S.sel='a';S.tm=false;render()");t('oggetto nascosto: non in vendita per l’alunno',!document.querySelector("#app [data-x='h2']"));
 t('unione: traguardo di due docenti sommato',M({gn:5},{gn:7},{gn:6}).gn===8);
 g("S.view='isola';S.lim={zoom:true,rot:true};render()");click('jlim',"[data-k='zoom']");g("S.fs=true;render()");t('LIM: zoom spento, rotazione accesa',!document.querySelector("[data-iz='in']")&&!!document.querySelector("[data-iz='l']"));g('S.fs=false');
 {const n0=g('DB.list.length');g('tourOn()');let ko=[];for(let i=0;i<g('TOUR.length');i++){g(`tourGo(${i})`);const s=g(`TOUR[${i}].s`);if(s&&!document.querySelector(s))ko.push(i)}g('tourOff()');t('guida passo passo: ogni passo trova il suo punto '+ko,!ko.length&&g('DB.list.length')===n0&&g('DB.cur')!=='tour')}
 t('ogni comando ha un nome leggibile '+[...new Set(bad)],!bad.length)
 }catch(e){out.push('ERRORE '+e.stack)}
 finally{saved===null?localStorage.removeItem('zoo4'):localStorage.setItem('zoo4',saved);document.querySelectorAll('dialog').forEach(d=>d.remove())}
 return out.join('\n');
};
