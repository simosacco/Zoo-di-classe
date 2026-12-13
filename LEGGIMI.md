# Zoo di classe — versione 6

Cartella del sito:

- `index.html`   il sito (apri questo)
- `config.js`    i dati del database per gli account (da compilare, vedi guida)
- `cloud.js`     la parte di account, sincronizzazione e condivisione
- `database/setup.sql`  da incollare in Supabase una volta sola

## Uso sul computer, senza account
Basta aprire `index.html` con Chrome o Edge. Tutto resta nel browser.

## Uso con account Google e condivisione
Servono: un progetto Supabase, un accesso Google (Google Cloud) e la pubblicazione
del sito su un indirizzo web (GitHub Pages). La guida passo passo è nella chat.
I valori da incollare in `config.js` sono "Project URL" e la chiave "anon public".

## Attenzione
- Non incollare mai in `config.js` la chiave "service_role": è segreta.
- Dopo ogni modifica ai file, carica la nuova versione su GitHub con GitHub Desktop.
