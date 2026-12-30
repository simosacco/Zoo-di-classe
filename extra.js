/* Lato docente: traguardo comune, negozio della classe, personaggio, compiti, riepilogo, sostegno e pubblicità. Le azioni iniziano per “j”. */
/* ---------- stelle, riepilogo del giorno e traguardo ---------- */
const dayK=(t=Date.now())=>new Date(t).toLocaleDateString('sv-SE');
// Unico punto in cui il docente dà o toglie stelle: aggiorna anche il giorno e il traguardo della classe.
function addSt(k,n,why=''){
 const b=k.stars;k.stars=Math.max(0,b+n);const r=k.stars-b;if(!r)return;
 const d=dayK(),D=S.days[d]||(S.days[d]={}),x=D[k.id]||(D[k.id]={stars:0});x.stars=Math.max(0,(x.stars||0)+r);if(r>0&&whyN(why))x['w'+why]=(x['w'+why]||0)+r;
 const old=dayK(Date.now()-120*864e5);for(const q in S.days)if(q<old)delete S.days[q];
 if(S.goal.on&&S.goal.kind==='stelle')S.goal={...S.goal,gn:Math.max(0,(S.goal.gn||0)+r)};
}
const GIC=['🎉','🍕','🎬','🌳','⚽','🎨','🎵','🚌','🍦','📚','🏖️','🎪'];
function goalCard(){
 const g=S.goal,ed=S.ged||!g.on;
 let h=`<section class='card priv' id='goalc'><b>Traguardo della classe</b><p class='mu'>Un obiettivo da raggiungere tutti insieme. Si vede solo il totale: mai chi ha contribuito e quanto.</p>`;
 if(!ed)h+=`${goalBar(g)}<div class='row' style='margin-top:10px'>${g.kind==='mano'?`<button class='b p' data-a='jgn' data-n='1'>+1 passo</button><button class='b' data-a='jgn' data-n='-1'>−1</button>`:''}${(g.gn||0)>=g.target?`<button class='b p' data-a='jgok'>🎉 Festeggia e chiudi</button>`:''}<button class='b' data-a='jged'>✏️ Modifica</button><button class='b' data-a='jgoff'>Togli</button></div>`;
 else h+=`<div class='row'><input id='gname' maxlength='40' placeholder='Nome (es. Festa in giardino)' value='${esc(g.on?g.name:'')}'><label>Simbolo ${sel('gic',GIC.map(x=>[x,x]),g.ic)}</label><label>Si riempie con ${sel('gkind',[['stelle','le stelle date alla classe'],['compiti','i compiti consegnati'],['mano','i passi che aggiungo io']],g.kind)}</label><label>Quanto serve <input id='gtar' type='number' min='1' max='9999' value='${+g.target}' style='width:110px;min-width:0'></label></div><div class='row' style='margin-top:8px'><input id='grew' maxlength='60' placeholder='Cosa succede alla fine (es. mezz’ora di giochi)' value='${esc(g.on?g.rew:'')}'><label>Decorazione in regalo ${sel('gdec',[['','nessuna']].concat(DECO.map(e=>[e,e])),g.deco)}</label><button class='b p' data-a='jgs'>${g.on?'Salva':'Crea il traguardo'}</button>${g.on?`<button class='b' data-a='jged'>Annulla</button>`:''}</div>`;
 return h+'</section>';
}
/* ---------- negozio della classe ---------- */
const priceOf=a=>{const p=S.shop.price[a[0]];return Number.isFinite(p)?p:a[3]},hid=id=>S.shop.hide.includes(id);
function shopBar(L){
 const o=DB.list.filter(c=>c.id!==DB.cur&&!(c.cid&&c.role==='viewer'));
 return `<div class='shop' id='shopbar'><p class='mu'>Per ogni oggetto decidi il prezzo, la rarità e se gli alunni possono comprarlo. Gli oggetti tolti dal negozio li puoi sempre regalare tu, con kit, quiz ed eventi. Chi li ha già li tiene.</p><div class='row' style='justify-content:flex-start'><button class='b' data-a='jpv' data-v='1'>Metti in vendita i ${L.length} trovati</button><button class='b' data-a='jpv' data-v='0'>Togli dal negozio i ${L.length} trovati</button><button class='b' data-a='jpr'>Torna alle scelte di partenza</button><button class='b' data-a='jsh' data-w='shop'>📤 Manda queste scelte a un collega</button></div>${o.length?`<fieldset><legend>Usa le stesse scelte (modelli, prezzi, rarità, vendita) anche in</legend>${o.map(c=>`<label class='in'><input type='checkbox' data-pc='${c.id}'>${esc(c.name)}</label>`).join('')}<div class='row' style='justify-content:flex-start'><button class='b p' data-a='jpc'>Applica alle classi scelte</button><button class='b' data-a='jpc' data-w='all'>Applica a tutte le classi</button></div></fieldset>`:`<p class='mu'>Quando avrai altre classi potrai copiare qui queste scelte.</p>`}</div>`;
}
const shopTile=a=>`<div class='ct ed ${hid(a[0])?'off':''}'>${accI(a[0],64)}<b>${esc(a[2])}</b><label><input type='number' min='0' max='999' data-pr='${a[0]}' value='${priceOf(a)}' aria-label='Prezzo di ${esc(a[2])}'><span>⭐</span></label><select data-rr='${a[0]}' aria-label='Rarità di ${esc(a[2])}' style='border-color:${RAR[rarOf(a,S.shop)][1]}'>${RAR.map((r,i)=>`<option value='${i}' ${i===rarOf(a,S.shop)?'selected':''}>${r[0]}</option>`).join('')}</select><button class='b' data-a='jph' data-x='${a[0]}' aria-pressed='${!hid(a[0])}'>${hid(a[0])?'🚫 Solo in regalo':'🛍️ In vendita'}</button></div>`;
/* ---------- personaggio del docente ---------- */
const SKIN=[['#ffe0c7','molto chiara'],['#f7c9a0','chiara'],['#e0a878','ambrata'],['#b97a4b','bruna'],['#8a5530','scura'],['#5c3820','molto scura']];
const HAIR=['Corti','Lunghi','Codini','Chignon','Ricci','Coda','Calvo'],CLK={hc:'Colore dei capelli',cc:'Colore della giacca',tr:'Colore dei pantaloni'};
const lookT=()=>S.teachers.find(t=>t.id===S.me);
function lookCard(){
 const t=lookT();if(!t)return '';if(!D3())return `<p class='mu'>Per personalizzare il personaggio serve un dispositivo che mostri il 3D.</p>`;
 const L=Z3.look(t),c=S.mec||'hat';
 return `<div class='cat look' id='lookc'><div class='ctr'><div class='big d3'>${p3('hum',t.ic,300,290,'m',"data-spin='1'")}</div>${giro()}<b>${esc(t.name)}</b><div class='row' style='margin-top:8px'><button class='b p' data-a='jme' data-id='${t.id}'>✔ Fatto</button><button class='b' data-a='jlr'>Torna al personaggio di partenza</button></div></div>
<div><b>Aspetto</b><div class='row' style='justify-content:flex-start;margin:8px 0' role='group' aria-label='Pelle'>${SKIN.map(([h,n])=>`<button class='sk ${L.sk===h?'on':''}' style='background:${h}' data-a='jlk' data-k='sk' data-v='${h}' aria-label='Pelle ${n}' aria-pressed='${L.sk===h}'></button>`).join('')}</div>
<div class='row' style='justify-content:flex-start'><label>Capelli <select data-lk='hs'>${HAIR.map((n,i)=>`<option value='${i}' ${+L.hs===i?'selected':''}>${n}</option>`).join('')}</select></label>${Object.keys(CLK).map(k=>`<label>${CLK[k]}<input type='color' data-lk='${k}' value='${L[k]}'></label>`).join('')}<label class='in'><input type='checkbox' data-lk='bd' ${L.bd?'checked':''}>Barba</label></div>
<b style='display:block;margin-top:14px'>Cosmetici e accessori</b><div class='chips' style='margin:8px 0'>${Object.entries(CAT).map(([k,n])=>`<button class='b ${c===k?'p':''}' data-a='jlc' data-c='${k}' aria-pressed='${c===k}'>${n}</button>`).join('')}</div>${srcB('look','Cerca un accessorio')}<div class='tiles' style='margin-top:8px'>${pag('look:'+c,flt('look',ACC[c],a=>a[2]),a=>`<button class='b tile ${L.w[c]===a[0]?'on':''}' data-a='jlw' data-x='${a[0]}' data-c='${c}' title='${esc(a[2])}' aria-label='${esc(a[2])}' aria-pressed='${L.w[c]===a[0]}'>${accI(a[0],52)}</button>`)||`<p class='mu'>Nessun accessorio con questo nome.</p>`}</div></div></div>`;
}
/* ---------- compiti ---------- */
const onl=()=>TO||(typeof USER!=='undefined'&&USER&&cur0().cid),stuT=()=>TO?TOT:(typeof CL!=='undefined'&&CL.stu&&CL.stu.cid===cur0().cid?CL.stu:null);
const KIND={quiz:['📝','Questionario'],video:['🎬','Video'],attivita:['📖','Attività']};
const asgT=a=>a.title||(S.quiz.find(z=>z.id===a.quiz)||{title:'Questionario eliminato'}).title;
const dateIt=d=>/^\d{4}-\d\d-\d\d$/.test(d||'')?new Date(d+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'long'}):'';
function compiti(){
 if(S.qe&&S.qe.home)return qed();
 const c=S.ct||'quiz',qs=S.quiz.filter(z=>z.qs.some(q=>q.t!=='voce')).sort((a,b)=>!!b.home-!!a.home),st=[0,1,2,3,5,10].map(n=>[n,n]);
 const com=`<div class='row' style='margin-top:8px'><label>Entro il (facoltativo) <input type='date' id='jdu'></label><input id='jno' maxlength='200' placeholder='Una nota per gli alunni (facoltativa)'></div>`;
 let h=`<section class='card'><div class='top'><div><h2>Compiti per gli alunni</h2><div class='mu'>Ognuno li svolge da solo, con la sua tessera. Per giocare tutti insieme alla LIM usa <button class='lnk' data-a='view' data-v='quiz'>Quiz in classe</button>.</div></div><button class='b' data-a='view' data-v='riepilogo'>📊 Riepilogo</button></div>`;
 if(!onl())h+=`<p>Per assegnare un compito la classe deve essere online: accedi con Google e salvala nel cloud. Intanto puoi preparare i questionari.</p><button class='b p' data-a='view' data-v='classi'>Vai alla pagina Classi</button>`;
 else if(!S.stu.on||!S.stu.quiz)h+=`<p class='ro' style='margin:12px 0 0'>Gli alunni adesso non vedono i compiti: ${S.stu.on?'i compiti sono spenti':'l’accesso è chiuso'}. <button class='b' data-a='${S.stu.on?'zopt':'zon'}' data-k='quiz'>Apri</button></p>`;
 h+=`</section><section class='card' id='newasg'><b>Nuovo compito</b><div class='chips' style='margin:10px 0'>${Object.entries(KIND).map(([k,n])=>`<button class='b ${c===k?'p':''}' data-a='jct' data-k='${k}' aria-pressed='${c===k}'>${n[0]} ${n[1]}</button>`).join('')}</div>`;
 if(c==='quiz'){
  h+=`<p class='mu'>Si corregge da solo e le stelle arrivano subito. Le domande “a voce” vengono saltate.</p>`+(qs.length?`<div class='row'>${sel('zq',qs.map(z=>[z.id,z.title+(z.home?'':' (dai quiz in classe)')+' · '+z.qs.length+' domande']),'')}<label>Premio ⭐ ${sel('zs',st,2)}</label><label>se ne indovina almeno ${sel('zm',[[1,'una'],[50,'metà'],[70,'il 70%'],[100,'tutte']],50)}</label></div>${com}<div class='row' style='margin-top:10px'><button class='b p' data-a='zasg' ${onl()?'':'disabled'}>Assegna</button></div>`:'')+`<div class='qrow' style='margin-top:12px'><b>I miei quiz e questionari</b><button class='b' data-a='jqn'>+ Nuovo questionario</button></div>${S.quiz.slice().sort((a,b)=>!!b.home-!!a.home).map(z=>`<div class='qrow'><span>${esc(z.title)} <small class='mu'>${z.qs.length} domande${z.home?'':' · dai quiz in classe'}</small></span><span class='row'><button class='b p' data-a='jqa' data-id='${z.id}' ${z.qs.length?'':'disabled'}>📝 Scegli per il compito</button><button class='b' data-a='qedit' data-id='${z.id}'>✏️ Modifica</button><button class='b' data-a='jsh' data-w='quiz' data-id='${z.id}' aria-label='Condividi ${esc(z.title)}'>📤</button><button class='b' data-a='qdel' data-id='${z.id}'>🗑</button></span></div>`).join('')||`<p class='mu'>Ancora nessuno: creane uno qui, oppure nella pagina “Quiz in classe”. Li trovi tutti in questo elenco.</p>`}`;
 }else if(c==='video'){const v=S.vd;
  h+=`<p class='mu'>Un video di YouTube. L’alunno lo guarda dentro al sito: può fermarlo e tornare indietro, ma non andare avanti. Il compito è fatto solo quando l’ha visto tutto.</p><div class='row'><input id='jvu' placeholder='Incolla il link di YouTube'><button class='b ${v?'':'p'}' data-a='jvc'>Controlla il video</button></div>${v?`<p>✔ <b>${esc(v.title)}</b> · ${mmss(v.dur)}</p><div class='row'><input id='jvt' maxlength='80' placeholder='Titolo per gli alunni' value='${esc(v.title)}'><label>Premio ⭐ ${sel('jvs',st,1)}</label></div>${com}<div class='row' style='margin-top:10px'><button class='b p' data-a='jva' ${onl()?'':'disabled'}>Assegna il video</button></div>`:''}`;
 }else h+=`<p class='mu'>Qualcosa da fare lontano dallo schermo: leggere, disegnare, costruire. L’alunno segna “Ho finito”; le stelle le dai tu, dopo aver controllato.</p><div class='row'><input id='jat' maxlength='80' placeholder='Cosa devono fare (es. Leggi pagina 12)'><label>Premio ⭐ ${sel('jas',st,1)}</label></div>${com}<div class='row' style='margin-top:10px'><button class='b p' data-a='jaa' ${onl()?'':'disabled'}>Assegna l’attività</button></div>`;
 h+='</section>'+iaCard(c);const T=stuT();if(onl()&&!T)return h+`<p class='mu ctr'>Carico i risultati…</p>`;
 for(const a of S.asg){const k=a.kind||'quiz',R=T?T.res.filter(r=>r.asg===a.id):[],done=S.kids.filter(x=>R.some(r=>r.kid===x.id));
  h+=`<section class='card asg'><div class='top'><div><b>${KIND[k][0]} ${esc(asgT(a))}</b><div class='mu'>${KIND[k][1]} · ${done.length} su ${S.kids.length} ${done.length===1?'ha finito':'hanno finito'}${a.stars?` · premio ${+a.stars} ⭐`:''}${dateIt(a.due)?' · entro il '+dateIt(a.due):''}${k==='video'?' · '+mmss(a.dur):''}</div>${a.note?`<div>${esc(a.note)}</div>`:''}</div><button class='b' data-a='zdel' data-id='${a.id}'>Chiudi il compito</button></div>${done.length?`<div class='rt'><table><thead><tr><th>Alunno</th><th>${k==='quiz'?'Giuste':'Stato'}</th><th>Stelle</th><th></th></tr></thead><tbody>${done.map(x=>{const r=R.find(q=>q.kid===x.id),paid=(a.paid||[]).includes(x.id);return `<tr><td>${esc(x.nick)}</td><td>${k==='quiz'?r.good+' su '+r.total:k==='video'?'visto tutto':'dice di aver finito'}</td><td>${r.stars?'+'+r.stars+' ⭐':paid?'+'+a.stars+' ⭐':k==='attivita'&&a.stars?`<button class='b' data-a='jpay' data-id='${x.id}' data-x='${a.id}'>Dai ${+a.stars} ⭐</button>`:'—'}</td><td><button class='b' data-a='zredo' data-id='${x.id}' data-x='${a.id}' aria-label='Fai rifare a ${esc(x.nick)}'>Fai rifare</button></td></tr>`}).join('')}</tbody></table></div>`:''}</section>`}
 return h+(S.asg.length?'':`<p class='ctr mu'>Nessun compito assegnato.</p>`);
}
async function ytCheck(id){
 const o=document.createElement('dialog');o.className='mdl yt';o.innerHTML=`<h2>Controlla il video</h2><div class='ytb'></div><p role='status'>Carico il video…</p><p class='mu'>Guardalo tutto prima di assegnarlo: ne sei responsabile tu.</p><div class='row'><button class='b p' disabled>Usa questo video</button><button class='b' data-n>Annulla</button></div>`;
 const m=t=>o.querySelector('[role=status]').textContent=t,[y,n]=o.querySelectorAll('button');let p,iv;const end=()=>{clearInterval(iv);o.close();o.remove()};n.onclick=end;o.addEventListener('cancel',end);document.body.append(o);o.showModal();
 try{p=await ytPlayer(o.querySelector('.ytb'),id,{error:c=>m(c===101||c===150?'L’autore non permette di vedere questo video fuori da YouTube. Scegline un altro.':'Questo video non si può aprire. Controlla il link.')});
  p.mute();p.playVideo();iv=setInterval(()=>{const d=p.getDuration&&p.getDuration();if(!(d>0))return;clearInterval(iv);const t=(p.getVideoData()||{}).title||'Video';m('Durata: '+mmss(d));y.disabled=false;y.onclick=()=>{S.vd={vid:id,dur:Math.floor(d),title:t.slice(0,80)};delete S.drafts['compiti:jvt'];end();render()}},300)
 }catch(e){if(e.message==='rete')m('Non riesco a raggiungere YouTube: forse la rete della scuola lo blocca.')}
}
/* ---------- riepilogo ---------- */
function riepilogo(){
 const N=S.rp||30,T=stuT(),from=dayK(Date.now()-(N-1)*864e5),days=Array.from({length:Math.min(N,30)},(_,i)=>dayK(Date.now()-(Math.min(N,30)-1-i)*864e5));
 const sum=(k,f=from)=>Object.entries(S.days).reduce((s,[d,x])=>s+(d>=f&&x[k]?x[k].stars||0:0),0),tot=days.map(d=>Object.values(S.days[d]||{}).reduce((s,x)=>s+(x.stars||0),0)),mx=Math.max(1,...tot);
 const R=(T?T.res:[]).filter(r=>dayK(new Date(r.at))>=from),old=dayK(Date.now()-14*864e5),kids=S.kids.slice().sort((a,b)=>a.nick.localeCompare(b.nick,'it')),quiet=Object.keys(S.days).some(d=>d<=old)?kids.filter(k=>!out(k)&&!sum(k.id,old)):[];
 const W={};for(const r of R){const a=S.asg.find(x=>x.id===r.asg),z=a&&S.quiz.find(x=>x.id===a.quiz);if(!z||!Array.isArray(r.detail))continue;z.qs.filter(q=>q.t!=='voce').forEach((q,i)=>{if(r.detail[i]===undefined)return;const w=W[z.id+i]||(W[z.id+i]={q:q.q,z:z.title,n:0,no:0});w.n++;if(!r.detail[i])w.no++})}
 const hard=Object.values(W).filter(w=>w.no).sort((a,b)=>b.no/b.n-a.no/a.n).slice(0,8);
 return `<section class='card'><div class='top'><div><h2>Riepilogo</h2><div class='mu'>Lo vedi solo tu. Gli alunni sono in ordine alfabetico: non è una classifica.</div></div><label>Periodo ${sel('rper',[[7,'ultimi 7 giorni'],[30,'ultimi 30 giorni'],[120,'ultimi 4 mesi']],N)}</label></div><div class='kpi'><div><b>${kids.reduce((s,k)=>s+sum(k.id),0)}</b>stelle date</div><div><b>${R.length}</b>compiti consegnati</div><div><b>${(q=>{const t=q.reduce((s,r)=>s+r.total,0);return t?Math.round(q.reduce((s,r)=>s+r.good,0)/t*100)+'%':'—'})(R.filter(r=>Array.isArray(r.detail)&&r.detail.length))}</b>risposte giuste</div></div></section>
<section class='card' id='rpd'><b>Stelle giorno per giorno</b><div class='brs' role='img' aria-label='Stelle date negli ultimi ${days.length} giorni: ${tot.reduce((a,b)=>a+b,0)} in tutto'>${days.map((d,i)=>`<span title='${dateIt(d)}: ${tot[i]} stelle'><i style='height:${tot[i]/mx*100}%'></i></span>`).join('')}</div><div class='top mu'><span>${dateIt(days[0])}</span><span>oggi</span></div></section>
${quiet.length?`<section class='card' id='rpq'><b>Da incoraggiare</b><p>Da due settimane non ricevono stelle: ${quiet.map(k=>esc(k.nick)).join(', ')}.</p></section>`:''}
${(L=>L.length?`<section class='card' id='rpw'><b>Per cosa hanno ricevuto stelle</b>${L.map(w=>`<div class='qrow'><span>${esc(w[0])}</span><b>${w[1]} ⭐</b></div>`).join('')}</section>`:'')(whyL().map(([i,w])=>[w,Object.entries(S.days).reduce((s,[d,x])=>s+(d>=from?Object.values(x).reduce((q,y)=>q+(+y['w'+i]||0),0):0),0)]).filter(w=>w[1]).sort((a,b)=>b[1]-a[1]))}<section class='card' id='rph'><b>Domande più difficili</b>${hard.length?hard.map(w=>`<div class='qrow'><span>${esc(w.q)}<br><small class='mu'>${esc(w.z)}</small></span><span class='badge'>sbagliata da ${w.no} su ${w.n}</span></div>`).join(''):`<p class='mu'>Compariranno quando gli alunni avranno consegnato qualche questionario.</p>`}</section>
<section class='card' id='rpk'><b>Alunno per alunno</b><div class='rt'><table><thead><tr><th>Alunno</th><th>Stelle ricevute</th><th>Compiti fatti</th><th>Risposte giuste</th></tr></thead><tbody>${kids.map(k=>{const r=R.filter(x=>x.kid===k.id),q=r.filter(x=>Array.isArray(x.detail)&&x.detail.length),t=q.reduce((s,x)=>s+x.total,0);return `<tr><td><button class='lnk' data-a='jks' data-id='${k.id}'>${esc(k.nick)}</button></td><td>${sum(k.id)}</td><td>${r.length}${S.asg.length?' su '+S.asg.length:''}</td><td>${t?Math.round(q.reduce((s,x)=>s+x.good,0)/t*100)+'%':'—'}</td></tr>`}).join('')}</tbody></table></div><p class='mu'>Il conteggio delle stelle parte dal 30 dicembre 2026 e conserva gli ultimi 4 mesi. I compiti chiusi non compaiono più.</p></section>`;
}
/* ---------- sostegno e pubblicità ---------- */
// Un solo abbonamento, tre modi di pagarlo. Righe = il conto dello sconto: devono sempre dare il prezzo (lo controlla test.js).
const TIER=[
 {e:'🌱',n:'Ogni mese',p:2,u:'al mese',r:[],x:'Si rinnova ogni mese, finché non lo disdici.'},
 {e:'🦊',n:'Ogni anno',p:18,u:'all’anno',r:[['12 mesi a 2 €',24],['Luglio e agosto: in vacanza non paghi',-4],['Sconto perché paghi in anticipo',-2]],x:'È come 1,50&nbsp;€ al mese. Si rinnova ogni anno, finché non lo disdici.',h:'Nella pagina che si apre premi “Unisciti” e poi scegli “Pay annually” (paga ogni anno).'},
 {e:'🦁',n:'5 anni',p:80,u:'per 5 anni',r:[['60 mesi a 2 €',120],['Luglio e agosto: 5 estati che non paghi',-20],['Sconto perché paghi in anticipo',-20]],x:'È come 1,33&nbsp;€ al mese. Paghi una volta sola: non si rinnova.',shop:true}];
