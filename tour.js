/* Guida passo passo: una classe di prova temporanea, un passo alla volta, con testo grande e lettura ad alta voce.
   Mentre è aperta il resto della pagina non risponde ai tocchi, così nessuno può perdersi o cambiare i propri dati. */
let TO=null,TOT=null;
const K0=(id,nick,sp,lv,stars,owned,worn)=>({id,nick,sp,lv,stars,owned,worn,off:{}});
function tourState(){
 const s=mk(),t=Date.now(),z=demoQuiz(),h={...demoQuiz(),id:'zh',title:'Ripasso di scienze',home:true};z.id='zt';z.title='Le tabelline';
 s.kids=[K0('t1','Luna',0,26,12,['h2','n1'],{hat:'h2',neck:'n1'}),K0('t2','Leo',5,12,7,['e1'],{eyes:'e1'}),K0('t3','Mia',7,41,9,['b3'],{back:'b3'}),K0('t4','Teo',10,6,4,['n2'],{neck:'n2'}),K0('t5','Sole',13,18,15,['t2'],{toy:'t2'}),K0('t6','Gaia',19,8,3,[],{})];
 s.quiz=[z,h];s.kits=[{id:'x1',name:'Compiti perfetti',stars:3,lvl:1,accs:['n4'],deco:''},{id:'x2',name:'Bravo!',stars:2,lvl:0,accs:[],deco:''}];s.dx=['🌳','⛲','🌻'];
 s.teachers=[{id:'t0',name:'Maestra',ic:'👩‍🏫',show:true}];s.ann=[{id:'a1',title:'Venerdì gita!',text:'Ricordate lo zaino',ic:'🚌',st:'notizia'}];s.ev=[{id:'e1',name:'Notte stellata',th:'night',deco:['⛺'],stars:2,acc:'',lv:0,gm:'end',given:false}];
 s.goal={on:true,name:'Festa in giardino',ic:'🎉',kind:'stelle',target:100,gn:64,rew:'mezz’ora di giochi',deco:'🎪'};s.stu={on:true,shop:true,isola:true,quiz:true,trade:false};
 s.asg=[{id:'g1',kind:'quiz',quiz:'zh',stars:2,min:50,due:'',note:''},{id:'g2',kind:'video',vid:'',dur:245,title:'Il ciclo dell’acqua',stars:1},{id:'g3',kind:'attivita',title:'Leggi pagina 12',stars:1}];
 s.log=[{t,x:'Luna: +1 ⭐'},{t:t-6e5,x:'Kit “Bravo!” a tutta la classe'}];for(let i=0;i<20;i++)s.days[dayK(t-i*864e5)]=i%7>4?{}:Object.fromEntries(s.kids.slice(0,5).map((k,j)=>[k.id,{stars:(i*3+j)%4}]));
 const at=new Date().toISOString(),D=[1,1,0,1,1,0,1,1].map(Boolean);TOT={cid:'tour',codes:s.kids.map((k,i)=>({kid:k.id,code:'PROVA'+'ABCDEFGH'[i]+'2345',seen:i<4?at:null})),res:[{kid:'t1',asg:'g1',good:6,total:8,stars:2,detail:D,at},{kid:'t2',asg:'g1',good:5,total:8,stars:2,detail:[1,0,0,1,1,0,1,1].map(Boolean),at},{kid:'t1',asg:'g2',good:1,total:1,stars:1,detail:[],at},{kid:'t4',asg:'g3',good:1,total:1,stars:0,detail:[],at}]};
 return s;
}
// c capitolo, v pagina, s cosa evidenziare, t titolo, x spiegazione, p preparazione della pagina.
const TOUR=[
{c:'Per iniziare',v:'classe',t:'Benvenuto!',x:'Ti accompagno in tutto il sito, un passo alla volta. Premi il pulsante grande “Avanti” per proseguire e “Indietro” per rivedere. Vedi una classe inventata: puoi stare tranquillo, le tue classi non cambiano. Per uscire premi “Chiudi la guida”.'},
{v:'classe',s:'.tabs',t:'Le pagine',x:'Questa è la barra delle pagine. Ogni pulsante apre una pagina diversa. Quello colorato è la pagina in cui sei. Su uno schermo piccolo puoi far scorrere la barra con il dito.'},
{v:'classe',s:'.tools',t:'I tre pulsanti in alto',x:'Il primo riguarda il tuo account. La nota musicale apre musica e suoni. Il lucchetto prepara lo schermo da mostrare ai bambini. Li vedremo tutti.'},
{c:'La classe',v:'classe',s:'.duo>div:first-child',t:'Aggiungere un alunno',x:'Scrivi un nome di fantasia e premi “Aggiungi”. Si apre un uovo e nasce un animale: a sorpresa, oppure quello che scegli tu dal menu. Non scrivere mai il cognome o il nome vero di un bambino.'},
{v:'classe',s:"[data-a='jkl']",t:'Tutta la classe in una volta',x:'Se hai già l’elenco dei nickname, premi qui e incollalo: uno per riga. Il sito ti dice se qualche nome non va bene.'},
{v:'classe',s:'.kid',t:'Il riquadro di un alunno',x:'Ogni alunno ha un riquadro con il suo animale, il nome, il livello e le stelle. Lì trovi tutti i comandi per lui.'},
{v:'classe',s:'.kid .stp.x',t:'Dare le stelle',x:'Le stelle sono il premio per l’impegno. Con il più ne dai una, con +5 ne dai cinque, con il meno ne togli una. Gli alunni le usano per comprare accessori.'},
{v:'classe',s:'.kid .stp',t:'Dare i livelli',x:'Il livello lo decidi solo tu. Ogni 5 livelli intorno all’animale compare una luce, l’aura, sempre più bella. Il numero del livello lo vedi solo tu, i bambini vedono solo la luce.'},
{v:'classe',s:'.kid .act',t:'Kit e armadio',x:'“Kit” consegna un pacchetto di premi già pronto. “Armadio” apre il guardaroba dell’animale.'},
{v:'classe',s:'.kid .more',t:'I tre puntini',x:'Qui trovi la scheda dell’alunno e le azioni usate meno spesso: cambiare nickname, segnarlo assente per oggi, escluderlo dai premi o eliminarlo.'},
{v:'classe',s:"#app label:has(#why)",t:'Il motivo del premio',x:'Se vuoi, scegli per cosa stai premiando: impegno, gentilezza, compiti. Vale per tutti i premi che dai finché non lo cambi, e lo ritrovi nel Riepilogo.'},
{v:'classe',s:'#motc',t:'I tuoi motivi',x:'Con “I tuoi motivi” ne aggiungi di nuovi, scritti da te. Descrivi il gesto, per esempio “Ha aspettato il suo turno”, senza nomi di bambini.',p:()=>S.mo=true},
{v:'classe',s:'.duo>div:last-child',t:'Premiare tutta la classe',x:'Scegli un kit e premi “A tutta la classe”: tutti ricevono il premio insieme.'},
{v:'classe',s:"[data-a='undo']",t:'Hai sbagliato? Annulla',x:'Se premi il pulsante sbagliato non succede niente di grave: “Annulla” torna indietro, fino a 30 volte.'},
{v:'classe',s:"[data-a='hist']",t:'Cronologia',x:'La cronologia è l’elenco delle ultime cose fatte: stelle, premi, acquisti, compiti consegnati.',},
{v:'classe',s:"[data-a='share']",t:'Copia con codice',x:'Crea un codice con tutta la classe, da portare su un altro computer senza account. Se usi l’account Google non ti serve.'},
{v:'classe',s:'#bar',t:'Vista, ordine e ricerca',x:'Qui scegli se vedere le schede grandi o tutti gli animali piccoli insieme, in quale ordine metterli, e cerchi un alunno per nome.'},
{v:'classe',s:'.selbar',t:'Più alunni insieme',x:'Con “Seleziona più alunni” tocchi gli animali che vuoi e poi, dalla barra in basso, dai stelle, livelli o kit a tutti i selezionati in una volta sola.',p:()=>{S.selmode=true;S.msel=['t1','t3']}},
{v:'classe',s:"[data-a='auc']",t:'Mostrare o nascondere le aure',x:'Se le luci intorno agli animali distraggono, spegnile da qui.'},
{v:'classe',s:'#grps',t:'I gruppi',x:'Con “Seleziona più alunni” puoi creare dei gruppi, scegliendoli tu o a caso. Poi basta toccare il nome del gruppo per selezionare tutti e premiarli insieme.',p:()=>S.kids.forEach((k,i)=>k.g=i<3?'Rossi':'Blu')},
{c:'La scheda',v:'scheda',s:'#app .card',t:'La scheda dell’alunno',x:'Qui c’è tutto su un alunno. Puoi cambiargli nickname o animale, oppure segnarlo assente: chi è assente non riceve i premi dati alla classe.',p:()=>S.sel='t1'},
{v:'scheda',s:'#kst',t:'Come sta andando',x:'Il grafico mostra le stelle ricevute giorno per giorno. Sotto trovi per cosa le ha ricevute, i compiti e le ultime azioni.',p:()=>S.sel='t1'},
{v:'scheda',s:'#kno',t:'I tuoi appunti',x:'Scrivi ciò che vuoi ricordare. Gli alunni non li vedono mai. Non scrivere cognomi o notizie sulla salute e sulla famiglia.',p:()=>S.sel='t1'},
{c:'L’armadio',v:'armadio',s:'.big',t:'L’armadio',x:'Questo è il guardaroba di un alunno. Trascina l’animale con il dito o con il mouse per farlo girare.',p:()=>{S.sel='t1';S.tm=true}},
{v:'armadio',s:"[data-a='tm']",t:'Modalità maestro',x:'Con “sì” regali e ritiri qualunque oggetto. Con “no” l’alunno, vicino a te, compra con le sue stelle.',p:()=>{S.sel='t1';S.tm=true}},
{v:'armadio',s:"[data-a='rnd']",t:'Cambiare animale',x:'Solo tu puoi cambiare l’animale: scegline uno dall’elenco oppure lascia fare al caso.',p:()=>{S.sel='t1';S.tm=true}},
{v:'armadio',s:'.wd',t:'Gli oggetti',x:'Ogni riquadro è un oggetto. Premilo per regalarlo, metterlo o toglierlo. La piccola croce lo ritira.',p:()=>{S.sel='t1';S.tm=true}},
{c:'L’isola',v:'isola',s:'.island',t:'L’isola della classe',x:'Qui vivono tutti gli animali. L’isola diventa più grande quando gli alunni sono tanti. Tocca un animale: ti saluta, fa il suo verso e mostra il nome.'},
{v:'isola',s:'.ictl',t:'Ingrandire e girare',x:'Il più ingrandisce, il meno rimpicciolisce, le frecce curve girano l’isola e la casetta torna alla vista intera. Puoi anche usare due dita, come con le foto.'},
{v:'isola',s:"[data-a='fs']",t:'Schermo intero',x:'Riempie lo schermo con l’isola: è perfetto per la LIM. Per uscire premi “Esci” in alto a destra.'},
{v:'isola',s:'#limo',t:'Cosa si può fare alla LIM',x:'Decidi tu se alla LIM i bambini possono ingrandire e girare l’isola. Con lo zoom acceso basta toccare un punto dell’isola per avvicinarsi.'},
{v:'isola',s:'#goalc',t:'Il traguardo della classe',x:'È un obiettivo da raggiungere tutti insieme, per esempio cento stelle per una festa. Scegli tu nome, simbolo, quantità e sorpresa finale. Nessuno vede chi ha contribuito di più o di meno.'},
{v:'isola',s:'#goalc',t:'Creare il traguardo',x:'Scrivi il nome, scegli come si riempie e quanto serve. Può riempirsi da solo con le stelle o con i compiti, oppure lo fai avanzare tu. Alla fine compare il pulsante “Festeggia e chiudi”.',p:()=>S.ged=true},
{v:'isola',s:'#timc',t:'Il timer',x:'Scegli i minuti: compare un conto alla rovescia grande, che resta visibile anche a schermo intero e nelle altre pagine.'},
{v:'isola',s:'#decc',t:'Le decorazioni',x:'Tocca un disegno per mettere sull’isola un albero, una fontana, una giostra. Toccalo di nuovo per toglierlo.'},
{v:'isola',s:'#teac',t:'Il tuo personaggio',x:'Anche tu puoi stare sull’isola. Scrivi il nome, scegli un personaggio e premi “Aggiungi maestro”. Con “Visibile” lo mostri o lo nascondi; con “Cammina” passeggia tra gli animali, con “Sta ferma” resta al suo posto.'},
{v:'isola',s:'#lookc',t:'Personalizzare il personaggio',x:'Con “Personalizza” scegli pelle, capelli, barba e colori dei vestiti, e gli fai indossare tutti gli accessori che vuoi. Per te sono gratis.',p:()=>S.me='t0'},
{v:'isola',s:'#annc',t:'Gli annunci',x:'Un annuncio è un cartello grande sopra l’isola, per esempio “Venerdì gita!”. Scrivi titolo e testo, poi premi “Crea annuncio”. “Nascondi” lo toglie.'},
{v:'isola',s:'#evec',t:'Gli eventi',x:'Un evento cambia l’isola: notte, neve, tramonto o primavera. Può anche regalare stelle o un oggetto speciale. Scegli tu quando consegnare il regalo.'},
{c:'Il catalogo',v:'catalogo',s:'.prev',t:'Il camerino',x:'Prova qualunque oggetto su qualunque animale, senza spendere niente. Scegli l’animale dall’elenco.'},
{v:'catalogo',s:'.chips',t:'Cercare un oggetto',x:'Il primo pulsante mostra tutti gli animali e le creature. Gli altri mostrano solo cappelli, occhiali, collane, oggetti per la schiena o giochi.'},
{v:'catalogo',s:'#spbar',t:'Quali animali possono avere',x:'Premi “Decidi modelli, prezzi e rarità” e apri “Animali”: tocca un modello per ammetterlo o toglierlo. Dalle uova usciranno solo quelli ammessi.',p:()=>{catS().ed=true;catS().c='sp'}},
{v:'catalogo',s:'#shopbar',t:'Prezzi, rarità e negozio',x:'Negli accessori decidi quante stelle costa ogni oggetto e quanto è raro in questa classe. Puoi anche toglierlo dal negozio, per regalarlo solo tu nelle occasioni speciali.',p:()=>{catS().ed=true;catS().c='hat'}},
{v:'catalogo',s:'.ct.ed',t:'Un oggetto alla volta',x:'Nel riquadro scrivi il prezzo e scegli la rarità. Il pulsante sotto cambia tra “In vendita” e “Solo in regalo”.',p:()=>{catS().ed=true;catS().c='hat'}},
{v:'catalogo',s:'#shopbar fieldset, #shopbar',t:'Copiare le scelte in altre classi',x:'Se hai più classi, qui scegli in quali usare gli stessi modelli, prezzi e rarità: alcune oppure tutte.',p:()=>{catS().ed=true;catS().c='hat'}},
{c:'Quiz in classe',v:'quiz',s:'.card.top',t:'Quiz in classe',x:'Questi quiz si giocano tutti insieme alla LIM. Premi “Nuovo quiz” per crearne uno.'},
{v:'quiz',s:"[data-a='qplay']",t:'Giocare',x:'“Gioca” avvia il quiz a schermo. Alla fine il premio arriva da solo a chi hai deciso.'},
{v:'quiz',s:'.card:has(#qt)',t:'Titolo, modalità e premio',x:'Quando crei un quiz scrivi il titolo, scegli se risponde tutta la classe insieme o se segni tu chi ha risposto bene, e decidi il premio.',p:()=>{S.qe=JSON.parse(JSON.stringify(S.quiz[0]));S.qe.t='mc';S.qe.dq=null}},
{v:'quiz',s:'.card:has(#qty)',t:'Aggiungere le domande',x:'Scegli il tipo di domanda, scrivila, scrivi le risposte e premi “Aggiungi domanda”. Ci sono dieci tipi, anche con immagini. Alla fine premi “Salva”.',p:()=>{S.qe=JSON.parse(JSON.stringify(S.quiz[0]));S.qe.t='mc';S.qe.dq=null}},
{v:'quiz',s:'#iac',t:'Un quiz scritto dalla IA',x:'Scrivi l’argomento, copia la richiesta già pronta e incollala nella IA che usi di solito. Poi riporta qui la risposta: il sito la trasforma in un quiz e ti avvisa se qualche domanda non va bene. Leggila sempre prima di salvare.',p:()=>S.ia={k:'cls'}},
{v:'quiz',s:'#app .card',t:'Durante il quiz',x:'La domanda si vede in grande. I bambini rispondono a voce o alla lavagna, qualcuno tocca la risposta e il sito dice se è giusta.',p:()=>{S.play={id:'zt',i:0,ok:0,ph:'ask',gift:null,right:[],q:[],who:null,cnt:{},sel:[]};initQ(S.play,S.quiz[0].qs[0])}},
{c:'I compiti',v:'compiti',s:'#app .card',t:'I compiti',x:'I compiti sono diversi dai quiz in classe: ogni alunno li fa da solo, sul suo dispositivo, entrando con la sua tessera.'},
{v:'compiti',s:'#newasg',t:'Un questionario',x:'Scegli un questionario, il premio e quante risposte giuste servono, poi premi “Assegna”. Il sito corregge da solo. Con “Nuovo questionario” ne scrivi uno.'},
{v:'compiti',s:'#newasg',t:'Un video',x:'Incolla il link di un video di YouTube e premi “Controlla il video”. L’alunno può fermarlo e tornare indietro, ma non andare avanti: il compito è fatto solo quando l’ha visto tutto.',p:()=>S.ct='video'},
{v:'compiti',s:'#newasg',t:'Un’attività',x:'È qualcosa da fare senza schermo, come leggere una pagina o fare un disegno. L’alunno segna “Ho finito”; tu controlli e poi gli dai le stelle.',p:()=>S.ct='attivita'},
{v:'compiti',s:'#iac',t:'Compiti con l’aiuto della IA',x:'Anche qui puoi farti aiutare dalla IA che preferisci: per un questionario, per trovare un video o per inventare un’attività.'},
{v:'compiti',s:'.asg',t:'Chi ha finito',x:'Per ogni compito vedi chi lo ha consegnato e com’è andato. “Fai rifare” cancella il risultato e permette di riprovare. “Chiudi il compito” lo toglie a tutti.'},
{v:'riepilogo',s:'#app .card',t:'Il riepilogo',x:'Qui vedi com’è andata nell’ultima settimana, nell’ultimo mese o negli ultimi quattro mesi. Questa pagina la vedi solo tu.'},
{v:'riepilogo',s:'#rph',t:'Le domande più difficili',x:'Sono le domande sbagliate da più alunni: ti dicono quale argomento conviene riprendere in classe.'},
{v:'riepilogo',s:'#rpk',t:'Alunno per alunno',x:'Per ognuno vedi stelle ricevute, compiti fatti e risposte giuste. L’ordine è alfabetico: non è una classifica.'},
{c:'I premi',v:'kit',s:'#app .card:nth-of-type(2)',t:'I kit premio',x:'Un kit è un pacchetto di premi con un nome, per esempio “Compiti perfetti”. Lo prepari una volta e lo dai con un tocco, a uno o a tutti.'},
{v:'kit',s:'#app .card:nth-of-type(3)',t:'Creare un kit',x:'Scrivi il nome, scegli stelle, livelli, decorazione e accessori, poi premi “Crea kit”.'},
{v:'scambi',s:'#app .card',t:'Scambi e regali',x:'Due alunni possono scambiarsi oggetti o farsi un regalo. Scegli i due nomi, tocca gli oggetti e conferma.'},
{c:'Gli alunni a casa',v:'alunni',s:'#app .card',t:'Aprire l’accesso agli alunni',x:'Se vuoi, ogni bambino può entrare nel suo zoo da un tablet o da un computer. Questo pulsante apre o chiude l’accesso quando vuoi. Prima chiedi alla scuola se occorre avvisare le famiglie.'},
{v:'alunni',s:'.sw',t:'Cosa possono fare',x:'Scegli tu se gli alunni possono usare il negozio, vedere l’isola, fare i compiti e proporsi scambi tra compagni. Gli scambi all’inizio sono spenti.'},
{v:'alunni',s:'#app .card:nth-of-type(2)',t:'Le tessere',x:'Ogni alunno ha una tessera con un codice e un QR da inquadrare. Premi “Stampa le tessere” e ritagliale. Se una si perde, “Rinnova” crea un codice nuovo e quello vecchio smette di funzionare.'},
{c:'Classi e account',v:'classi',s:'#app .card',t:'Il tuo account',x:'Puoi usare il sito senza account: i dati restano su questo computer. Se accedi con Google le classi si salvano online e le ritrovi su ogni dispositivo.'},
{v:'classi',s:'#app .card:nth-of-type(2)',t:'Le tue classi',x:'Qui crei, apri, rinomini, duplichi o elimini le classi. Quando una classe è online compare il pulsante “Condivisione”, per lavorarci insieme ad altri docenti: le modifiche si vedono subito.'},
{v:'classi',s:".card:has([data-a='ckm'])",t:'Kit uguali o diversi',x:'Decidi se i kit premio sono gli stessi in tutte le classi o diversi per ognuna.'},
{v:'classi',s:'#expc',t:'Mandare una copia ai colleghi',x:'Scegli cosa mandare e scrivi l’email Google di uno o più colleghi: lo trovano sul sito, pronto da accettare. Vanno bene anche un codice o un file. Accanto a ogni quiz e a ogni kit c’è il pulsante 📤 per mandare solo quello.'},
{v:'classi',s:"[data-a='bk']",t:'Salvare una copia di tutto',x:'“Backup di tutta l’app” scarica un file con tutte le tue classi: fallo ogni tanto, se non usi l’account.'},
{v:'classi',s:".card:has([data-a='cpin'])",t:'Il PIN',x:'Il PIN è un numero di 4 cifre che scegli tu. Serve a togliere il blocco dopo aver mostrato lo schermo ai bambini.'},
{c:'Davanti ai bambini',v:'classe',s:'#lk',t:'Mostra alla classe',x:'Prima di proiettare premi il lucchetto: spariscono livelli, stelle e tutti i tuoi comandi. Per tornare ai comandi premi “Sblocca” e scrivi il PIN.'},
{v:'classe',s:'#snd',t:'Musica e suoni',x:'La nota musicale apre quattro canzoncine che si ripetono, il volume e i versi degli animali. La musica parte solo quando la scegli.'},
{v:'sostieni',s:'.tiers',t:'Sostenere il sito',x:'Il sito è gratuito. Chi vuole può sostenerlo: l’abbonamento toglie soltanto la pubblicità dalle pagine del docente. Gli alunni non vedono mai pubblicità.'},
{v:'legal',s:'#app .card',t:'Privacy e dati',x:'In fondo a ogni pagina trovi le informazioni sulla privacy. Qui puoi salvare una copia dei dati o cancellarli tutti.'},
{v:'guida',s:'#app .card',t:'Hai finito!',x:'Ora conosci tutto il sito. Puoi ricominciare questa guida quando vuoi, dalla pagina Guida. Premi “Fine” per tornare alle tue classi.'}
];
{let c='';for(const t of TOUR)t.c?c=t.c:t.c=c}
function tourOn(){
 SUONI.stop();TO={i:0,cur:DB.cur,view:S.view,say:false};DB.list.push({id:'tour',name:'Classe di prova',state:fix(tourState())});useClass('tour');
 const e=document.createElement('section');e.id='tour';e.setAttribute('role','dialog');e.setAttribute('aria-label','Guida passo passo');document.body.append(e);const s=document.createElement('div');s.id='spot';s.hidden=true;document.body.append(s);
 document.body.classList.add('tour');['header','main','footer','#ad'].forEach(q=>$(q).inert=true);
 e.addEventListener('click',v=>{const b=v.target.closest('[data-t]');if(b)tourKey(b.dataset.t)});e.addEventListener('change',v=>{if(v.target.id==='tcap')tourGo(+v.target.value)});tourGo(0);requestAnimationFrame(tourSpot);
}
function tourOff(){
 if(window.speechSynthesis)speechSynthesis.cancel();$('#tour').remove();$('#spot').remove();document.body.classList.remove('tour');['header','main','footer','#ad'].forEach(q=>$(q).inert=false);
 const t=TO;TO=TOT=null;DB.list=DB.list.filter(c=>c.id!=='tour');useClass(DB.list.some(c=>c.id===t.cur)?t.cur:DB.list[0].id);S.view='guida';render();scrollTo(0,0);
}
function tourKey(k){if(k==='x')tourOff();else if(k==='s'){TO.say=!TO.say;tourGo(TO.i)}else{const n=TO.i+(k==='+'?1:-1);if(n>=TOUR.length)tourOff();else if(n>=0)tourGo(n)}}
document.addEventListener('keydown',e=>{if(!TO||e.target.matches('select'))return;const k={ArrowRight:'+',ArrowLeft:'-',Escape:'x'}[e.key];if(k){e.preventDefault();tourKey(k)}});
function tourGo(i){
 const t=TOUR[i],n=TOUR.length,caps=TOUR.map((x,j)=>[j,x.c]).filter((x,j)=>!j||TOUR[j-1].c!==x[1]),cap=caps.filter(x=>x[0]<=i).pop();TO.i=i;
 Object.assign(S,{selmode:false,msel:[],selx:false,mo:false,hist:false,sh:false,qe:null,ia:null,play:null,me:null,ged:false,ct:'quiz',vm:'full',sel:null});catS().ed=false;S.drafts={};S.view=t.v;if(t.p)t.p();
 if(S.qe&&!S.qe.dq)S.qe.dq={img:null,oi:[null,null,null,null],rect:null,c1:null};render();
 $('#tour').innerHTML=`<div class='top' style='gap:8px'><span class='mu'>Passo ${i+1} di ${n}</span><button class='b' data-t='x'>✕ Chiudi la guida</button></div><div class='pg' style='margin:8px 0'><i style='width:${(i+1)/n*100}%'></i></div><div aria-live='polite'><h2>${t.t}</h2><p>${t.x}</p></div><div class='nav'><button class='b' data-t='-' ${i?'':'disabled'}>← Indietro</button><button class='b p' data-t='+'>${i===n-1?'Fine':'Avanti →'}</button></div><div class='row'><select id='tcap' aria-label='Vai a un argomento'>${caps.map(c=>`<option value='${c[0]}' ${c===cap?'selected':''}>${c[1]}</option>`).join('')}</select>${window.speechSynthesis?`<button class='b' data-t='s' aria-pressed='${TO.say}'>${TO.say?'🔊 Lettura accesa':'🔈 Leggi ad alta voce'}</button>`:''}</div>`;
 $('#tour').scrollTop=0;$("#tour [data-t='+']").focus({preventScroll:true});
 const el=t.s&&document.querySelector(t.s);if(el&&!el.closest('header')){const h=getComputedStyle($('header')).position==='sticky'?$('header').offsetHeight:0,r=el.getBoundingClientRect(),room=innerHeight-$('#tour').offsetHeight-h-24;scrollTo(0,scrollY+r.top-h-Math.max(12,(room-r.height)/2))}else scrollTo(0,0);
 if(window.speechSynthesis){speechSynthesis.cancel();if(TO.say){const u=new SpeechSynthesisUtterance(t.t+'. '+t.x);u.lang='it-IT';u.rate=.92;speechSynthesis.speak(u)}}
}
function tourSpot(){
 if(!TO)return;const t=TOUR[TO.i],e=t.s&&document.querySelector(t.s),s=$('#spot'),r=e&&e.getBoundingClientRect();s.hidden=!r;
 if(r){const y=Math.max(4,r.top-8),b=Math.min(innerHeight-4,r.bottom+8),x=Math.max(4,r.left-8);Object.assign(s.style,{left:x+'px',top:y+'px',width:Math.min(innerWidth-4,r.right+8)-x+'px',height:Math.max(0,b-y)+'px'})}
 requestAnimationFrame(tourSpot);
}
// È l’ultimo file della pagina del docente: da qui parte il primo disegno.
render();
