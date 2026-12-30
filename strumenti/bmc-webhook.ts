// Funzione Supabase "bmc-webhook": Buy Me a Coffee avvisa qui quando un abbonamento inizia, cambia o finisce.
// Serve il segreto BMC_SECRET (Supabase > Edge Functions > Secrets), uguale a quello mostrato da Buy Me a Coffee.
const enc = new TextEncoder();
const base = Deno.env.get("SUPABASE_URL") + "/rest/v1/supporters", key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const head = { apikey: key, authorization: "Bearer " + key, "content-type": "application/json" };
Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("solo POST", { status: 405 });
  const secret = Deno.env.get("BMC_SECRET");
  if (!secret) return new Response("BMC_SECRET mancante", { status: 503 });
  const body = await req.text(), sig = (req.headers.get("x-signature-sha256") || "").toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(sig)) return new Response("firma non valida", { status: 401 });
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const bytes = Uint8Array.from(sig.match(/../g)!, (h) => parseInt(h, 16));
  if (!await crypto.subtle.verify("HMAC", k, bytes, enc.encode(body))) return new Response("firma non valida", { status: 401 });
  let e; try { e = JSON.parse(body); } catch { return new Response("dati non validi", { status: 400 }); }
  if (e.live_mode === false || !String(e.type).startsWith("membership.")) return new Response("ricevuto");
  const d = e.data || {}, email = String(d.supporter_email || "").trim().toLowerCase(), at = Number(e.created);
  if (!email || !at) return new Response("dati mancanti", { status: 400 });
  const when = new Date(at * 1000).toISOString(), end = Number(d.current_period_end);
  const old = await fetch(base + "?select=updated_at&email=eq." + encodeURIComponent(email), { headers: head });
  if (!old.ok) return new Response("riprova", { status: 500 });
  const [o] = await old.json();
  if (o && Date.parse(o.updated_at) > at * 1000) return new Response("già aggiornato"); // avviso arrivato in ritardo
  const off = e.type === "membership.cancelled" || d.status !== "active" || String(d.paused) === "true";
  const r = await fetch(base + "?on_conflict=email", {
    method: "POST", headers: { ...head, prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ email, sub_id: String(d.id ?? ""), level: d.membership_level_name ?? null, status: off ? "canceled" : "active", until: end ? new Date(end * 1000).toISOString() : null, updated_at: when }),
  });
  // Come scritto nella privacy: gli abbonamenti finiti da più di un anno si cancellano.
  await fetch(base + "?status=eq.canceled&updated_at=lt." + new Date(Date.now() - 365 * 864e5).toISOString(), { method: "DELETE", headers: head });
  return new Response(r.ok ? "ok" : "riprova", { status: r.ok ? 200 : 500 });
});