const tierCard=(t,b)=>{const full=t.r.length?t.r[0][1]:0,ok=b&&(!t.shop||CFG0.bmc5);
 return `<section class='card ctr'><div style='font-size:52px;line-height:1.2'>${t.e}</div><h3>${t.n}</h3><p class='pr'><b>${t.p} €</b> ${t.u}</p>${full?`<p class='badge'>Risparmi ${full-t.p} €</p><div class='conto'>${t.r.map(r=>`<div><span>${r[0]}</span><b>${r[1]<0?'− '+-r[1]:r[1]} €</b></div>`).join('')}<div class='tot'><span>Paghi</span><b>${t.p} €</b></div></div>`:''}<p class='mu'>${t.x}</p>${ok?`<a class='b p' target='_blank' rel='noopener' href='${b}/${t.shop?'e/'+CFG0.bmc5:'membership'}'>Scegli</a>${t.h?`<p class='mu'><small>${t.h}</small></p>`:''}`:`<button class='b' disabled>Presto disponibile</button>`}</section>`};
function sostieni(){
 const b=/^https:\/\/(www\.)?buymeacoffee\.com\/[\w.-]+$/.test(CFG0.bmc||'')?CFG0.bmc:'',s=typeof CL!=='undefined'&&CL.sup;
 return `<section class='card ctr'><h2>Sostieni Zoo di classe</h2><p>Il sito è gratuito e completo per tutti. L’abbonamento toglie dalle tue pagine gli annunci e gli inviti a sostenere il sito: è l’unica differenza. È uno solo, scegli tu ogni quanto pagarlo.</p>${s?`<p class='badge'>💚 Grazie! Il tuo abbonamento è attivo: niente annunci.${Date.parse(s.until)?` Hai pagato fino al ${new Date(s.until).toLocaleDateString('it-IT')}.`:''}</p>`:''}</section>
<div class='tiers'>${TIER.map(t=>tierCard(t,b)).join('')}</div>
<section class='card ctr'><h3>☕ Preferisci una donazione?</h3><p>Una volta sola, dell’importo che vuoi. Non toglie gli annunci, ma aiuta il sito a crescere.</p>${b?`<a class='b' target='_blank' rel='noopener' href='${b}'>Offri un caffè</a>`:`<button class='b' disabled>Presto disponibile</button>`}</section>
<section class='card'><b>Come funziona</b><p>I pagamenti si fanno su Buy Me a Coffee: noi non vediamo mai la tua carta. Usa <b>la stessa email</b> con cui accedi qui con Google: è così che il sito riconosce l’abbonamento. Se paghi ogni mese o ogni anno si rinnova da solo finché non lo disdici: puoi farlo quando vuoi da Buy Me a Coffee, e gli annunci restano spenti fino alla fine del periodo pagato. Quello da 5 anni finisce da solo. Se il sito chiudesse prima, ti restituiamo la parte non usata.</p><p class='mu'>Oggi gli annunci sono quelli del sito stesso; in futuro potranno esserci anche quelli di Google. Con l’abbonamento non vedi né gli uni né gli altri. Gli alunni non vedono mai annunci, con o senza abbonamento.</p></section>
<section class='card'><b>Ci hai ripensato?</b><p>Entro 14 giorni dal pagamento di un abbonamento puoi recedere senza dare spiegazioni: ti restituiamo tutto.</p><button class='b' data-a='jrec'>Recedere dal contratto qui</button><p class='mu'>Le regole complete sono nei <a href='termini.html#abbonamenti'>Termini d’uso</a>.</p></section>`;
}
// Annunci: solo in fondo a tre pagine del docente, mai alla LIM, sull’isola, nei quiz o nella pagina degli alunni.
// Stanno fuori da #app perché ogni clic ridisegna la pagina: così l’annuncio di Google non si ricarica.
const CFG0=window.ZOO_CONFIG||{};let _ad=false;
// Chi non vede né annunci né inviti: chi ha l’abbonamento, la classe alla LIM, la guida passo passo.
const promoOk=()=>!DB.pub&&!S.fs&&!TO&&(typeof CL==='undefined'||!cloudOn()||CL.ses&&!CL.sup&&(!USER||CL.supOk));
const adOk=()=>['classi','guida','legal'].includes(S.view)&&promoOk();
const HOUSE=[['🦁','Pagine più pulite','Con 2 € al mese, o 18 € all’anno, gli annunci spariscono dalle tue pagine.','Togli gli annunci','sostieni'],['☕','Ti è utile Zoo di classe?','Una piccola donazione aiuta a tenerlo gratuito per tutti i docenti.','Come donare','sostieni'],['💡','Che cosa ti manca?','Un’idea, un problema, un complimento: il tuo messaggio arriva a chi crea il sito.','Scrivi un messaggio','']];
let _hn=Math.floor(Math.random()*HOUSE.length);
function ads(){
 const e=document.getElementById('ad'),A=CFG0.ads||{},ok=adOk();e.hidden=!ok;if(!promoOk()||S.view==='sostieni')$('#inv').hidden=true;if(!ok||_ad===true)return;
 if(!A.on||!A.client||!A.slot){if(_ad===S.view)return;_ad=S.view;const h=HOUSE[_hn++%HOUSE.length]; // un annuncio diverso a ogni cambio pagina
  e.innerHTML=`<small class='mu'>Annuncio di Zoo di classe · <button class='lnk' data-a='view' data-v='sostieni'>togli gli annunci</button></small><div class='had'><span aria-hidden='true'>${h[0]}</span><div><b>${h[1]}</b><p>${h[2]}</p></div><button class='b p' data-a='${h[4]?'view':'jfb'}' data-v='${h[4]}'>${h[3]}</button></div>`;return}
 _ad=true;
 // Il messaggio per il consenso è quello certificato di Google (AdSense → Privacy e messaggi) e arriva con questo script.
 e.innerHTML=`<small class='mu'>Pubblicità · <button class='lnk' data-a='view' data-v='sostieni'>toglila</button></small><ins class='adsbygoogle' style='display:block;height:100px' data-ad-client='${esc(A.client)}' data-ad-slot='${esc(A.slot)}' data-full-width-responsive='false'></ins>`;
 const q=window.adsbygoogle=window.adsbygoogle||[];q.requestNonPersonalizedAds=1;q.push({});const s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+encodeURIComponent(A.client);s.onerror=()=>e.hidden=true;document.head.append(s);
}
// Invito vicino al titolo: dopo 10 minuti di uso, poi ogni 30. Mai mentre si lavora su isola, quiz o una finestra aperta.
const INV=[['💚','Ti piace Zoo di classe? Con un piccolo aiuto resta gratuito per tutti.','Come aiutare'],['🌱','Preferisci pagine senza annunci? Bastano 2 € al mese.','Toglili'],['☕','Se il sito ti piace considera di offrirci un caffè o di abbonarti! Grazie &lt;3','Come aiutare']];
let _use=0,_in=0;
const invDue=m=>m>=10&&(m-10)%30===0;
function invite(){const e=$('#inv'),v=INV[_in++%INV.length];e.innerHTML=`<span aria-hidden='true'>${v[0]}</span><p>${v[1]}</p><button class='b p' data-a='view' data-v='sostieni'>${v[2]}</button><button class='b' data-a='jinx' aria-label='Chiudi il messaggio'>✕</button>`;e.hidden=false}
setInterval(()=>{if(document.hidden||!promoOk())return;if(invDue(_use+1)&&(['quiz','isola','sostieni'].includes(S.view)||document.querySelector('dialog[open]')))return;if(invDue(++_use))invite()},6e4);
// Finestra con campi: ok(cerca) restituisce il testo d’errore, oppure niente se è andata bene.
function formDlg(html,yes,ok,done){
 const o=document.createElement('dialog');o.className='mdl shd';o.innerHTML=html+`<p role='alert' class='shr'></p><div class='row'><button class='b p' data-k='y'>${yes}</button><button class='b' data-k='n'>Annulla</button></div>`;
 const q=s=>o.querySelector(s),end=()=>{o.close();o.remove()},y=q("[data-k='y']");o.addEventListener('cancel',end);q("[data-k='n']").onclick=end;
 y.onclick=async()=>{y.disabled=true;q('.shr').textContent='';let err;try{err=await ok(q)}catch(x){err='Non riesco a inviarlo. Controlla la connessione e riprova, oppure scrivi a simon.saccomani@gmail.com.'}if(err){q('.shr').textContent=err;y.disabled=false;return}end();note(done)};
 document.body.append(o);o.showModal();
}
const sendRpc=async(n,a)=>{if(!sb)throw 0;const r=await sb.rpc(n,a);if(!r.error)return;if(r.error.code==='P0001')return r.error.message;throw 0};
const myMail=()=>esc(typeof USER!=='undefined'&&USER?USER.email:'');
function feedback(){
 const from=S.view;
 formDlg(`<h2>Scrivi a chi crea il sito</h2><label for='fbk'>Che cosa vuoi dire?</label><select id='fbk'><option value='idea'>💡 Ho un’idea</option><option value='problema'>🐞 Qualcosa non funziona</option><option value='domanda'>❓ Ho una domanda</option><option value='complimento'>💚 Un complimento</option><option value='altro'>✉️ Altro</option></select><label for='fbt'>Messaggio</label><textarea id='fbt' rows='6' maxlength='3000' placeholder='Scrivi liberamente. Non mettere nomi o dati degli alunni.'></textarea><label for='fbe'>La tua email, se vuoi una risposta (facoltativa)</label><input id='fbe' type='email' autocomplete='email' maxlength='120' value='${myMail()}'><p class='mu'>Insieme al messaggio arrivano la pagina in cui sei, la versione del sito, il tipo di browser e la grandezza dello schermo. <a href='privacy.html#messaggi' target='_blank'>Come usiamo questi dati</a></p>`,'Invia',
  q=>{const t=q('#fbt').value.trim(),e=q('#fbe').value.trim();if(t.length<3)return 'Scrivi il messaggio.';if(e&&!mails(e).ok[0])return 'L’email non è scritta bene.';
   return sendRpc('send_feedback',{p_kind:q('#fbk').value,p_text:t,p_email:e||null,p_info:document.querySelector('.foot').textContent.slice(0,17)+' · pagina '+from+' · '+innerWidth+'x'+innerHeight+' · '+navigator.userAgent.slice(0,180)})},
  'Grazie! Il tuo messaggio è stato inviato.');
}
// Recesso in due passi (dati, poi conferma). La ricevuta arriva per email; se l’email non è tra gli abbonati risponde il responsabile.
function recesso(){
 formDlg(`<h2>Recedere dal contratto</h2><label for='rcn'>Nome e cognome</label><input id='rcn' autocomplete='name' maxlength='80'><label for='rce'>Email usata per l’abbonamento</label><input id='rce' type='email' autocomplete='email' maxlength='120' value='${myMail()}'><p class='mu'>Ricevi una conferma a questa email. Il rimborso arriva entro 14 giorni, con lo stesso metodo di pagamento.</p>`,'Conferma il recesso',
  q=>{const n=q('#rcn').value.trim(),e=mails(q('#rce').value).ok[0];if(!n||!e)return 'Scrivi il nome e l’email usata per l’abbonamento.';return sendRpc('send_withdrawal',{p_name:n,p_email:e})},
  'Abbiamo ricevuto il tuo recesso. Ti arriva una conferma per email; se non la vedi entro un giorno, controlla lo spam o scrivi a simon.saccomani@gmail.com.');
}
/* ---------- azioni ---------- */
function extraAct(a,d){
 const T=lookT(),g=S.goal,put=o=>{S.asg=[Object.assign({id:'g'+Date.now(),due:$('#jdu').value,note:$('#jno').value.trim()},o)].concat(S.asg);S.toast=S.stu.on?'📝 Compito assegnato':'Compito assegnato. Ricordati di aprire l’accesso alunni.'};
 if(a==='jgs'){const n=$('#gname').value.trim(),t=Math.round(+$('#gtar').value);if(!n||!(t>0&&t<10000)){note('Scrivi il nome del traguardo e un numero da 1 a 9999');return false}const k=$('#gkind').value;S.goal={on:true,name:n,ic:$('#gic').value,kind:k,target:t,gn:g.on&&g.kind===k?g.gn||0:0,rew:$('#grew').value.trim(),deco:$('#gdec').value};S.ged=false}
 else if(a.startsWith('jk'))return kidAct(a,d);
 else if(a.startsWith('jia'))return iaAct(a,d);
 else if(a.startsWith('jsh'))return shAct(a,d);
 else if(a==='jged')S.ged=!S.ged;
 else if(a==='jgn')S.goal={...g,gn:Math.max(0,(g.gn||0)+ +d.n)};
 else if(a==='jgoff'){ask('Togliere il traguardo? Il conteggio riparte da zero.',()=>{S.goal={...g,on:false,gn:0};render()});return false}
 else if(a==='jgok'){if(g.deco&&!S.dx.includes(g.deco))S.dx.push(g.deco);lg('Traguardo raggiunto: '+g.name);S.goal={...g,on:false,gn:0};S.toast='🎉 '+esc(g.name)+(g.rew?': '+esc(g.rew):'')+'!';if(D3())S.kids.forEach((k,i)=>setTimeout(()=>Z3.play(k.id),i*60))}
 else if(a==='jlim')S.lim={...S.lim,[d.k]:!S.lim[d.k]};
 else if(a==='jph')S.shop={...S.shop,hide:hid(d.x)?S.shop.hide.filter(x=>x!==d.x):S.shop.hide.concat(d.x)};
 else if(a==='jpv'){const ids=catL().map(x=>x[0]);S.shop={...S.shop,hide:S.shop.hide.filter(x=>!ids.includes(x)).concat(d.v==='1'?[]:ids)}}
 else if(a==='jpr'){ask('Rimettere in questa classe i prezzi e le rarità di partenza, tutti gli oggetti in vendita e tutti i modelli di animali?',()=>{S.shop={price:{},hide:[]};render()});return false}
 else if(a==='jpc'){const ids=d.w==='all'?null:[...document.querySelectorAll('[data-pc]:checked')].map(x=>x.dataset.pc);if(ids&&!ids.length){note('Scegli almeno una classe');return false}const L=DB.list.filter(c=>c.id!==DB.cur&&!(c.cid&&c.role==='viewer')&&(!ids||ids.includes(c.id)));ask('Sostituire modelli, prezzi, rarità e vendita in: '+L.map(c=>c.name).join(', ')+'?',()=>{L.forEach(c=>c.state.shop=JSON.parse(JSON.stringify(S.shop)));S.toast='✅ Applicato a '+(L.length===1?'1 classe':L.length+' classi');render()});return false}
 else if(a==='jped')catS().ed=!catS().ed;
 else if(a==='jme')S.me=S.me===d.id?null:d.id;
 else if(a==='jwk'){const t=S.teachers.find(x=>x.id===d.id);t.walk=!t.walk}
 else if(a==='jlc')S.mec=d.c;
 else if(a==='jlk')T.look={...T.look,[d.k]:d.v};
 else if(a==='jlw'){const w=Z3.look(T).w;T.look={...T.look,w:{...w,[d.c]:w[d.c]===d.x?null:d.x}}}
 else if(a==='jlr')delete T.look;
 else if(a==='jct'){S.ct=d.k;S.ia=null}
 else if(a==='jqa'){const z=S.quiz.find(x=>x.id===d.id);if(!z)return false;if(!z.qs.some(q=>q.t!=='voce')){note('Questo quiz ha solo domande a voce: per un compito aggiungi almeno una domanda di un altro tipo.');return false}S.view='compiti';S.ct='quiz';S.ia=null;S.qe=null;S.drafts['compiti:zq']=z.id;S.toast='📝 “'+esc(z.title)+'” è scelto: '+(onl()?'decidi premio e data, poi premi Assegna':'per assegnarlo metti prima la classe online (pagina Alunni)');stuOpen();setTimeout(()=>{const e=$('#newasg');if(e)e.scrollIntoView({block:'start'})})}
 else if(a==='jqn'){quizAct('qnew',{});S.qe.home=true;S.qe.prize.stars=0}
 else if(a==='jvc'){const id=ytId($('#jvu').value);if(!id)note('Questo non sembra un link di YouTube');else ytCheck(id);return false}
 else if(a==='jva'){const v=S.vd;if(!v)return false;put({kind:'video',vid:v.vid,dur:v.dur,title:$('#jvt').value.trim()||v.title,stars:+$('#jvs').value});S.vd=null}
 else if(a==='jaa'){const n=$('#jat').value.trim();if(!n){note('Scrivi cosa devono fare');return false}put({kind:'attivita',title:n,stars:+$('#jas').value})}
 else if(a==='jpay'){const k=S.kids.find(x=>x.id===d.id),q=S.asg.find(x=>x.id===d.x);if(k&&q&&!(q.paid||[]).includes(k.id)){addSt(k,+q.stars);q.paid=(q.paid||[]).concat(k.id);lg(k.nick+': +'+q.stars+' ⭐ per “'+q.title+'”')}}
 else if(a==='jtour'){tourOn();return false}
 else if(a==='jrec'){recesso();return false}
 else if(a==='jfb'){feedback();return false}
 else if(a==='jinx'){$('#inv').hidden=true;return false}
}
document.addEventListener('change',e=>{const t=e.target,q=t.dataset;
 if(q.pr){const a=AL.find(x=>x[0]===q.pr),n=Math.round(+t.value),p={...S.shop.price};if(!(t.value!==''&&n>=0&&n<1000)){t.value=priceOf(a);return}if(n===a[3])delete p[q.pr];else p[q.pr]=n;S.shop={...S.shop,price:p};save()}
 else if(q.lk){const T=lookT();if(T){T.look={...T.look,[q.lk]:t.type==='checkbox'?+t.checked:q.lk==='hs'?+t.value:t.value};render()}}
 else if(t.id==='rper'){S.rp=+t.value;render()}
});
SUONI.setFx({get:()=>DB.snd,set:v=>{DB.snd=v;render()}});
