// إشعارات الطلبات — جولدن يافع كوفي — **واتساب فقط**
// حدثان: new (طلب جديد) و cancel (ألغى العميل طلبه من المتجر).
// أُلغيت رسائل البريد الإلكتروني بطلب المالك: تُرسَل رسالة واتساب واحدة إلى رقم المبيعات.
// يُستدعى من مُشغّل قاعدة البيانات (pg_net) ويُحمى بسرّ في الترويسة x-notify-secret.
// بلا مكتبات خارجية — PostgREST عبر fetch فقط، ليبدأ التشغيل دائمًا بلا أخطاء استيراد.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-notify-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const BROWSER_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "ar,en;q=0.9",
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

function itemLines(items) {
  return items.map((i) => {
    const w = i.weight ? ` (${i.weight})` : "";
    const g = i.grind ? ` — ${i.grind}` : "";
    return `• ${i.product_name} ×${i.qty}${w}${g} = ${money(Number(i.qty) * Number(i.unit_price))}`;
  });
}

function customerBlock(order) {
  return [
    "👤 العميل: " + (order.customer_name || "—"),
    "📞 الجوال: " + (order.phone || "—"),
    "📍 العنوان: " + (order.address || "—") + (order.country ? " — " + order.country : ""),
  ];
}

function cancelText(order) {
  return [
    "✕ إلغاء طلب — جولدن يافع كوفي",
    "ألغى العميل طلبه بنفسه من المتجر.",
    "",
    "رقم الطلب: " + order.order_code,
    "وقت الإلغاء: " + when(),
    "",
    ...customerBlock(order),
    "",
    "الإجمالي الملغى: " + money(order.total),
    "لا تشحنه ولا تحصّل أي مبلغ.",
  ].join("\n");
}

function waText(order, items) {
  const parts = [
    "🛎️ طلب جديد في متجر جولدن يافع كوفي",
    "رقم الطلب: " + order.order_code,
    "الوقت: " + when(),
    "",
    ...customerBlock(order),
  ];
  if (order.email) parts.push("📧 " + order.email);
  if (order.notes) parts.push("📝 ملاحظات: " + order.notes);
  parts.push("", "المنتجات:");
  parts.push(...itemLines(items));
  parts.push("", "المجموع الفرعي: " + money(order.subtotal));
  parts.push("الشحن: " + money(order.shipping));
  parts.push("الإجمالي: " + money(order.total));
  parts.push("الدفع: عند الاستلام");
  return parts.join("\n");
}

async function sendCallMeBot(cfg, text) {
  const url = "https://api.callmebot.com/whatsapp.php?phone=" + encodeURIComponent(String(cfg.whatsapp_to)) +
    "&text=" + encodeURIComponent(text) + "&apikey=" + encodeURIComponent(String(cfg.callmebot_key));
  try {
    let res = await fetch(url, { headers: BROWSER_HEADERS });
    let body = await res.text();
    // إعادة محاولة واحدة إن رُفض الطلب (حجب مؤقت / ضغط لحظي)
    if (!res.ok) {
      await new Promise((r) => setTimeout(r, 1500));
      res = await fetch(url, { headers: BROWSER_HEADERS });
      body = await res.text();
    }
    return {
      channel: "whatsapp",
      status: res.ok ? "sent" : "failed",
      detail: (res.status + " " + body.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ")).slice(0, 400),
    };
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
  const event = body.event === "cancel" ? "cancel" : "new";
  let order = null;
  let items = [];

  if (!isTest) {
    if (!body.order_id) return json({ ok: false, error: "order_id_required" }, 400);
    const oRes = await rest("orders?select=*&id=eq." + encodeURIComponent(body.order_id));
    order = Array.isArray(oRes.data) ? oRes.data[0] : null;
    if (!order) return json({ ok: false, error: "order_not_found" }, 404);
    if (event === "new") {
      const iRes = await rest("order_items?select=*&order_id=eq." + encodeURIComponent(body.order_id));
      items = Array.isArray(iRes.data) ? iRes.data : [];
    }
  }

  const text = isTest
    ? "🔔 رسالة تجريبية — إشعارات واتساب لمتجر جولدن يافع كوفي تعمل الآن ✅"
    : (event === "cancel" ? cancelText(order) : waText(order, items));

  let result;
  if (cfg.callmebot_key) result = await sendCallMeBot(cfg, text);
  else if (cfg.whatsapp_webhook) result = await sendWebhook(cfg, text);
  else result = { status: "skipped", detail: "لا يوجد مفتاح CallMeBot أو Webhook — أضِفه من لوحة التحكم" };

  if (!isTest) {
    await rest("order_notifications", {
      method: "POST",
      body: JSON.stringify([{
        order_code: order ? order.order_code : null,
        channel: "whatsapp",
        status: result.status,
        detail: result.detail,
        event,
      }]),
    });
  }

  return json({ ok: true, test: isTest, event, order_code: order ? order.order_code : null, channel: "whatsapp", result });
});
