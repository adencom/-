// إشعارات الطلبات — جولدن يافع كوفي
// يُستدعى من مُشغّل قاعدة البيانات (pg_net) بعد كل طلب جديد، محمي بسرّ في الترويسة x-notify-secret.
// يرسل: (1) بريدًا إلى خدمة العملاء والمبيعات  (2) رسالة واتساب إلى رقم المبيعات.
// بلا مكتبات خارجية — PostgREST عبر fetch فقط، ليبدأ التشغيل دائمًا بلا أخطاء استيراد.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-notify-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SB_URL = Deno.env.get("SUPABASE_URL") || "";
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS },
  });
}

async function rest(path, init = {}) {
  const res = await fetch(`${SB_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SB_KEY,
      Authorization: `Bearer ${SB_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(init.headers || {}),
    },
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (_e) { data = text; }
  return { ok: res.ok, status: res.status, data };
}

const money = (n) => "$" + Number(n || 0).toFixed(2);

function when() {
  try {
    return new Date().toLocaleString("ar-EG", { timeZone: "Asia/Aden", dateStyle: "full", timeStyle: "short" });
  } catch (_e) { return new Date().toISOString(); }
}

function parseSender(raw) {
  const s = (raw || "").trim();
  const m = s.match(/^(.*)<([^>]+)>$/);
  if (m) return { name: (m[1] || "").trim().replace(/^"|"$/g, "") || "Yafa Golden Coffee", email: m[2].trim() };
  return { name: "Yafa Golden Coffee", email: s || "no-reply@example.com" };
}

function itemLines(items) {
  return items.map((i) => {
    const w = i.weight ? ` (${i.weight})` : "";
    const g = i.grind ? ` — ${i.grind}` : "";
    return `• ${i.product_name} ×${i.qty}${w}${g} = ${money(Number(i.qty) * Number(i.unit_price))}`;
  });
}

function waText(order, items) {
  const parts = [
    "🛎️ طلب جديد في متجر جولدن يافع كوفي",
    "رقم الطلب: " + order.order_code,
    "الوقت: " + when(),
    "",
    "👤 العميل: " + (order.customer_name || "—"),
    "📞 الجوال: " + (order.phone || "—"),
    "📧 البريد: " + (order.email || "—"),
    "📍 العنوان: " + (order.address || "—") + (order.country ? " — " + order.country : ""),
  ];
  if (order.notes) parts.push("📝 ملاحظات: " + order.notes);
  parts.push("", "المنتجات:");
  parts.push(...itemLines(items));
  parts.push("", "المجموع الفرعي: " + money(order.subtotal));
  parts.push("الشحن: " + money(order.shipping));
  parts.push("الإجمالي: " + money(order.total));
  parts.push("الدفع: عند الاستلام");
  return parts.join("\n");
}

function emailHtml(order, items) {
  const rows = items.map((i) =>
    `<tr>` +
    `<td style="padding:8px 10px;border-bottom:1px solid #EFE7D8">${i.product_name}${i.weight ? " — " + i.weight : ""}${i.grind ? " / " + i.grind : ""}</td>` +
    `<td style="padding:8px 10px;border-bottom:1px solid #EFE7D8;text-align:center">${i.qty}</td>` +
    `<td style="padding:8px 10px;border-bottom:1px solid #EFE7D8;text-align:left;direction:ltr">${money(i.unit_price)}</td>` +
    `<td style="padding:8px 10px;border-bottom:1px solid #EFE7D8;text-align:left;direction:ltr">${money(Number(i.qty) * Number(i.unit_price))}</td>` +
    `</tr>`).join("");

  return `<div dir="rtl" style="background:#F7F1E6;padding:18px 8px;font-family:Tahoma,Arial,sans-serif">` +
    `<div style="max-width:600px;margin:0 auto;background:#fff;border:1px solid #E8DCC6;border-radius:18px;overflow:hidden">` +
    `<div style="background:#1A1510;padding:18px;text-align:center">` +
    `<div style="color:#C9A961;font-size:19px;font-weight:bold">🛎️ طلب جديد</div>` +
    `<div style="color:#BDB3A4;font-size:12px;margin-top:5px">جولدن يافع كوفي — عدن، اليمن</div></div>` +
    `<div style="padding:20px;color:#2B2620;font-size:14px;line-height:1.9">` +
    `<p style="margin:0 0 12px"><b>رقم الطلب:</b> ${order.order_code}<br><b>الوقت:</b> ${when()}<br><b>الحالة:</b> بانتظار التأكيد</p>` +
    `<div style="background:#FAF6EC;border:1px solid #E8DCC6;border-radius:14px;padding:12px 16px;margin-bottom:14px">` +
    `<b>👤 ${order.customer_name || "—"}</b><br>📞 <span dir="ltr">${order.phone || "—"}</span><br>` +
    `📧 <span dir="ltr">${order.email || "—"}</span><br>📍 ${order.address || "—"}${order.country ? " — " + order.country : ""}` +
    `${order.notes ? "<br>📝 " + order.notes : ""}</div>` +
    `<table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="background:#C9A961;color:#1A1510">` +
    `<th style="padding:8px 10px;text-align:right">المنتج</th><th style="padding:8px 10px">الكمية</th>` +
    `<th style="padding:8px 10px">السعر</th><th style="padding:8px 10px">الإجمالي</th></tr></thead><tbody>${rows}</tbody></table>` +
    `<p style="margin:14px 0 0;font-size:14px">المجموع الفرعي: <b>${money(order.subtotal)}</b><br>` +
    `الشحن: <b>${money(order.shipping)}</b><br>` +
    `<span style="color:#8A6D2F;font-size:16px"><b>الإجمالي: ${money(order.total)}</b></span></p>` +
    `<p style="margin:16px 0 0;font-size:12px;color:#6B6257">الدفع عند الاستلام · تواصل مع العميل لتأكيد الطلب.</p></div>` +
    `<div style="background:#F2EADb;padding:11px;text-align:center;font-size:11px;color:#7A7064">إشعار آلي من متجر جولدن يافع كوفي</div>` +
    `</div></div>`;
}

async function sendBrevo(cfg, subject, html) {
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": cfg.brevo_key, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ sender: parseSender(cfg.email_from), to: [{ email: cfg.email_to }], subject, htmlContent: html }),
    });
    const t = await res.text();
    return { channel: "email", status: res.ok ? "sent" : "failed", detail: (res.status + " " + t).slice(0, 400) };
  } catch (e) {
    return { channel: "email", status: "failed", detail: String(e && e.message).slice(0, 400) };
  }
}

