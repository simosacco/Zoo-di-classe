// Script Google "Zoo di classe · posta" (script.google.com, conto del responsabile). Gratis: 100 email al giorno.
// Ogni 10 minuti ritira le email in attesa dal database e le spedisce da Gmail: feedback, recessi e avvisi di rinnovo.
// Prima volta: eseguire "attiva" e dare il permesso. In appsscript.json servono gli oauthScopes scritti in fondo.
const URL_POSTA = 'https://xbxjpwtoixwdedlwbivh.supabase.co/functions/v1/posta';
const IO = 'simon.saccomani@gmail.com';

function chiama(corpo) {
  const r = UrlFetchApp.fetch(URL_POSTA, { method: 'post', contentType: 'application/json', payload: JSON.stringify(corpo),
    headers: { Authorization: 'Bearer ' + ScriptApp.getIdentityToken() }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('posta: ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 200));
  return JSON.parse(r.getContentText());
}
function spedisci() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return; // un giro alla volta: niente doppioni
  try {
    for (const m of chiama({})) {
      if (MailApp.getRemainingDailyQuota() < 1) break; // il resto parte domani
      const o = { name: 'Zoo di classe', replyTo: m.reply || IO };
      MailApp.sendEmail(m.to || IO, m.subject, m.body, o);
      chiama({ done: [m.id] }); // una per volta: se si ferma a metà, non rimanda quelle già partite
    }
  } finally { lock.releaseLock(); }
}
function attiva() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('spedisci').timeBased().everyMinutes(10).create();
  spedisci();
}
/* appsscript.json
{ "timeZone": "Europe/Rome", "exceptionLogging": "STACKDRIVER", "runtimeVersion": "V8",
  "oauthScopes": ["openid", "https://www.googleapis.com/auth/userinfo.email", "https://www.googleapis.com/auth/script.external_request",
    "https://www.googleapis.com/auth/script.send_mail", "https://www.googleapis.com/auth/script.scriptapp"] } */
