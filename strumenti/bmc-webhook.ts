// Funzione Supabase "bmc-webhook": Buy Me a Coffee avvisa qui quando un abbonamento inizia, cambia o finisce.
// Serve il segreto BMC_SECRET (Supabase > Edge Functions > Secrets), uguale a quello mostrato da Buy Me a Coffee.
const enc = new TextEncoder();
const base = Deno.env.get("SUPABASE_URL") + "/rest/v1/supporters", key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const head = { apikey: key, authorization: "Bearer " + key, "content-type": "application/json" };
// Abbonamento di 5 anni: è un articolo del negozio (extra_purchase.*) riconosciuto dal titolo, che deve contenere “5 anni”.
// shortcut: ricomprarlo prima della scadenza fa ripartire i 5 anni dal nuovo acquisto, non li somma. Da cambiare se qualcuno lo rinnova davvero in anticipo.
async function fiveYears(e: any, email: string, at: number) {
  const d = e.data;
  if (!(Array.isArray(d.extras) ? d.extras : []).some((x: any) => /\b5\s+anni\b/i.test(String(x?.title)))) return new Response("altro articolo");
  const t = new Date((Number(d.created_at) || at) * 1000), bought = t.toISOString(), who = "?email=eq." + encodeURIComponent(email);
  t.setUTCFullYear(t.getUTCFullYear() + 5);
  const end = t.toISOString(), patch = (q: string, v: string | null) => fetch(base + who + q, { method: "PATCH", headers: head, body: JSON.stringify({ prepaid_until: v }) });
  if (e.type === "extra_purchase.refunded" || d.status === "refunded" || String(d.refunded) === "true") {
    const r = await patch("&prepaid_until=eq." + encodeURIComponent(end), null); // solo se la scadenza viene da questo acquisto
    return new Response(r.ok ? "ok" : "riprova", { status: r.ok ? 200 : 500 });
  }
  if (d.status !== "succeeded") return new Response("non pagato");
  const a = await fetch(base + "?on_conflict=email", { method: "POST", headers: { ...head, prefer: "resolution=ignore-duplicates" }, body: JSON.stringify({ email, level: "Custode dello Zoo", status: "canceled", updated_at: bought }) });
  if (!a.ok) return new Response("riprova", { status: 500 });
  const r = await patch("&or=" + encodeURIComponent(`(prepaid_until.is.null,prepaid_until.lt."${end}")`), end);
  return new Response(r.ok ? "ok" : "riprova", { status: r.ok ? 200 : 500 });
}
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
  const shop = String(e.type).startsWith("extra_purchase.");
  if (e.live_mode === false || !(shop || String(e.type).startsWith("membership."))) return new Response("ricevuto");
  const d = e.data || {}, email = String(d.supporter_email || "").trim().toLowerCase(), at = Number(e.created);
  if (!email || !at) return new Response("dati mancanti", { status: 400 });
  if (shop) return fiveYears(e, email, at);
  const when = new Date(at * 1000).toISOString(), end = Number(d.current_period_end);
  // Chi paga ogni anno riceve l’avviso prima del rinnovo (mail_take nel database), a meno che abbia già disdetto.
  const yearly = (d.duration_type === "year" || end - Number(d.current_period_start) > 300 * 86400) && String(d.cancel_at_period_end) !== "true";
  const old = await fetch(base + "?select=updated_at&email=eq." + encodeURIComponent(email), { headers: head });
  if (!old.ok) return new Response("riprova", { status: 500 });
  const [o] = await old.json();
  if (o && Date.parse(o.updated_at) > at * 1000) return new Response("già aggiornato"); // avviso arrivato in ritardo
  const off = e.type === "membership.cancelled" || d.status !== "active" || String(d.paused) === "true";
  const r = await fetch(base + "?on_conflict=email", {
    method: "POST", headers: { ...head, prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ email, sub_id: String(d.id ?? ""), level: d.membership_level_name ?? null, yearly, status: off ? "canceled" : "active", until: end ? new Date(end * 1000).toISOString() : null, updated_at: when }),
  });
  // Come scritto nella privacy: gli abbonamenti finiti da più di un anno si cancellano, ma mai quelli di 5 anni ancora validi.
  const year = new Date(Date.now() - 365 * 864e5).toISOString();
  await fetch(base + "?status=eq.canceled&updated_at=lt." + year + "&or=" + encodeURIComponent(`(prepaid_until.is.null,prepaid_until.lt."${year}")`), { method: "DELETE", headers: head });
  return new Response(r.ok ? "ok" : "riprova", { status: r.ok ? 200 : 500 });
});
