// Autocontrollo. Apri il sito in locale e nella console scrivi: await import('/test.js').then(m=>m.default())
// Usa un database finto: non tocca Supabase e alla fine rimette i dati del browser com'erano.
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
 window.__sb={from,rpc,auth:{signOut:async()=>({})}};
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
  const p=g('run(async()=>{await pullAll();await pushAll()})');await wait(80);
  t('il conflitto chiede cosa tenere',!!dl());press('Tieni la mia');await p;
  t('tenuta la mia versione, anche online',srv.cls.srv1.data.kids[0].stars===11&&!dl());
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
  for(const v of ['classe','isola','quiz','kit','scambi','classi','guida','legal']){g(`S.view='${v}';render()`);t('pagina '+v,document.querySelector('#app').textContent.length>40)}
 }catch(e){out.push('ERRORE '+e.stack)}
 finally{saved===null?localStorage.removeItem('zoo4'):localStorage.setItem('zoo4',saved);document.querySelectorAll('dialog').forEach(d=>d.remove())}
 return out.join('\n');
};
