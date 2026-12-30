// Funzione Supabase "posta": consegna le email in attesa allo script gratuito di Google (strumenti/posta.gs), che le spedisce.
// Nessuna chiave da custodire: lo script si presenta con un documento firmato da Google, valido solo per il conto del responsabile.
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5.9.6";
import { createClient } from "npm:@supabase/supabase-js@2.39.0";
const OWNER = "simonsaccomani@gmail.com"; // stessa casella di simon.saccomani@gmail.com
const AUD = "884427343846-2eiac6f30rvphstt6mn6f9frlel1qhuo.apps.googleusercontent.com"; // numero pubblico dello script: senza, un documento Google fatto per un’altra app non passa
const keys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const out = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "content-type": "application/json" } });
Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return out({ error: "solo POST" }, 405);
  try {
    const { payload } = await jwtVerify((req.headers.get("authorization") || "").replace(/^Bearer /, ""), keys, { issuer: ["https://accounts.google.com", "accounts.google.com"] });
    if (payload.email !== OWNER || payload.email_verified !== true) return out({ error: "non autorizzato" }, 401);
    if (!AUD || payload.aud !== AUD) { console.log("aud da impostare:", payload.aud); return out({ error: "script non riconosciuto" }, 401); }
  } catch { return out({ error: "non autorizzato" }, 401); }
  const { done } = await req.json().catch(() => ({}));
  const r = Array.isArray(done) ? await db.rpc("mail_done", { ids: done }) : await db.rpc("mail_take");
  return r.error ? out({ error: "riprova" }, 500) : out(r.data ?? []);
});
