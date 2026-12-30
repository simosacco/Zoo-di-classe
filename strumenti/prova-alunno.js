/* Controllo di sicurezza della pagina degli alunni: riempie di codice ostile ogni campo che il server può mandarle.
   In locale apri /alunno.html e nella console scrivi: await import('/strumenti/prova-alunno.js'); provaAlunno(): "buchi" deve essere vuoto. */
window.provaAlunno=()=>{
 const X="x'\"><img class=evil src=x onerror=window.__evil=1>",px='data:image/png;base64,AA',
 base={rev:1,class:'C',opt:{shop:true,isola:true,quiz:true,trade:true},trade:{kids:[{id:'k1',nick:'B',sp:1,owned:['h1','n1']},{id:'k2',nick:'C',sp:2,owned:[]}],list:[{id:'s1',mine:false,who:'k1',give:'h2',get:'n1',no:false},{id:'s2',mine:true,who:'k1',give:'h2',get:'h1',no:false},{id:'s3',mine:true,who:'k2',give:'h2',get:'h1',no:true}]},me:{id:'a',nick:'Aria',sp:3,stars:50,owned:['h2'],worn:{hat:'h2'},off:{hat:{x:1,y:2}},n:3},shop:{price:{h1:2},hide:['h3'],rar:{h1:2}},ann:{ic:'x',title:'t',text:'t'},
  isola:{dx:['🌳'],ev:{th:'day',deco:['🌳'],name:'e'},goal:{on:true,name:'G',ic:'🎉',kind:'stelle',target:9,gn:2,rew:'r',deco:'🎪'},teachers:[{ic:'x',name:'M',look:{sk:'#fff',hs:1,w:{hat:'h1'}},walk:true}],kids:[{id:'a1',me:true,nick:'Aria',sp:3,worn:{},off:{},n:1},{id:'a2',me:false,nick:'B',sp:1,worn:{hat:'h1'},off:{},n:1}]},
  quiz:[{id:'g1',kind:'quiz',title:'t',note:'n',due:'2027-01-01',stars:2,n:3,total:null},{id:'g2',kind:'video',title:'v',vid:'dQw4w9WgXcQ',dur:60,sec:9,stars:1,total:null},{id:'g3',kind:'attivita',title:'v',stars:1,total:1,good:1,won:1},{id:'g4',kind:'quiz',title:'v',stars:1,n:2,total:2,good:1,won:1}]},
 qz={title:'T',qs:[{t:'mc',q:'q',o:['a','b'],hint:'h',img:px},{t:'imc',q:'q',o:[{e:'x'},{i:px}]},{t:'tf',q:'q'},{t:'mr',q:'q',o:['a','b']},{t:'num',q:'q'},{t:'txt',q:'q'},{t:'ord',q:'q',items:['a','b']},{t:'mat',q:'q',left:['a'],right:['b']},{t:'hot',q:'q',img:px}]},
 res={good:1,total:2,won:1,ok:[true],sol:[{q:'q',sol:'s',exp:'e'}]},holes=new Set(),ok3=Z3.ok,mount=Z3.mount;let n=0;
 const paths=(v,p=[])=>v&&typeof v==='object'?[p,...Object.keys(v).flatMap(k=>paths(v[k],p.concat(k)))]:[p],P=v=>paths(v).filter(p=>p.length),
 put=(o,p)=>{const c=structuredClone(o);let q=c;p.slice(0,-1).forEach(k=>q=q[k]);q[p.at(-1)]=X;return c},
 R=w=>{try{render()}catch{}n++;document.querySelectorAll('.evil').forEach(e=>{holes.add(w);e.remove()})};
 CODE='XXXXXXXXXX';Object.assign(A,{q:null,res:null,vid:null,closed:false});Z3.mount=()=>{};
 for(const three of [false,true]){Z3.ok=three;for(const p of P(base)){A.d=put(base,p);for(const v of ['casa','negozio','isola','compiti','scambi']){A.v=v;A.t={who:'k2',g:'h2'};A.c='all';A.try=v==='negozio'?{hat:'h1'}:{};R(v+' '+p.join('.'))}}}
 for(const p of P(base.trade)){A.d={...base,trade:put(base.trade,p)};A.d.trade.list&&A.d.trade.list.pop&&A.d.trade.list.splice(1);A.v='scambi';A.t={who:'k1',g:'h2',r:'h1',ok:'s1'};R('scambio '+p.join('.'))}
 Z3.ok=false;A.d=base;A.v='compiti';A.try={};
 for(const p of P(qz)){const q=put(qz,p);for(let i=0;i<9;i++){A.q={...q,id:'g1',i,u:[]};R('domanda '+p.join('.'))}}A.q=null;
 for(const p of P(res)){A.res=put(res,p);R('risultato '+p.join('.'))}A.res=null;
 for(const k of ['title','max','dur']){A.vid={title:'t',max:1,dur:60,[k]:X};R('video '+k)}
 A.vid=null;A.d=null;CODE='';A.v='casa';Z3.ok=ok3;Z3.mount=mount;render();return {pagine:n,buchi:[...holes],eseguito:!!window.__evil};
};