async function sendResend(cfg, subject, html) {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + cfg.resend_key, "Content-Type": "application/json" },
      body: JSON.stringify({ from: cfg.email_from, to: [cfg.email_to], subject, html }),
    });
    const t = await res.text();
    return { channel: "email", status: res.ok ? "sent" : "failed", detail: (res.status + " " + t).slice(0, 400) };
  } catch (e) {
    return { channel: "email", status: "failed", detail: String(e && e.message).slice(0, 400) };
  }
}

async function sendCallMeBot(cfg, text) {
  try {
    const url = "https://api.callmebot.com/whatsapp.php?phone=" + encodeURIComponent(String(cfg.whatsapp_to)) +
      "&text=" + encodeURIComponent(text) + "&apikey=" + encodeURIComponent(String(cfg.callmebot_key));
    const res = await fetch(url);
    const t = await res.text();
    const ok = res.ok && !/error|invalid|not allowed/i.test(t);
    return { channel: "whatsapp", status: ok ? "sent" : "failed", detail: (res.status + " " + t).slice(0, 400) };
  } catch (e) {
    return { channel: "whatsapp", status: "failed", detail: String(e && e.message).slice(0, 400) };
  }
}

async function sendWebhook(cfg, text) {
  try {
    const res = await fetch(cfg.whatsapp_webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: cfg.whatsapp_to, text }),
    });
    const t = await res.text();
    return { channel: "whatsapp", status: res.ok ? "sent" : "failed", detail: (res.status + " " + t).slice(0, 400) };
  } catch (e) {
    return { channel: "whatsapp", status: "failed", detail: String(e && e.message).slice(0, 400) };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);

  let body = {};
  try { body = await req.json(); } catch (_e) { body = {}; }

  const secret = req.headers.get("x-notify-secret") || "";
  const cfgRes = await rest("notify_settings?select=*&id=eq.1");
  const cfg = Array.isArray(cfgRes.data) ? cfgRes.data[0] : null;
  if (!cfg) return json({ ok: false, error: "no_settings" }, 500);
  if (!secret || secret !== cfg.notify_secret) return json({ ok: false, error: "unauthorized" }, 401);
  if (!cfg.enabled) return json({ ok: true, skipped: "disabled" });

  const isTest = !!body.test;
  let order = null;
  let items = [];

  if (!isTest) {
    if (!body.order_id) return json({ ok: false, error: "order_id_required" }, 400);
    const oRes = await rest("orders?select=*&id=eq." + encodeURIComponent(body.order_id));
    order = Array.isArray(oRes.data) ? oRes.data[0] : null;
    if (!order) return json({ ok: false, error: "order_not_found" }, 404);
    const iRes = await rest("order_items?select=*&order_id=eq." + encodeURIComponent(body.order_id));
    items = Array.isArray(iRes.data) ? iRes.data : [];
  }

  const wtext = isTest
    ? "🔔 رسالة تجريبية — إشعارات الطلبات في متجر جولدن يافع كوفي تعمل الآن ✅"
    : waText(order, items);
  const subject = isTest
    ? "إشعار تجريبي — جولدن يافع كوفي"
    : "🛎️ طلب جديد " + order.order_code + " — " + money(order.total);
  const html = isTest
    ? `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;padding:20px"><h2 style="color:#8A6D2F">إشعار تجريبي ✅</h2><p>إشعارات الطلبات تعمل: البريد إلى <b>${cfg.email_to}</b> والواتساب إلى <b dir="ltr">+${cfg.whatsapp_to}</b>.</p></div>`
    : emailHtml(order, items);

  const results = [];

  if (cfg.brevo_key) results.push(await sendBrevo(cfg, subject, html));
  else if (cfg.resend_key) results.push(await sendResend(cfg, subject, html));
  else results.push({ channel: "email", status: "skipped", detail: "لا يوجد مفتاح بريد (Brevo أو Resend) — أضِفه من لوحة التحكم" });

  if (cfg.callmebot_key) results.push(await sendCallMeBot(cfg, wtext));
  else if (cfg.whatsapp_webhook) results.push(await sendWebhook(cfg, wtext));
  else results.push({ channel: "whatsapp", status: "skipped", detail: "لا يوجد مفتاح CallMeBot أو Webhook — أضِفه من لوحة التحكم" });

  if (!isTest) {
    const rows = results.map((r) => ({ order_code: order ? order.order_code : null, channel: r.channel, status: r.status, detail: r.detail }));
    await rest("order_notifications", { method: "POST", body: JSON.stringify(rows) });
  }

  return json({ ok: true, test: isTest, order_code: order ? order.order_code : null, results });
});
