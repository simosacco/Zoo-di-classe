/* Il sito ora vive su zoodiclasse.pages.dev. Chi apre il vecchio indirizzo viene portato di là, con tessere, link e ritorno
   dall’accesso Google intatti. Se nel browser ci sono classi salvate, prima passa da trasloco.html che le porta con sé. */
window.CASA={old:'https://simosacco.github.io',now:'https://zoodiclasse.pages.dev'};
if(location.origin===CASA.old){
 const p=location.pathname.replace(/^\/Zoo-di-classe/,''),home=/^\/(index\.html)?$/.test(p),back=/[?&](code|error|error_description)=/.test(location.search);let has=false;
 try{const d=JSON.parse(localStorage.getItem('zoo4')||'null');has=!localStorage.getItem('zooMoved')&&!!d&&d.list.some(c=>['kids','quiz','ev','ann'].some(k=>(c.state[k]||[]).length))}catch(e){}
 location.replace(home&&has&&!back?'trasloco.html':CASA.now+p+location.search+location.hash);
}
