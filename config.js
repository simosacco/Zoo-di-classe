// Configurazione degli account e della condivisione.
// Finché qui sotto i valori sono vuoti, il sito funziona SOLO sul computer (nessun account).
// Per attivare gli account segui la guida: incolla i due valori che trovi in Supabase
// (Project Settings → API): "Project URL" e la chiave "anon public" (o "publishable").
// Questa chiave è pensata per essere pubblica: la sicurezza la fanno le regole del database.
window.ZOO_CONFIG = {
  url: 'https://xbxjpwtoixwdedlwbivh.supabase.co',   // esempio: 'https://abcdefghijk.supabase.co'
  key: 'sb_publishable_FQn8ugEA-IkL_R3QOkDr4Q_iw6E85_5',    // esempio: 'eyJhbGciOi...'  oppure  'sb_publishable_...'
  // Pubblicità di Google (solo pagine del docente). Finché on è false, negli stessi spazi ci sono gli annunci del sito. Accendila dopo l’approvazione di AdSense,
  // insieme ai testi su pubblicità e cookie in privacy.html e termini.html e alla Content-Security-Policy in _headers.
  ads: { on: false, client: 'ca-pub-4185729878584687', slot: '5221462389' },
  // Pagina Buy Me a Coffee per abbonamenti e donazioni, es. 'https://buymeacoffee.com/nome'. Vuoto = “Presto disponibile”.
  bmc: 'https://buymeacoffee.com/pizzettopi',
  // Articolo da 80 € (5 anni) nel negozio di Buy Me a Coffee: è il numero in fondo al suo indirizzo. Vuoto = “Presto disponibile”.
  // Il suo titolo deve contenere “5 anni”: è così che il sito lo riconosce.
  bmc5: '619681'
};
