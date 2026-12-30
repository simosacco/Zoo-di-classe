/* Quiz e compiti scritti da un’intelligenza artificiale qualsiasi: il sito prepara la richiesta da copiare, il docente
   incolla la risposta, il sito la controlla domanda per domanda. Nessun dato parte da qui: si passa solo dagli appunti.
   Il formato è testo semplice con parole chiave, non JSON: regge se la IA aggiunge grassetti, elenchi o commenti,
   e se la risposta si interrompe a metà le domande già complete si salvano. Le azioni iniziano per “jia”. */
const IACL=['Infanzia (5 anni)','1ª primaria','2ª primaria','3ª primaria','4ª primaria','5ª primaria','1ª media','2ª media','3ª media','Superiori, primi due anni','Superiori, ultimi tre anni'];
const IAT={
 mc:['Scelta multipla','scelta',`DOMANDA: Qual è il fiume più lungo d’Italia?\nTIPO: scelta\nGIUSTA: Po\nSBAGLIATA: Tevere\nSBAGLIATA: Arno\nSBAGLIATA: Adige\nSUGGERIMENTO: Attraversa la Pianura Padana\nSPIEGAZIONE: Il Po è lungo circa 650 km.`,'una GIUSTA e da 1 a 3 SBAGLIATA'],
 mr:['Più risposte giuste','più risposte',`DOMANDA: Quali di questi sono mammiferi?\nTIPO: più risposte\nGIUSTA: Balena\nGIUSTA: Pipistrello\nSBAGLIATA: Pinguino\nSBAGLIATA: Trota`,'almeno una GIUSTA e almeno una SBAGLIATA, al massimo 6 in tutto'],
 imc:['Scelta con emoji','emoji',`DOMANDA: Quale animale depone le uova?\nTIPO: emoji\nGIUSTA: 🐔\nSBAGLIATA: 🐶\nSBAGLIATA: 🐮`,'come “scelta”, ma ogni risposta è una sola emoji'],
 tf:['Vero o falso','vero o falso',`DOMANDA: Il Sole è una stella.\nTIPO: vero o falso\nRISPOSTA: vero`,'la DOMANDA è una frase da giudicare, la RISPOSTA è vero oppure falso'],
 num:['Numero','numero',`DOMANDA: Quanto fa 7 × 8?\nTIPO: numero\nRISPOSTA: 56`,'solo cifre, senza punto delle migliaia, con la virgola per i decimali; l’unità di misura va scritta nella domanda'],
 txt:['Risposta scritta','testo',`DOMANDA: La capitale della Francia è ___.\nTIPO: testo\nRISPOSTA: Parigi | Paris`,'risposta di una o due parole; dopo la barra | metti le altre forme da accettare'],
 ord:['Riordina','ordina',`DOMANDA: Metti in ordine le fasi della giornata.\nTIPO: ordina\nELEMENTO: Alba\nELEMENTO: Mezzogiorno\nELEMENTO: Tramonto`,'da 3 a 6 ELEMENTO, scritti già nell’ordine giusto'],
 mat:['Abbina le coppie','abbina',`DOMANDA: Abbina ogni animale al suo verso.\nTIPO: abbina\nCOPPIA: cane = abbaia\nCOPPIA: gatto = miagola\nCOPPIA: mucca = muggisce`,'da 3 a 5 COPPIA, tutte diverse tra loro'],
 voce:['A voce','voce',`DOMANDA: Racconta con parole tue che cos’è un vulcano.\nTIPO: voce`,'l’alunno risponde a voce e l’insegnante giudica; niente RISPOSTA'],
};
function iaPrompt(o){
 const cls=o.k==='cls',txt=o.tp.length>160,chi=`${txt?'TESTO DI PARTENZA (usa solo quello che c’è scritto qui)':'ARGOMENTO'}: ${o.tp}\nCLASSE: ${o.cl}, scuola italiana`+(o.ex?`\nALTRE RICHIESTE: ${o.ex}`:'');
 const F='FORMATO: un programma leggerà la tua risposta, quindi seguilo alla lettera.\n- Scrivi tutto dentro un unico blocco di codice, senza aggiungere niente prima o dopo.\n- Ogni riga comincia con una parola chiave in maiuscolo seguita dai due punti, come nell’esempio. Le parole chiave restano in italiano anche se il contenuto è in un’altra lingua.\n- Niente grassetti, elenchi puntati, tabelle, immagini o formule LaTeX. Per la matematica usa i simboli normali: ×, ÷, ², ½.\n';
 if(o.k==='attivita')return `Sei un insegnante esperto. Proponi ${o.n} attività da fare a casa, senza schermo: leggere, osservare, disegnare, costruire, provare.\n\n${chi}\n\nREGOLE\n- Materiali che si trovano in ogni casa, niente di pericoloso, niente acquisti.\n- Un alunno di quell’età deve poterle fare da solo o con un piccolo aiuto.\n- Istruzioni brevi, rivolte all’alunno.\n\n${F}- Una riga vuota tra un’attività e l’altra.\n- ATTIVITA: al massimo 80 caratteri. NOTA: al massimo 200 caratteri.\n\nESEMPIO (copia la forma, non il contenuto)\n\`\`\`\nATTIVITA: Disegna la mappa della tua cucina\nNOTA: Guardala dall’alto, come se fossi un uccello. Usa un colore diverso per ogni mobile.\n\nATTIVITA: …\nNOTA: …\n\`\`\``;
 if(o.k==='video')return `Sei un insegnante esperto. Aiutami a trovare un video di YouTube da assegnare come compito. Proponi ${o.n} ricerche da scrivere su YouTube.\n\n${chi}\n\nREGOLE\n- Video brevi (meno di 10 minuti), in italiano se non chiedo altro, adatti a quell’età.\n- Non inventare link: aggiungi la riga LINK solo se hai aperto davvero quella pagina e sai che il video esiste.\n\n${F}- Una riga vuota tra una proposta e l’altra.\n\nESEMPIO (copia la forma, non il contenuto)\n\`\`\`\nCERCA: ciclo dell’acqua spiegato ai bambini scuola primaria\nNOTA: Deve spiegare evaporazione, nuvole e pioggia.\n\nCERCA: …\nNOTA: …\n\`\`\``;
 return `Sei un insegnante esperto. Prepara ${cls?'un quiz da giocare tutti insieme in classe, alla lavagna':'un questionario che ogni alunno svolge da solo'}.\n\n${chi}\nNUMERO DI DOMANDE: ${o.n}\nDIFFICOLTÀ: ${o.df}\nTIPI DI DOMANDA: ${o.t.map(k=>IAT[k][1]).join(', ')}${o.t.length>1?' (alternali)':''}\n\nREGOLE\n- Ogni domanda ha una risposta certa e verificabile. Se non sei sicuro di un dato, cambia domanda.\n- Frasi brevi e parole adatte all’età. Una sola cosa per domanda.\n- Le risposte sbagliate sono credibili ma sbagliate senza dubbi. Mai “tutte le precedenti” o “nessuna”.\n- La domanda non deve contenere la risposta e le domande non devono aiutarsi tra loro.\n- Prima di scrivere, ricontrolla ogni risposta giusta, soprattutto i calcoli.\n\n${F}- La prima riga è TITOLO. Lascia una riga vuota tra una domanda e l’altra.\n- SUGGERIMENTO e SPIEGAZIONE sono facoltativi: usali quando servono.\n- Cosa serve per ogni tipo:\n${o.t.map(k=>`  · ${IAT[k][1]}: ${IAT[k][3]}`).join('\n')}\n\nESEMPIO (copia la forma, non il contenuto)\n\`\`\`\nTITOLO: Titolo breve\n\n${o.t.map(k=>IAT[k][2]).join('\n\n')}\n\`\`\``;
}
const IAK={titolo:'T',title:'T',domanda:'Q',question:'Q',tipo:'K',giusta:'G',giuste:'G',corretta:'G',corrette:'G','risposta giusta':'G','risposta corretta':'G','risposte giuste':'G',sbagliata:'S',sbagliate:'S',errata:'S',errate:'S','risposta sbagliata':'S','risposta errata':'S','risposte sbagliate':'S',risposta:'R',risposte:'R',tolleranza:'L',elemento:'E',elementi:'E',coppia:'P',coppie:'P',suggerimento:'H',spiegazione:'X',attivita:'A',nota:'N',cerca:'C',link:'U'};
const EMO=/\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u,emo=s=>graph(s).filter(g=>EMO.test(g)).slice(0,2).join('');
// “1.234” può essere mille o uno virgola due: meglio chiedere che indovinare.
function iaNum(s){s=s.replace(/[\s\u00a0]/g,'').replace(/[−–]/g,'-');const m=/^[^\d+-]*([+-]?\d+(?:[.,]\d+)*)([a-zà-ú%°€²³]*)\.?$/i.exec(s);if(!m||/^[+-]?\d{1,3}\.\d{3}$/.test(m[1]))return NaN;return +(/\..*,/.test(m[1])?m[1].replace(/\./g,''):m[1]).replace(',','.')}
function iaType(f){
 const s=norm(f.K||''),r=norm(f.R||f.G[0]||''),i=[['voce',/voce|orale/],['tf',/vero/],['mr',/\bpiu\b/],['imc',/emoji|immagin/],['num',/numer/],['ord',/ordin/],['mat',/abbin|coppi|colleg/],['txt',/test|scritt|complet|apert/],['mc',/scelta|multipl/]].find(x=>x[1].test(s)),t=i?i[0]:f.P.length?'mat':f.E.length?'ord':f.G.length>1?'mr':f.G.length?'mc':/^(vero|falso)$/.test(r)?'tf':f.R?(isNaN(iaNum(f.R))?'txt':'num'):'';
 return t==='mc'&&f.G.length>1?'mr':t==='imc'&&!f.G.concat(f.S).every(emo)?'mc':t;
}
// Da campi letti a domanda pronta; se manca qualcosa restituisce la frase da mostrare.
function iaQ(f,home){
 const t=iaType(f),q={t,q:f.Q},dup=a=>new Set(a.map(x=>x.toLowerCase())).size<a.length,one=f.G.length?f.G:f.R?f.R.split('|').map(x=>x.trim()).filter(Boolean):[];
 if(!f.Q)return 'manca il testo della domanda';if(f.Q.length>300)return 'la domanda è troppo lunga (al massimo 300 caratteri)';
 if(!t)return 'manca la risposta giusta';if(t==='voce'&&home)return 'le domande “a voce” nei compiti non si possono usare';
 if(['mc','imc','mr'].includes(t)){
  const e=t==='imc'?emo:x=>x,G=one.map(e),W=f.S.map(e),A=G.concat(W);
  if(!G.length)return 'manca la riga GIUSTA';if(!W.length)return 'manca almeno una riga SBAGLIATA';if(A.length>6)return 'ha più di 6 risposte';if(dup(A))return 'ha due risposte uguali';if(A.some(x=>x.length>120))return 'ha una risposta troppo lunga (al massimo 120 caratteri)';
  const P=shuf(A.length);q.o=P.map(i=>t==='imc'?{e:A[i]}:A[i]);const R=P.map((x,i)=>x<G.length?i:-1).filter(i=>i>=0);q.a=t==='mr'?R:R[0];
 }else if(t==='tf'){const r=norm(one[0]||'');if(!/^(v|vero|vera|true|f|falso|falsa|false)$/.test(r))return 'la RISPOSTA deve essere vero oppure falso';q.a=/^[vt]/.test(r)?1:0}
 else if(t==='num'){q.a=iaNum(one[0]||'');if(!Number.isFinite(q.a))return 'la RISPOSTA deve essere un solo numero, senza punto delle migliaia (3142 oppure 3,142)';const l=iaNum(f.L||'0');q.tol=l>0?l:0}
 else if(t==='txt'){q.acc=one.slice(0,12);if(!q.acc.length)return 'manca la RISPOSTA';if(q.acc.some(x=>!norm(x)))return 'la RISPOSTA scritta deve contenere lettere o cifre del nostro alfabeto';if(q.acc[0].length>60)return 'la RISPOSTA scritta è troppo lunga: nessuno la scriverebbe uguale'}
 else if(t==='ord'){q.items=f.E;if(f.E.length<2||f.E.length>8)return 'servono da 2 a 8 righe ELEMENTO';if(dup(f.E))return 'ha due elementi uguali'}
 else if(t==='mat'){q.pairs=f.P.map(p=>p.split(/\s*(?:=|→|->|↔)\s*/)).map(p=>[p[0],p.slice(1).join(' = ')]);if(q.pairs.some(p=>!p[0]||!p[1]))return 'ogni COPPIA va scritta così: cane = abbaia';if(q.pairs.length<2||q.pairs.length>6)return 'servono da 2 a 6 righe COPPIA';if(dup(q.pairs.map(p=>p[0]))||dup(q.pairs.map(p=>p[1])))return 'ha due coppie con una parte uguale: gli abbinamenti giusti sarebbero più di uno'}
 if(f.H)q.hint=f.H.slice(0,300);if(f.X)q.exp=f.X.slice(0,500);return q;
}
function iaParse(txt,home){
 const out={quiz:[],acts:[],vids:[],err:[]};let f=null,it=null,last=null,open=false,n=0;const Z=()=>out.quiz[out.quiz.length-1]||(out.quiz.push({title:'',qs:[]}),out.quiz[0]);
 const end=()=>{if(!f)return;n++;const r=iaQ(f,home),z=Z(),t=typeof r==='string'?r:z.qs.some(q=>norm(q.q)===norm(r.q)&&norm(q.q)&&JSON.stringify(q)===JSON.stringify(r))?'è doppia':z.qs.length>=60?'è oltre il limite di 60 domande':'';if(t)out.err.push({n,q:f.Q.slice(0,70),m:t});else z.qs.push(r);f=null};
 const L='GSEP',put=(k,v)=>{const o=f||it;if(!o)return;if(L.includes(k)&&f)v.split(/\s\|\s/).forEach(x=>f[k].push(x.trim()));else o[k]=o[k]&&k!=='K'?o[k]+' '+v:v;last=k};
 for(let l of String(txt).slice(0,2e5).split(/\r?\n/)){
  const cod=l.includes('```');l=l.replace(/\*\*|`/g,'').replace(/\\([_*#|\-=.])/g,'$1').trim();if(!l||cod||/^[-–—_*=]{3,}$/.test(l)){open=false;continue}
  const i=l.search(/[:：]/),k=i>0&&i<34?IAK[norm(l.slice(0,i)).replace(/\d+/g,'').trim()]:0,v=k?l.slice(i+1).trim():'';
  if(k==='T'){end();it=null;const z=out.quiz[out.quiz.length-1];if(z&&!z.qs.length)z.title=v;else out.quiz.push({title:v,qs:[]});last=null}
  else if(k==='Q'){end();it=null;f={Q:v,G:[],S:[],E:[],P:[]};last='Q'}
  else if(k==='A'){end();out.acts.push(it={A:v});last='A'}
  else if(k==='C'){end();out.vids.push(it={C:v});last='C'}
  else if(k==='U'&&!f){if(!it||it.U||it.A)out.vids.push(it={C:''});it.U=ytId(v)||'';last=null}
  else if(k)put(k,v);
  else if(open&&last&&(f||it)){const b=/^(?:[-•*+–]|\d+[.)])\s+/;if(f&&L.includes(last)){const a=f[last],x=l.replace(b,'');if(!a[a.length-1]&&a.length)a[a.length-1]=x;else if(b.test(l))a.push(x);else a[a.length-1]+=' '+x}else put(last,l)}
  else continue;
  open=true;
 }
 end();out.quiz=out.quiz.filter(z=>z.qs.length).map(z=>({...z,title:(z.title||'Quiz senza titolo').slice(0,80)}));
 out.acts=out.acts.filter(a=>a.A).map(a=>({t:a.A.slice(0,80),n:(a.N||'').slice(0,200)}));out.vids=out.vids.filter(a=>a.C||a.U).map(a=>({c:a.C.slice(0,120),n:(a.N||'').slice(0,200),u:a.U||''}));return out;
}
const iaSolo=q=>{const w=q.t==='mc'?q.o.filter((_,i)=>i!==q.a):q.t==='imc'?q.o.filter((_,i)=>i!==q.a).map(x=>x.e):q.t==='mr'?q.o.filter((_,i)=>!q.a.includes(i)):[];return `<div>✔ <b>${esc(q.t==='voce'?'giudichi tu':solText(q))}</b></div>${w.length?`<small class='mu'>✘ ${w.map(esc).join(' · ')}</small>`:''}${q.hint?`<div><small class='mu'>💡 ${esc(q.hint)}</small></div>`:''}${q.exp?`<div><small class='mu'>${esc(q.exp)}</small></div>`:''}`};
function iaCard(k){
 const o=S.ia&&S.ia.k===k,W={cls:'un quiz',quiz:'un questionario',video:'un video',attivita:'un’attività'}[k],qz=k==='cls'||k==='quiz',R=o&&S.ia.res;
 if(!o)return `<section class='card top priv ted' id='iac'><div><b>✨ Crea ${W} con la tua IA</b><div class='mu'>Copi una richiesta già pronta, la incolli in ChatGPT, Gemini, Claude, Copilot o un’altra IA, e riporti qui la risposta.</div></div><button class='b' data-a='jia' data-k='${k}'>Comincia</button></section>`;
 let h=`<section class='card priv ted' id='iac'><div class='top'><b>✨ Crea ${W} con la tua IA</b><button class='b' data-a='jia' data-k=''>Chiudi</button></div>
<h3 class='stp3'><span>1</span> Di’ cosa ti serve</h3><textarea id='iatp' rows='3' maxlength='12000' aria-label='Argomento o testo di partenza' placeholder='L’argomento (es. gli antichi Egizi), oppure incolla qui il testo da cui ricavare ${qz?'le domande':'l’idea'}'></textarea>
<div class='row' style='margin-top:8px'><label>Classe ${sel('iacl',IACL.map(x=>[x,x]),IACL[3])}</label><label>${qz?'Domande':'Proposte'} ${sel('ian',(qz?[5,8,10,15,20]:[3,5,8]).map(x=>[x,x]),qz?10:5)}</label>${qz?`<label>Difficoltà ${sel('iadf',['facile','media','difficile','dalla più facile alla più difficile'].map(x=>[x,x]),'media')}</label>`:''}</div>
${qz?`<div class='row' style='margin-top:8px;justify-content:flex-start'>${Object.keys(IAT).filter(x=>x!=='voce'||k==='cls').map(x=>`<label class='in'><input type='checkbox' id='iak_${x}' ${x==='voce'?'':'checked'}>${IAT[x][0]}</label>`).join('')}</div>`:''}
<div class='row' style='margin-top:8px'><input id='iaex' maxlength='400' placeholder='Altre richieste, se vuoi (es. in inglese, frasi molto brevi)'></div><p class='mu'>Non scrivere nomi o altri dati dei bambini: ciò che incolli in una IA esce dal sito.</p>
<h3 class='stp3'><span>2</span> Copia la richiesta e incollala nella tua IA</h3><div class='row'><button class='b p' data-a='jiac'>📋 Copia il prompt</button></div>${S.ia.pr?`<details><summary class='mu'>Leggi il prompt copiato</summary><textarea id='iapr' rows='10' readonly aria-label='Prompt copiato'>${esc(S.ia.pr)}</textarea></details>`:''}
<h3 class='stp3'><span>3</span> Riporta qui tutta la risposta</h3><textarea id='iart' rows='6' aria-label='Risposta della IA' placeholder='Incolla qui quello che ha scritto la IA'></textarea><div class='row' style='margin-top:8px'><button class='b p' data-a='jiar'>Controlla la risposta</button></div>`;
 if(R){
  const nq=R.quiz.reduce((s,z)=>s+z.qs.length,0);
  h+=`<div id='iares' tabindex='-1'>${!nq&&!R.acts.length&&!R.vids.length&&!R.err.length?`<p class='ro'>Non trovo niente da usare. Controlla di aver copiato tutta la risposta. Se la IA ha cambiato formato, scrivile: “Riscrivi tutto rispettando il formato che ti ho dato”.</p>`:''}`;
  if(R.err.length)h+=`<div class='ro' style='text-align:left'><b>${R.err.length===1?'Una domanda non va bene':R.err.length+' domande non vanno bene'}:</b><ul>${R.err.map(e=>`<li>Domanda ${e.n}${e.q?` (“${esc(e.q)}”)`:''}: ${esc(e.m)}.</li>`).join('')}</ul><button class='b' data-a='jiaf'>📋 Copia la richiesta di correzione per la IA</button></div>`;
  if(nq)h+=`<p><b>Leggi tutto prima di salvare: le IA sbagliano.</b> Togli con ✕ le domande che non vuoi, oppure correggi il testo qui sopra e controlla di nuovo.</p>`+R.quiz.map((z,j)=>`<div class='card' style='margin:10px 0'><b>${esc(z.title)}</b> <span class='mu'>${z.qs.length} ${z.qs.length===1?'domanda':'domande'}</span>${z.qs.map((q,i)=>`<div class='qrow'><span>${QI[q.t]} ${i+1}. ${esc(q.q)}${iaSolo(q)}</span><button class='b' data-a='jiax' data-n='${j}' data-i='${i}' aria-label='Togli la domanda ${i+1}'>✕</button></div>`).join('')}</div>`).join('')+`<div class='row'><button class='b p' data-a='jias'>💾 Salva ${R.quiz.length>1?`i ${R.quiz.length} ${k==='cls'?'quiz':'questionari'}`:k==='cls'?'il quiz':'il questionario'}</button></div>${k==='cls'?`<p class='mu'>Il premio parte da 2 ⭐ se la classe ne indovina almeno metà: lo cambi con “Modifica”.</p>`:''}`;
  h+=R.acts.map((a,i)=>`<div class='qrow'><span><b>📖 ${esc(a.t)}</b><br><small class='mu'>${esc(a.n)}</small></span><button class='b' data-a='jiaa' data-i='${i}'>Usa questa</button></div>`).join('')+R.vids.map(v=>`<div class='qrow'><span><b>🎬 ${esc(v.c||'Video proposto')}</b><br><small class='mu'>${esc(v.n)}</small></span><span class='row'>${v.c?`<a class='b' target='_blank' rel='noopener noreferrer' href='https://www.youtube.com/results?search_query=${encodeURIComponent(v.c)}'>Cerca su YouTube ↗</a>`:''}${v.u?`<button class='b' data-a='jiav' data-v='${v.u}'>Controlla il video</button>`:''}</span></div>`).join('')+(R.vids.length?`<p class='mu'>Trovato il video giusto, copia il suo link qui sopra e premi “Controlla il video”.</p>`:'')+'</div>';
 }
 return h+'</section>';
}
// Copia negli appunti; se il browser non lo permette mostra il testo da copiare a mano.
async function copyTx(t,m){let y=false;try{await navigator.clipboard.writeText(t);y=true}catch(e){const a=document.createElement('textarea');a.value=t;(document.querySelector('dialog[open]')||document.body).append(a);a.select();try{y=document.execCommand('copy')}catch(x){}a.remove()}
 if(y){S.toast=m;render()}else{const o=document.createElement('dialog');o.className='mdl shd';o.innerHTML=`<p>Il browser non permette di copiare da solo. Seleziona tutto il testo e copialo.</p><textarea rows='8' readonly aria-label='Testo da copiare'></textarea><div class='row'><button class='b p'>Chiudi</button></div>`;const x=o.querySelector('textarea'),e=()=>{o.remove();render()};x.value=t;x.onfocus=()=>x.select();o.querySelector('button').onclick=e;o.addEventListener('cancel',e);document.body.append(o);o.showModal();x.focus()}}
function iaAct(a,d){
 const I=S.ia;
 if(a==='jia'){S.ia=d.k?{k:d.k}:null;return}
 if(!I)return false;
 if(a==='jiac'){
  const tp=$('#iatp').value.trim();if(!tp){note('Scrivi prima l’argomento');return false}const qz=I.k==='cls'||I.k==='quiz',t=qz?Object.keys(IAT).filter(x=>$('#iak_'+x)&&$('#iak_'+x).checked):[];if(qz&&!t.length){note('Scegli almeno un tipo di domanda');return false}
  I.pr=iaPrompt({k:I.k,tp,cl:$('#iacl').value,n:$('#ian').value,df:qz?$('#iadf').value:'',ex:$('#iaex').value.trim(),t});copyTx(I.pr,'📋 Prompt copiato: ora incollalo nella tua IA');return false}
 if(a==='jiar'){const v=$('#iart').value;if(!v.trim()){note('Incolla prima la risposta della IA');return false}I.res=iaParse(v,I.k!=='cls');setTimeout(()=>{const r=$('#iares');if(r){r.focus({preventScroll:true});r.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}},50);return}
 if(a==='jiaf'){copyTx('Alcune domande non vanno bene:\n'+I.res.err.map(e=>`- Domanda ${e.n}${e.q?` (“${e.q}”)`:''}: ${e.m}.`).join('\n')+'\nCorreggile e riscrivi tutto il quiz completo, con lo stesso formato di prima, dentro un unico blocco di codice.','📋 Copiata: incollala nella stessa chat della IA');return false}
 if(a==='jiax'){const z=I.res.quiz[+d.n];z.qs.splice(+d.i,1);if(!z.qs.length)I.res.quiz.splice(+d.n,1);return}
 if(a==='jias'){const home=I.k!=='cls',Q=I.res.quiz,t=Date.now();Q.forEach((z,i)=>S.quiz.push({id:'z'+t+i,title:z.title,mode:'cls',qs:z.qs,...(home?{home:true}:{}),prize:{stars:home?0:2,lvl:0,acc:'',deco:'',to:'right',min:50,kit:''}}));S.toast=`✅ Salvato: ${esc(Q.map(z=>z.title).join(', '))}`;S.ia=null;['iatp','iart','iaex'].forEach(x=>delete S.drafts[S.view+':'+x]);return}
 if(a==='jiaa'){const x=I.res.acts[+d.i];S.ct='attivita';S.drafts['compiti:jat']=x.t;S.drafts['compiti:jno']=x.n;S.toast='Pronta qui sopra: scegli il premio e premi “Assegna l’attività”';setTimeout(()=>{const e=$('#newasg');if(e)e.scrollIntoView({block:'start'})},50);return}
 if(a==='jiav'){S.ct='video';ytCheck(d.v);return}
}
