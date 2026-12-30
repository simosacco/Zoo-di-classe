/* La stessa pagina fa i due lati del trasloco. Sul vecchio indirizzo comprime le classi e le mette dopo il # del nuovo link:
   quella parte resta nel browser e non arriva a nessun server. Sul nuovo indirizzo le legge, ma solo se arriva davvero dal vecchio sito. */
const OLD='https://simosacco.github.io',NOW='https://zoodiclasse.pages.dev',$=i=>document.getElementById(i),say=(t,x)=>{$('t').textContent=t;$('x').innerHTML=x};
const btn=(t,f,p)=>{const e=document.createElement('button');e.className='b'+(p?' p':'');e.textContent=t;e.onclick=f;$('b').append(e)};
const full=c=>['kids','quiz','ev','ann'].some(k=>(c.state&&c.state[k]||[]).length),zip=(b,k)=>new Response(new Blob([b]).stream().pipeThrough(k));
const done=()=>{try{localStorage.setItem('zooMoved','1')}catch(e){}};
(async()=>{
 if(location.origin===OLD){
  let raw=null,L=[];try{raw=localStorage.getItem('zoo4');L=JSON.parse(raw).list.filter(full)}catch(e){}
  if(!L.length)return location.replace(NOW+'/');
  say('Il sito ha un nuovo indirizzo',`<p>Ora si trova su <b>zoodiclasse.pages.dev</b>.</p><p>In questo browser hai ${L.length===1?'una classe salvata':L.length+' classi salvate'}: portale con te con un tocco.</p>`);
  btn('Porta le mie classi e continua',async()=>{
   let h='';try{const u=new Uint8Array(await zip(raw,new CompressionStream('gzip')).arrayBuffer());for(let i=0;i<u.length;i+=9000)h+=btoa(String.fromCharCode(...u.subarray(i,i+9000)));h=h.replace(/\+/g,'-').replace(/\//g,'_')}catch(e){}
   if(h&&h.length<1.5e6){done();location.href=NOW+'/trasloco#'+h;return} // oltre, il link è troppo lungo per alcuni browser: si passa dal file
   const a=document.createElement('a'),d=JSON.parse(raw);a.href=URL.createObjectURL(new Blob([JSON.stringify({t:'zoo-full',v:1,db:d})],{type:'application/json'}));a.download='zoo-di-classe-backup.json';a.click();$('b').textContent='';
   say('Quasi fatto','<p>Le tue classi contengono molte immagini, quindi le ho messe in un file: <b>zoo-di-classe-backup.json</b>, nei tuoi download.</p><p>Apri il nuovo sito, vai in <b>Classi</b> e scegli il file sotto “Importa un codice o un file”.</p>');btn('Vai al nuovo sito',()=>{done();location.href=NOW+'/'},1);
  },1);
  btn('Vai senza portarle',()=>{done();location.replace(NOW+'/')});
 }else if(location.hash.length>9&&document.referrer.startsWith(OLD+'/')){
  const h=location.hash.slice(1);history.replaceState(null,'',location.pathname);
  try{
   const u=Uint8Array.from(h.match(/[\w-]{1,12000}={0,2}/g).map(s=>atob(s.replace(/-/g,'+').replace(/_/g,'/'))).join(''),c=>c.charCodeAt(0)),n=JSON.parse(await zip(u,new DecompressionStream('gzip')).text());
   if(!Array.isArray(n.list))throw 0;let a=null;try{a=JSON.parse(localStorage.getItem('zoo4')||'null')}catch(x){}
   // Se qui c’è già qualcosa si aggiunge soltanto: niente viene sostituito, e ripetere il trasloco non crea doppioni.
   if(!a||!Array.isArray(a.list)||!a.list.some(full))a=n;
   else n.list.filter(full).forEach((c,i)=>{if(!a.list.some(x=>c.cid?x.cid===c.cid:x.name===c.name&&JSON.stringify(x.state.kids)===JSON.stringify(c.state.kids)))a.list.push({...c,id:'c'+Date.now()+i})});
   localStorage.setItem('zoo4',JSON.stringify(a));location.replace('/');
  }catch(x){say('Non ci sono riuscito','<p>Le tue classi sono ancora al loro posto, nel vecchio sito: torna indietro e riprova.</p>');btn('Torna indietro',()=>history.back(),1)}
 }else location.replace('./');
})();
