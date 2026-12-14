"use strict";
/* ============ helpers ============ */
const NGN = (n) =>
  (n < 0 ? "-" : "") + "₦" + Math.abs(Math.round(n)).toLocaleString("en-NG");
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const H = 3600e3,
  D = 24 * H;
const fmt = (t) =>
  new Date(t).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
let seq = 1000;
const rid = (p) => p + "-" + ++seq;
const code = (n, l = 4) =>
  Array.from({ length: n }, () =>
    Array.from(
      { length: l },
      () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[(Math.random() * 32) | 0],
    ).join(""),
  ).join("-");
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ============ the "database": plain objects ============ */
const DB = {
  providers: [
    {
      id: "p1",
      name: "DataConnect API",
      kind: "Data & airtime",
      status: "up",
      balance: 850000,
      latency: 500,
      host: "api.dataconnect.example",
    },
    {
      id: "p2",
      name: "GiftBridge API",
      kind: "Gift cards & vouchers",
      status: "up",
      balance: 620000,
      latency: 800,
      host: "api.giftbridge.example",
    },
    {
      id: "p3",
      name: "LicenseHub API",
      kind: "Software keys",
      status: "up",
      balance: 90000,
      latency: 650,
      host: "api.licensehub.example",
    },
    {
      id: "p4",
      name: "Internal asset vault",
      kind: "Digital files",
      status: "up",
      balance: 0,
      latency: 200,
      host: "vault.aurum.example",
    },
  ],
  gateways: [
    {
      id: "card",
      name: "Card & USSD",
      sub: "Paystack / Flutterwave",
      on: true,
      fee: "1.5% capped",
    },
    {
      id: "bank",
      name: "Bank transfer",
      sub: "Dedicated virtual account",
      on: true,
      fee: "₦50 flat",
    },
    {
      id: "manual",
      name: "Manual deposit",
      sub: "Admin approves proof of payment",
      on: false,
      fee: "Free",
    },
  ],
  users: [
    {
      id: "u1",
      name: "Amaka Obi",
      email: "amaka@demo.com",
      pw: "Demo@123",
      role: "customer",
      wallet: 45000,
      status: "active",
      key: "ak_live_demo_amaka_91f3",
      joined: Date.now() - 40 * D,
    },
    {
      id: "u2",
      name: "Tunde Bello",
      email: "tunde@demo.com",
      pw: "Demo@123",
      role: "customer",
      wallet: 120000,
      status: "active",
      key: "ak_live_demo_tunde_77c2",
      joined: Date.now() - 25 * D,
    },
    {
      id: "u3",
      name: "Ngozi Eze",
      email: "ngozi@demo.com",
      pw: "Demo@123",
      role: "customer",
      wallet: 8200,
      status: "active",
      key: "ak_live_demo_ngozi_20ab",
      joined: Date.now() - 12 * D,
    },
    {
      id: "a1",
      name: "Store Admin",
      email: "admin@demo.com",
      pw: "Admin@123",
      role: "admin",
      wallet: 0,
      status: "active",
      key: "",
      joined: Date.now() - 90 * D,
    },
  ],
  products: [
    {
      id: "d1",
      name: "Data Bundle 1GB",
      cat: "Data & Airtime",
      price: 300,
      mode: "auto",
      kind: "data",
      sku: "DATA-1GB-30D",
      pid: "p1",
      stock: null,
      needs: "Phone number",
      desc: "30-day data credited straight to any number.",
      active: true,
    },
    {
      id: "d2",
      name: "Data Bundle 5GB",
      cat: "Data & Airtime",
      price: 1450,
      mode: "auto",
      kind: "data",
      sku: "DATA-5GB-30D",
      pid: "p1",
      stock: null,
      needs: "Phone number",
      desc: "30-day data, credited in seconds.",
      active: true,
    },
    {
      id: "d3",
      name: "Airtime Top-up ₦1,000",
      cat: "Data & Airtime",
      price: 980,
      mode: "auto",
      kind: "airtime",
      sku: "AIR-1000",
      pid: "p1",
      stock: null,
      needs: "Phone number",
      desc: "Discounted airtime for any network.",
      active: true,
    },
    {
      id: "g1",
      name: "Streaming Gift Card $15",
      cat: "Gift Cards",
      price: 24500,
      mode: "auto",
      kind: "code",
      sku: "GC-STREAM-15",
      pid: "p2",
      stock: 46,
      needs: "",
      desc: "Redeemable code delivered instantly.",
      active: true,
    },
    {
      id: "g2",
      name: "Gaming Wallet Voucher $10",
      cat: "Gift Cards",
      price: 16800,
      mode: "auto",
      kind: "code",
      sku: "GC-GAME-10",
      pid: "p2",
      stock: 31,
      needs: "",
      desc: "Top up a gaming wallet with a one-time code.",
      active: true,
    },
    {
      id: "s1",
      name: "VPN Annual Licence",
      cat: "Software",
      price: 18000,
      mode: "auto",
      kind: "key",
      sku: "LIC-VPN-1Y",
      pid: "p3",
      stock: 22,
      needs: "Email address",
      desc: "One year, up to 5 devices. Key sent instantly.",
      active: true,
    },
    {
      id: "s2",
      name: "Antivirus 1-Year Key",
      cat: "Software",
      price: 9500,
      mode: "auto",
      kind: "key",
      sku: "LIC-AV-1Y",
      pid: "p3",
      stock: 3,
      needs: "Email address",
      desc: "Genuine 1-year licence key.",
      active: true,
    },
    {
      id: "f1",
      name: "Logo Template Pack",
      cat: "Design Assets",
      price: 6500,
      mode: "auto",
      kind: "file",
      sku: "AST-LOGO-PACK",
      pid: "p4",
      stock: null,
      needs: "",
      desc: "60 editable logo templates. Download link on payment.",
      active: true,
    },
    {
      id: "f2",
      name: "Social Media Template Bundle",
      cat: "Design Assets",
      price: 8000,
      mode: "auto",
      kind: "file",
      sku: "AST-SOCIAL-BNDL",
      pid: "p4",
      stock: null,
      needs: "",
      desc: "200 post and story templates.",
      active: true,
    },
    {
      id: "m1",
      name: "Business Logo Design",
      cat: "Services",
      price: 45000,
      mode: "manual",
      kind: "service",
      sku: "SVC-LOGO",
      pid: "p4",
      stock: null,
      needs: "Brief (business name and style)",
      desc: "Custom logo by our design team, ready in about 48 hours.",
      active: true,
    },
    {
      id: "m2",
      name: "Short Video Edit (60s)",
      cat: "Services",
      price: 30000,
      mode: "manual",
      kind: "service",
      sku: "SVC-VIDEO",
      pid: "p4",
      stock: null,
      needs: "Link to your footage",
      desc: "Professional edit with captions. Ready in about 72 hours.",
      active: true,
    },
    {
      id: "m3",
      name: "Website Content Review",
      cat: "Services",
      price: 25000,
      mode: "manual",
      kind: "service",
      sku: "SVC-REVIEW",
      pid: "p4",
      stock: null,
      needs: "Website URL",
      desc: "Written review of copy, structure and SEO basics.",
      active: true,
    },
  ],
  orders: [],
  txns: [],
  audit: [],
};
const U = (id) => DB.users.find((u) => u.id === id),
  P = (id) => DB.products.find((p) => p.id === id),
  PR = (id) => DB.providers.find((p) => p.id === id);

/* ============ domain logic ============ */
function addTxn(u, type, amt, note, t = Date.now(), ref) {
  u.wallet += amt;
  DB.txns.unshift({
    id: rid("TX"),
    uid: u.id,
    type,
    amt,
    bal: u.wallet,
    note,
    t,
    ref: ref || code(2, 5),
  });
}
function logA(msg) {
  DB.audit.unshift({ t: Date.now(), msg });
}
function deliveryFor(p, o) {
  const d = o.detail || "";
  if (p.kind === "data")
    return "Data bundle credited to " + d + ". Provider ref " + code(1, 10);
  if (p.kind === "airtime")
    return "Airtime credited to " + d + ". Provider ref " + code(1, 10);
  if (p.kind === "code")
    return Array.from({ length: o.qty }, () => code(4, 4)).join("\n");
  if (p.kind === "key")
    return (
      Array.from({ length: o.qty }, () => code(5, 5)).join("\n") +
      "\nSent to " +
      d
    );
  if (p.kind === "file")
    return (
      "https://files.aurum.example/" +
      p.sku.toLowerCase() +
      ".zip  (link valid for 24 hours)"
    );
  return "";
}
function placeOrder(u, p, qty, detail, via) {
  qty = Math.max(1, qty | 0);
  const total = p.price * qty;
  if (u.status !== "active")
    return { err: "This account is suspended. Contact support." };
  if (!p.active) return { err: "This product is unavailable." };
  if (p.needs && !String(detail || "").trim())
    return { err: "Enter: " + p.needs.toLowerCase() + "." };
  if (p.stock !== null && p.stock < qty)
    return { err: "Only " + p.stock + " in stock." };
  if (u.wallet < total)
    return {
      err:
        "Wallet balance is " + NGN(u.wallet) + ". You need " + NGN(total) + ".",
      short: total - u.wallet,
    };
  const o = {
    id: rid("ORD"),
    uid: u.id,
    pid: p.id,
    qty,
    total,
    detail: String(detail || "").trim(),
    status: p.mode === "auto" ? "processing" : "pending",
    created: Date.now(),
    updated: Date.now(),
    delivery: "",
    note: "",
    via: via || "web",
    trace: [],
  };
  DB.orders.unshift(o);
  addTxn(u, "purchase", -total, p.name + " ×" + qty, Date.now(), o.id);
  o.trace.push({ t: Date.now(), label: "Wallet debited " + NGN(total) });
  if (p.mode === "auto") callProvider(o);
  else {
    o.trace.push({ t: Date.now(), label: "Queued for manual fulfilment" });
    logA("Manual order " + o.id + " queued");
  }
  return { order: o };
}
function callProvider(o) {
  const p = P(o.pid),
    pr = PR(p.pid),
    u = U(o.uid);
  o.trace.push({
    t: Date.now(),
    label: "POST https://" + pr.host + "/v1/orders",
    json: {
      reference: o.id,
      sku: p.sku,
      quantity: o.qty,
      recipient: o.detail || null,
    },
  });
  setTimeout(() => {
    o.updated = Date.now();
    if (pr.status === "down" || pr.balance < o.total) {
      const why =
        pr.status === "down"
          ? { http: 503, error: "provider_unavailable" }
          : { http: 402, error: "provider_balance_low" };
      o.trace.push({
        t: Date.now(),
        label: "Provider responded " + why.http,
        json: why,
      });
      o.status = "failed";
      addTxn(u, "refund", o.total, "Auto-refund " + o.id, Date.now(), o.id);
      o.trace.push({
        t: Date.now(),
        label: "Wallet refunded " + NGN(o.total) + " automatically",
      });
      logA("Auto-refund " + o.id + " (" + why.error + ")");
    } else {
      if (p.stock !== null) p.stock -= o.qty;
      pr.balance -= Math.round(o.total * 0.93);
      o.delivery = deliveryFor(p, o);
      o.status = "delivered";
      o.trace.push({
        t: Date.now(),
        label: "Provider responded 200",
        json: { status: "success", reference: o.id, delivered: true },
      });
      o.trace.push({ t: Date.now(), label: "Delivered to customer dashboard" });
    }
    refreshLive();
  }, pr.latency + 500);
}
function seedHistory() {
  const custs = ["u1", "u2", "u3"],
    list = DB.products.filter((p) => p.mode === "auto");
  for (let i = 0; i < 34; i++) {
    const u = U(custs[(rnd() * 3) | 0]),
      p = list[(rnd() * list.length) | 0],
      t = Date.now() - rnd() * 6.8 * D,
      qty = p.price < 2000 ? (1 + rnd() * 3) | 0 : 1;
    const o = {
      id: rid("ORD"),
      uid: u.id,
      pid: p.id,
      qty,
      total: p.price * qty,
      detail: p.needs
        ? p.needs.includes("Phone")
          ? "0803" + ((1000000 + rnd() * 8999999) | 0)
          : u.email
        : "",
      status: "delivered",
      created: t,
      updated: t + 9000,
      delivery: "",
      note: "",
      via: rnd() > 0.7 ? "api" : "web",
      trace: [],
    };
    o.delivery = deliveryFor(p, o);
    o.trace = [
      { t, label: "Wallet debited " + NGN(o.total) },
      {
        t: t + 1000,
        label: "Provider responded 200",
        json: { status: "success", reference: o.id },
      },
      { t: t + 9000, label: "Delivered to customer dashboard" },
    ];
    DB.orders.push(o);
    DB.txns.push({
      id: rid("TX"),
      uid: u.id,
      type: "purchase",
      amt: -o.total,
      bal: 0,
      note: p.name + " ×" + qty,
      t,
      ref: o.id,
    });
  }
  [
    ["m1", "u1", 30],
    ["m3", "u2", 8],
  ].forEach(([pid, uid, h], i) => {
    const p = P(pid);
    const o = {
      id: rid("ORD"),
      uid,
      pid,
      qty: 1,
      total: p.price,
      detail: i
        ? "https://example-shop.ng"
        : "Kora Foods — modern, gold on black",
      status: i ? "in_progress" : "pending",
      created: Date.now() - h * H,
      updated: Date.now() - h * H,
      delivery: "",
      note: "",
      via: "web",
      trace: [
        { t: Date.now() - h * H, label: "Wallet debited " + NGN(p.price) },
        { t: Date.now() - h * H, label: "Queued for manual fulfilment" },
      ],
    };
    DB.orders.push(o);
  });
  for (let i = 0; i < 8; i++) {
    const u = U(custs[(rnd() * 3) | 0]),
      t = Date.now() - rnd() * 6.5 * D;
    DB.txns.push({
      id: rid("TX"),
      uid: u.id,
      type: "fund",
      amt: [10000, 20000, 50000][(rnd() * 3) | 0],
      bal: 0,
      note: "Card funding (Paystack)",
      t,
      ref: code(2, 5),
    });
  }
  DB.orders.sort((a, b) => b.created - a.created);
  DB.txns.sort((a, b) => b.t - a.t);
  DB.txns.forEach((x) => (x.bal = U(x.uid).wallet));
  logA("Demo data loaded");
}
seedHistory();

/* simulated REST API (what a reseller's own website would call) */
function fakeApi(key, method, path, body) {
  const u = DB.users.find((x) => x.key && x.key === key);
  if (!u) return { http: 401, body: { error: "invalid_api_key" } };
  if (method === "GET" && path === "/v1/wallet")
    return { http: 200, body: { balance: u.wallet, currency: "NGN" } };
  if (method === "GET" && path === "/v1/products")
    return {
      http: 200,
      body: DB.products
        .filter((p) => p.active)
        .map((p) => ({
          sku: p.sku,
          name: p.name,
          price: p.price,
          delivery: p.mode,
          in_stock: p.stock === null || p.stock > 0,
        })),
    };
  if (method === "POST" && path === "/v1/orders") {
    const p = DB.products.find((x) => x.sku === body.sku);
    if (!p) return { http: 404, body: { error: "unknown_sku" } };
    const r = placeOrder(u, p, body.quantity || 1, body.recipient, "api");
    if (r.err)
      return {
        http: r.short ? 402 : 422,
        body: {
          error: r.short ? "insufficient_balance" : "rejected",
          message: r.err,
        },
      };
    return {
      http: 202,
      body: {
        order_id: r.order.id,
        status: r.order.status,
        total: r.order.total,
        note: "Poll GET /v1/orders/{id} or wait for the webhook.",
      },
    };
  }
  const m = path.match(/^\/v1\/orders\/(.+)$/);
  if (method === "GET" && m) {
    const o = DB.orders.find((x) => x.id === m[1] && x.uid === u.id);
    return o
      ? {
          http: 200,
          body: {
            order_id: o.id,
            status: o.status,
            delivery: o.delivery || null,
          },
        }
      : { http: 404, body: { error: "order_not_found" } };
  }
  return { http: 404, body: { error: "not_found" } };
}

/* ============ UI state ============ */
const S = {
  uid: null,
  route: "store",
  cat: "All",
  q: "",
  tab: "overview",
  atab: "overview",
  ofilter: "all",
  modal: null,
  ptab: {},
};
const me = () => U(S.uid);
function toast(m, e) {
  const d = document.createElement("div");
  if (e) d.className = "e";
  d.textContent = m;
  $("#toast").appendChild(d);
  setTimeout(() => d.remove(), 3800);
}
const badge = (s) => `<span class="b ${s}">${s.replace("_", " ")}</span>`;

/* ============ views ============ */
function header() {
  const u = me();
  return `<div class="ribbon"><div class="wrap"><span><b>Demo build</b> by Calstins Ltd. Sample data only. Nothing here is real money, and a refresh resets everything.</span><span>${u ? "" : 'Skip login: <button class="btn sm" data-act="quick" data-r="account">Customer dashboard</button> <button class="btn sm" data-act="quick" data-r="admin">Admin dashboard</button>'}</span></div></div>
 <header class="top"><div class="wrap"><button class="brand" data-act="go" data-r="store" aria-label="Aurum Digital Hub home"><span class="mark">A</span>Aurum Digital Hub</button><span class="sp"></span>
 ${
   u
     ? `${u.role === "customer" ? `<span class="chip">Wallet <b>${NGN(u.wallet)}</b></span>` : ""}<button class="btn sm" data-act="go" data-r="${u.role === "admin" ? "admin" : "account"}">${u.role === "admin" ? "Admin dashboard" : "My account"}</button><button class="btn sm" data-act="logout">Log out</button>`
     : `<button class="btn sm" data-act="auth" data-m="login">Log in</button><button class="btn gold sm" data-act="auth" data-m="signup">Create account</button>`
 }</div></header>`;
}
function gridHTML() {
  const q = S.q.toLowerCase();
  const list = DB.products.filter(
    (p) =>
      p.active &&
      (S.cat === "All" || p.cat === S.cat) &&
      (!q || (p.name + p.desc).toLowerCase().includes(q)),
  );
  if (!list.length)
    return '<div class="empty">No products match. Try another category or clear the search.</div>';
  return list
    .map((p) => {
      const out = p.stock !== null && p.stock < 1;
      return `<article class="card"><div class="row" style="justify-content:space-between"><span class="tag ${p.mode === "auto" ? "auto" : "man"}">${p.mode === "auto" ? "Instant delivery" : "Made for you · manual"}</span><span class="mut" style="font-size:12px">${out ? "Out of stock" : p.stock !== null && p.stock < 6 ? "Only " + p.stock + " left" : p.cat}</span></div><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p><div class="row" style="justify-content:space-between"><span class="price">${NGN(p.price)}</span><button class="btn gold sm" data-act="buy" data-id="${p.id}" ${out ? "disabled" : ""}>Buy now</button></div></article>`;
    })
    .join("");
}
function store() {
  const cats = [
    "All",
    ...new Set(DB.products.filter((p) => p.active).map((p) => p.cat)),
  ];
  return `<section class="hero"><div class="wrap"><div><h1>Digital goods, delivered <em>the moment you pay.</em></h1><p class="lead">Data, gift cards, software licences and design assets, paid from your wallet and delivered automatically. Services made by hand arrive with live status updates.</p><div class="row"><a class="btn gold" href="#store" data-act="scroll">Browse the catalogue</a><button class="btn" data-act="quick" data-r="account">Open customer dashboard</button><button class="btn" data-act="quick" data-r="admin">Open admin dashboard</button></div>
 <div class="trust"><span><b>~2 sec</b>typical auto-delivery</span><span><b>24/7</b>wallet and API access</span><span><b>Auto-refund</b>if a provider fails</span></div></div>
 <div class="term" aria-label="Simulated live delivery"><div class="bar"><span>Live delivery · simulated</span><span id="tt">0.0s</span></div><pre id="term"></pre></div></div></section>
 <section class="sec" id="cat"><div class="wrap"><h2>Catalogue</h2><p class="sub">Everything here is sample stock for the demo. The real catalogue is whatever you decide to sell.</p>
 <div class="tools"><input id="q" type="search" placeholder="Search products" value="${esc(S.q)}" aria-label="Search products">${cats.map((c) => `<button class="pill ${S.cat === c ? "on" : ""}" data-act="cat" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div><div class="grid" id="grid">${gridHTML()}</div></div></section>
 <section class="sec"><div class="wrap"><h2>How an order works</h2><p class="sub">Two fulfilment paths, one wallet.</p><div class="how"><div class="card"><b>1. Fund your wallet</b><p>Card, USSD or bank transfer. Balance updates the second the payment gateway confirms.</p></div><div class="card"><b>2a. Automated products</b><p>Your order is sent to the supplier API. The code, key or top-up lands in your dashboard in seconds. If the supplier fails, you are refunded automatically.</p></div><div class="card"><b>2b. Manual products</b><p>Services go to our team. You see each status change, and the finished work appears in your order.</p></div></div></div></section>`;
}
function acctNav(items, cur, act) {
  return `<nav class="side" aria-label="Sections">${items.map((i) => (i === "-" ? '<span class="lbl"></span>' : `<button class="${cur === i[0] ? "on" : ""}" data-act="${act}" data-t="${i[0]}">${i[1]}</button>`)).join("")}</nav>`;
}
function ordersTable(list, admin) {
  if (!list.length)
    return '<div class="empty">No orders yet. Buy something from the catalogue.</div>';
  return `<div class="tw"><table><thead><tr><th>Order</th>${admin ? "<th>Customer</th>" : ""}<th>Product</th><th>Total</th><th>Status</th><th>Placed</th></tr></thead><tbody>${list
    .map((o) => {
      const p = P(o.pid);
      return `<tr class="click" data-act="order" data-id="${o.id}"><td>${o.id}${o.via === "api" ? ' <span class="tag">API</span>' : ""}</td>${admin ? `<td>${esc(U(o.uid).name)}</td>` : ""}<td>${esc(p.name)}${o.qty > 1 ? " ×" + o.qty : ""}</td><td>${NGN(o.total)}</td><td>${badge(o.status)}</td><td class="mut">${fmt(o.created)}</td></tr>`;
    })
    .join("")}</tbody></table></div>`;
}
function ledger(list, admin) {
  if (!list.length) return '<div class="empty">No wallet activity yet.</div>';
  return `<div class="tw"><table><thead><tr><th>Date</th>${admin ? "<th>Customer</th>" : ""}<th>Type</th><th>Detail</th><th>Amount</th><th>Balance</th></tr></thead><tbody>${list.map((x) => `<tr><td class="mut">${fmt(x.t)}</td>${admin ? `<td>${esc(U(x.uid).name)}</td>` : ""}<td>${x.type}</td><td>${esc(x.note)}</td><td class="${x.amt >= 0 ? "pos" : "neg"}">${x.amt >= 0 ? "+" : ""}${NGN(x.amt)}</td><td>${NGN(x.bal)}</td></tr>`).join("")}</tbody></table></div>`;
}
function account() {
  const u = me(),
    mine = DB.orders.filter((o) => o.uid === u.id),
    tx = DB.txns.filter((x) => x.uid === u.id);
  const nav = acctNav(
    [
      ["overview", "Overview"],
      ["orders", "My orders"],
      ["wallet", "Wallet"],
      ["api", "Developer API"],
    ],
    S.tab,
    "tab",
  );
  let body = "";
  const wal = `<div class="wallet"><div><small class="mut">Wallet balance</small><b>${NGN(u.wallet)}</b></div><button class="btn gold" data-act="fund">Fund wallet</button></div>`;
  if (S.tab === "overview") {
    body =
      wal +
      `<div class="kpis"><div class="kpi"><small>Orders</small><b>${mine.length}</b></div><div class="kpi"><small>Total spent</small><b>${NGN(mine.filter((o) => o.status !== "failed" && o.status !== "refunded").reduce((a, o) => a + o.total, 0))}</b></div><div class="kpi"><small>In progress</small><b>${mine.filter((o) => ["pending", "processing", "in_progress"].includes(o.status)).length}</b></div></div><div class="panel"><h3>Recent orders</h3>${ordersTable(mine.slice(0, 6))}</div>`;
  } else if (S.tab === "orders")
    body = `<div class="panel"><h3>My orders</h3>${ordersTable(mine)}</div>`;
  else if (S.tab === "wallet")
    body =
      wal +
      `<div class="panel"><h3>Wallet history</h3>${ledger(tx.slice(0, 40))}</div>`;
  else body = apiTab(u);
  return `<div class="wrap"><div class="dash">${nav}<main>${body}</main></div></div>`;
}
function apiTab(u) {
  const t = S.ptab;
  return `<div class="panel"><h3>Developer API</h3><p class="mut" style="margin-top:0">Resellers connect their own website or app to this store. Every call is authenticated with a secret key and billed against the wallet.</p>
 <div class="fld"><label>Your API key (demo)</label><input readonly value="${esc(u.key)}"></div>
 <pre class="pv">curl -X POST https://api.aurum.example/v1/orders \\
  -H "Authorization: Bearer ${esc(u.key)}" \\
  -d '{"sku":"DATA-1GB-30D","quantity":1,"recipient":"08031234567"}'</pre></div>
 <div class="panel"><h3>Try it</h3><p class="mut" style="margin-top:0">This runs against the demo data in this page. Placing an order here really debits the demo wallet and appears in My orders.</p>
 <form data-form="api"><div class="fld"><label>Endpoint</label><select name="ep"><option value="GET /v1/wallet">GET /v1/wallet</option><option value="GET /v1/products">GET /v1/products</option><option value="POST /v1/orders" selected>POST /v1/orders</option><option value="GET /v1/orders/{id}">GET /v1/orders/{id}</option></select></div>
 <div class="fld"><label>Body or order id</label><textarea name="body" rows="4">{"sku":"DATA-1GB-30D","quantity":1,"recipient":"08031234567"}</textarea></div><button class="btn gold">Send request</button></form>
 <pre class="pv" id="apiout" style="margin-top:12px">${esc(t.out || "Response appears here.")}</pre></div>`;
}
function adminKPIs() {
  const wk = Date.now() - 7 * D,
    ok = DB.orders.filter((o) => o.status === "delivered" && o.created > wk);
  const rev = ok.reduce((a, o) => a + o.total, 0);
  return `<div class="kpis"><div class="kpi g"><small>Revenue, 7 days</small><b>${NGN(rev)}</b></div><div class="kpi"><small>Delivered orders, 7 days</small><b>${ok.length}</b></div><div class="kpi"><small>Manual orders waiting</small><b>${DB.orders.filter((o) => o.mode === "manual" || P(o.pid).mode === "manual").filter((o) => ["pending", "in_progress"].includes(o.status)).length}</b></div><div class="kpi"><small>Customer wallet balances</small><b>${NGN(DB.users.filter((u) => u.role === "customer").reduce((a, u) => a + u.wallet, 0))}</b></div></div>`;
}
function chart() {
  const days = [...Array(7)].map((_, i) => {
    const s = new Date();
    s.setHours(0, 0, 0, 0);
    return new Date(+s - (6 - i) * D);
  });
  const vals = days.map((d) =>
    DB.orders
      .filter(
        (o) =>
          o.status === "delivered" && o.created >= +d && o.created < +d + D,
      )
      .reduce((a, o) => a + o.total, 0),
  );
  const mx = Math.max(...vals, 1);
  return `<div class="bars" role="img" aria-label="Daily revenue, last 7 days">${vals.map((v, i) => `<div><span>${v ? Math.round(v / 1000) + "k" : ""}</span><i style="height:${Math.max(3, (v / mx) * 100)}%"></i><span>${days[i].toLocaleDateString("en-GB", { weekday: "short" })}</span></div>`).join("")}</div>`;
}
function admin() {
  const nav = acctNav(
    [
      ["overview", "Overview"],
      ["orders", "Orders"],
      ["products", "Products"],
      ["customers", "Customers"],
      "-",
      ["providers", "API providers"],
      ["payments", "Payment methods"],
      ["ledger", "Wallet ledger"],
      ["audit", "Activity log"],
    ],
    S.atab,
    "atab",
  );
  let b = "";
  const t = S.atab;
  if (t === "overview") {
    const alerts = [];
    DB.providers.forEach((p) => {
      if (p.status === "down")
        alerts.push(p.name + " is down. Auto orders will fail and refund.");
      else if (p.id !== "p4" && p.balance < 100000)
        alerts.push(
          p.name +
            " balance is low (" +
            NGN(p.balance) +
            "). Top up before it blocks orders.",
        );
    });
    const pend = DB.orders.filter((o) =>
      ["pending", "in_progress"].includes(o.status),
    ).length;
    if (pend) alerts.push(pend + " manual order(s) need fulfilment.");
    b =
      adminKPIs() +
      `<div class="two"><div class="panel"><h3>Revenue by day</h3>${chart()}</div><div class="panel"><h3>Needs attention</h3>${alerts.length ? alerts.map((a) => `<p style="margin:0 0 10px">⚠ ${esc(a)}</p>`).join("") : '<div class="empty">Nothing needs attention.</div>'}</div></div><div class="panel"><h3>Latest orders</h3>${ordersTable(DB.orders.slice(0, 8), true)}</div>`;
  } else if (t === "orders") {
    const f = S.ofilter,
      list = DB.orders.filter((o) => f === "all" || o.status === f);
    b = `<div class="panel"><div class="row" style="justify-content:space-between;margin-bottom:12px"><h3 style="margin:0">All orders</h3><select data-sel="ofilter" aria-label="Filter by status" class="chip">${["all", "pending", "in_progress", "processing", "delivered", "failed", "refunded"].map((s) => `<option value="${s}" ${f === s ? "selected" : ""}>${s.replace("_", " ")}</option>`).join("")}</select></div>${ordersTable(list, true)}</div>`;
  } else if (t === "products") {
    b = `<div class="panel"><div class="row" style="justify-content:space-between;margin-bottom:12px"><h3 style="margin:0">Products</h3><button class="btn gold sm" data-act="pedit" data-id="">Add product</button></div><div class="tw"><table><thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Delivery</th><th>Provider</th><th>Stock</th><th>Status</th><th></th></tr></thead><tbody>${DB.products.map((p) => `<tr><td>${esc(p.name)}</td><td>${esc(p.cat)}</td><td>${NGN(p.price)}</td><td><span class="tag ${p.mode === "auto" ? "auto" : "man"}">${p.mode}</span></td><td>${esc(PR(p.pid).name)}</td><td>${p.stock === null ? "∞" : p.stock}</td><td><span class="b ${p.active ? "active" : "suspended"}">${p.active ? "visible" : "hidden"}</span></td><td><button class="btn sm" data-act="pedit" data-id="${p.id}">Edit</button></td></tr>`).join("")}</tbody></table></div></div>`;
  } else if (t === "customers") {
    b = `<div class="panel"><h3>Customers</h3><div class="tw"><table><thead><tr><th>Name</th><th>Email</th><th>Wallet</th><th>Orders</th><th>Status</th><th></th></tr></thead><tbody>${DB.users
      .filter((u) => u.role === "customer")
      .map(
        (u) =>
          `<tr><td>${esc(u.name)}</td><td class="mut">${esc(u.email)}</td><td>${NGN(u.wallet)}</td><td>${DB.orders.filter((o) => o.uid === u.id).length}</td><td>${badge(u.status)}</td><td class="row"><button class="btn sm" data-act="adjust" data-id="${u.id}">Adjust wallet</button><button class="btn sm" data-act="suspend" data-id="${u.id}">${u.status === "active" ? "Suspend" : "Reactivate"}</button></td></tr>`,
      )
      .join("")}</tbody></table></div></div>`;
  } else if (t === "providers") {
    b = `<div class="panel"><h3>Supplier APIs</h3><p class="mut" style="margin-top:0">Each product is wired to a supplier. Switch one to “down” to watch auto-orders fail and refund customers on their own.</p><div class="grid">${DB.providers.map((p) => `<div class="card"><div class="row" style="justify-content:space-between"><h3>${esc(p.name)}</h3>${badge(p.status)}</div><p>${esc(p.kind)}<br><span class="mut">${esc(p.host)} · ~${p.latency}ms</span></p><div class="price">${p.id === "p4" ? "Internal" : NGN(p.balance)}</div><div class="row"><button class="btn sm" data-act="ptoggle" data-id="${p.id}">${p.status === "up" ? "Simulate outage" : "Restore"}</button>${p.id !== "p4" ? `<button class="btn sm" data-act="ptop" data-id="${p.id}">Top up ₦100,000</button>` : ""}</div></div>`).join("")}</div></div>`;
  } else if (t === "payments") {
    b = `<div class="panel"><h3>Wallet funding methods</h3><p class="mut" style="margin-top:0">Turn methods on or off. Customers only see enabled ones when funding.</p>${DB.gateways.map((g) => `<label class="opt ${g.on ? "on" : ""}"><input type="checkbox" data-chk="${g.id}" ${g.on ? "checked" : ""}><span style="flex:1"><b>${esc(g.name)}</b><br><span class="mut">${esc(g.sub)}</span></span><span class="mut">Fee: ${esc(g.fee)}</span></label>`).join("")}</div>`;
  } else if (t === "ledger")
    b = `<div class="panel"><h3>Wallet ledger</h3>${ledger(DB.txns.slice(0, 80), true)}</div>`;
  else
    b = `<div class="panel"><h3>Activity log</h3>${DB.audit
      .slice(0, 60)
      .map(
        (a) =>
          `<p style="margin:0 0 8px"><span class="mut">${fmt(a.t)}</span> &nbsp;${esc(a.msg)}</p>`,
      )
      .join("")}</div>`;
  return `<div class="wrap"><div class="dash">${nav}<main>${b}</main></div></div>`;
}
const footer = () =>
  `<footer class="ft"><div class="wrap">Aurum Digital Hub is a demo brand used to show a marketplace build. Prototype by Calstins Ltd, Abuja. The live system adds a real database, real payments and real supplier APIs.</div></footer>`;

function render() {
  if (S.route === "account" && !me()) S.route = "store";
  if (S.route === "admin" && (!me() || me().role !== "admin"))
    S.route = "store";
  $("#app").innerHTML =
    header() +
    (S.route === "store"
      ? store()
      : S.route === "account"
        ? account()
        : admin()) +
    footer();
  if (S.route === "store") startTerm();
}
function refreshLive() {
  render();
  if (S.modal && S.modal.t === "order") renderModal();
}

/* hero terminal */
let tmr;
function startTerm() {
  clearInterval(tmr);
  const el = $("#term");
  if (!el) return;
  const L = [
    '<span class="m">// customer pays from wallet</span>',
    '<span class="k">POST</span> /v1/orders',
    '{ "sku": "DATA-5GB-30D", "recipient": "0803•••4821" }',
    "",
    '<span class="m">wallet</span>   ₦1,450 debited',
    '<span class="m">supplier</span> request sent',
    '<span class="m">supplier</span> 200 OK',
    "",
    '<span class="g">✓ Delivered</span> data credited · receipt in dashboard',
  ];
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let i = 0,
    t0 = Date.now();
  if (still) {
    el.innerHTML = L.join("\n");
    $("#tt").textContent = "1.8s";
    return;
  }
  const step = () => {
    if (!$("#term")) {
      clearInterval(tmr);
      return;
    }
    i++;
    if (i > L.length + 4) {
      i = 0;
      t0 = Date.now();
    }
    $("#term").innerHTML = L.slice(0, Math.min(i, L.length)).join("\n");
    $("#tt").textContent = ((Date.now() - t0) / 1000).toFixed(1) + "s";
  };
  step();
  tmr = setInterval(step, 420);
}

/* ============ modals ============ */
function showModal(m) {
  S.modal = m;
  renderModal();
}
function closeModal() {
  S.modal = null;
  $("#modal").innerHTML = "";
}
function renderModal() {
  const m = S.modal;
  if (!m) {
    $("#modal").innerHTML = "";
    return;
  }
  let h = "";
  if (m.t === "auth")
    h = `<h3>${m.m === "login" ? "Log in" : "Create your account"}</h3><p class="mut" style="margin:0">${m.m === "login" ? "Use a demo login below, or your own if you signed up." : "New accounts start with a ₦5,000 demo balance."}</p><form data-form="auth" data-m="${m.m}">${m.m === "signup" ? '<div class="fld"><label for="n">Full name</label><input id="n" name="name" required autocomplete="name"></div>' : ""}<div class="fld"><label for="e">Email</label><input id="e" name="email" type="email" required autocomplete="email" value="${esc(m.email || "")}"></div><div class="fld"><label for="pw">Password</label><input id="pw" name="pw" type="password" required minlength="6" value="${esc(m.pw || "")}"></div>${m.err ? `<p class="neg" role="alert" style="margin:0">${esc(m.err)}</p>` : ""}<div class="row"><button class="btn gold">${m.m === "login" ? "Log in" : "Create account"}</button><button type="button" class="btn" data-act="close">Cancel</button><button type="button" class="btn sm" data-act="auth" data-m="${m.m === "login" ? "signup" : "login"}">${m.m === "login" ? "Need an account?" : "Have an account?"}</button></div></form>${m.m === "login" ? `<div class="demo"><button class="btn" data-act="fill" data-e="amaka@demo.com" data-p="Demo@123">Demo customer</button><button class="btn" data-act="fill" data-e="admin@demo.com" data-p="Admin@123">Demo admin</button></div>` : ""}`;
  else if (m.t === "buy") {
    const p = P(m.id),
      u = me(),
      tot = p.price * (m.qty || 1);
    h = `<h3>${esc(p.name)}</h3><p class="mut" style="margin:0">${esc(p.desc)}</p><span class="tag ${p.mode === "auto" ? "auto" : "man"}" style="margin-top:10px">${p.mode === "auto" ? "Delivered instantly by API" : "Fulfilled by our team"}</span><form data-form="buy">${p.needs ? `<div class="fld"><label for="d">${esc(p.needs)}</label><input id="d" name="detail" required value="${esc(m.detail || "")}"></div>` : ""}<div class="fld"><label for="qq">Quantity</label><input id="qq" name="qty" type="number" min="1" max="10" value="${m.qty || 1}"></div><p style="margin:0">Total <b class="price" id="tot">${NGN(tot)}</b> · wallet <b>${NGN(u.wallet)}</b></p>${m.err ? `<p class="neg" role="alert">${esc(m.err)}</p>` : ""}<div class="row" style="margin-top:14px"><button class="btn gold">Pay from wallet</button>${m.short ? '<button type="button" class="btn" data-act="fund">Fund wallet</button>' : ""}<button type="button" class="btn" data-act="close">Cancel</button></div></form>`;
  } else if (m.t === "fund") {
    const on = DB.gateways.filter((g) => g.on);
    if (m.stage === "wait")
      h = `<h3>Confirming payment</h3><div class="spin"></div><p class="mut" style="text-align:center">Waiting for the gateway webhook…</p>`;
    else if (m.stage === "done")
      h = `<h3>Wallet funded</h3><div class="dlv">${NGN(m.amt)} added · ref ${m.ref}</div><p class="mut">The gateway confirmed the payment and the wallet updated on its own. Nothing to approve.</p><button class="btn gold" data-act="close">Done</button>`;
    else
      h = `<h3>Fund wallet</h3><p class="mut" style="margin:0">Demo only. No real payment is taken.</p><form data-form="fund"><div class="fld"><label for="am">Amount (₦)</label><input id="am" name="amt" type="number" min="500" step="100" value="${m.amt || 20000}" required></div><div class="row" style="margin-bottom:8px">${[5000, 20000, 50000, 100000].map((a) => `<button type="button" class="pill" data-act="amt" data-a="${a}">${NGN(a)}</button>`).join("")}</div>${on.length ? on.map((g, i) => `<label class="opt ${i ? "" : "on"}"><input type="radio" name="gw" value="${g.id}" ${i ? "" : "checked"}><span style="flex:1"><b>${esc(g.name)}</b><br><span class="mut">${esc(g.sub)}</span></span><span class="mut">${esc(g.fee)}</span></label>`).join("") : '<p class="neg">No funding methods are enabled right now.</p>'}<div class="row"><button class="btn gold" ${on.length ? "" : "disabled"}>Pay now</button><button type="button" class="btn" data-act="close">Cancel</button></div></form>`;
  } else if (m.t === "order") {
    const o = DB.orders.find((x) => x.id === m.id),
      p = P(o.pid),
      isA = me() && me().role === "admin",
      manual = p.mode === "manual";
    const st = o.status,
      done = st === "delivered",
      bad = st === "failed" || st === "refunded";
    const steps = [
      ["Order placed and wallet debited", true],
      [
        manual ? "Team picks up your order" : "Request sent to supplier API",
        manual
          ? ["in_progress", "delivered"].includes(st)
          : !["pending"].includes(st) && !(st === "processing" && false),
      ],
      [bad ? "Refunded to wallet" : "Delivered", done || bad],
    ];
    h = `<h3>${o.id}</h3><p class="mut" style="margin:0">${esc(p.name)}${o.qty > 1 ? " ×" + o.qty : ""} · ${NGN(o.total)} · ${fmt(o.created)}${isA ? " · " + esc(U(o.uid).name) : ""}</p><div style="margin-top:10px">${badge(st)}</div>
  <ul class="steps">${steps.map(([l, d], i) => `<li class="${d ? "d" : (i === 1 || i === 2) && !bad ? "w" : ""}"><i>${d ? "✓" : ""}</i>${esc(l)}</li>`).join("")}</ul>
  ${o.detail ? `<p class="mut" style="margin:0 0 8px">${esc(p.needs || "Details")}: <span style="color:var(--ink)">${esc(o.detail)}</span></p>` : ""}
  ${o.delivery ? `<div class="mut" style="font-size:13px">Delivered item</div><div class="dlv" style="white-space:pre-wrap">${esc(o.delivery)}</div><button class="btn sm" data-act="copy" data-id="${o.id}">Copy</button>` : ""}
  ${o.note ? `<p><span class="mut">Note from team:</span> ${esc(o.note)}</p>` : ""}
  ${st === "processing" ? '<div class="spin"></div><p class="mut" style="text-align:center;margin:0">Waiting for the supplier…</p>' : ""}
  <details style="margin-top:14px"><summary class="mut" style="cursor:pointer">${isA ? "API trace" : "Delivery log"}</summary><pre class="pv" style="margin-top:8px">${o.trace
    .map(
      (x) =>
        fmt(x.t) +
        "  " +
        x.label +
        (x.json ? "\n" + JSON.stringify(x.json, null, 2) : ""),
    )
    .map(esc)
    .join("\n")}</pre></details>
  ${isA ? `<form data-form="fulfil" data-id="${o.id}" style="margin-top:14px;border-top:1px solid var(--line);padding-top:6px">${manual && ["pending", "in_progress"].includes(st) ? `<div class="fld"><label>Update status</label><select name="status"><option value="in_progress">In progress</option><option value="delivered">Delivered</option></select></div><div class="fld"><label>Note or deliverable link for the customer</label><textarea name="note" rows="2"></textarea></div><button class="btn gold">Save update</button> ` : ""}${["delivered", "pending", "in_progress"].includes(st) ? `<button type="button" class="btn bad" data-act="refund" data-id="${o.id}">Refund to wallet</button>` : ""}</form>` : ""}
  <div class="row" style="margin-top:14px"><button class="btn" data-act="close">Close</button></div>`;
  } else if (m.t === "pedit") {
    const p = m.id
      ? P(m.id)
      : {
          name: "",
          cat: "Data & Airtime",
          price: 1000,
          mode: "auto",
          kind: "code",
          pid: "p1",
          stock: 10,
          needs: "",
          desc: "",
          active: true,
        };
    h = `<h3>${m.id ? "Edit product" : "Add product"}</h3><form data-form="pedit" data-id="${m.id || ""}"><div class="fld"><label>Name</label><input name="name" required value="${esc(p.name)}"></div><div class="fld"><label>Category</label><input name="cat" required value="${esc(p.cat)}" list="cats"><datalist id="cats">${[...new Set(DB.products.map((x) => x.cat))].map((c) => `<option>${esc(c)}`).join("")}</datalist></div><div class="fld"><label>Price (₦)</label><input name="price" type="number" min="1" required value="${p.price}"></div><div class="fld"><label>Delivery</label><select name="mode"><option value="auto" ${p.mode === "auto" ? "selected" : ""}>Automatic (supplier API)</option><option value="manual" ${p.mode === "manual" ? "selected" : ""}>Manual (admin fulfils)</option></select></div><div class="fld"><label>Supplier</label><select name="pid">${DB.providers.map((x) => `<option value="${x.id}" ${p.pid === x.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select></div><div class="fld"><label>Stock (leave blank for unlimited)</label><input name="stock" type="number" min="0" value="${p.stock === null ? "" : p.stock}"></div><div class="fld"><label>Ask the buyer for</label><input name="needs" value="${esc(p.needs)}" placeholder="e.g. Phone number"></div><div class="fld"><label>Description</label><textarea name="desc" rows="2">${esc(p.desc)}</textarea></div><label class="opt"><input type="checkbox" name="active" ${p.active ? "checked" : ""}> Visible in store</label><div class="row"><button class="btn gold">Save product</button><button type="button" class="btn" data-act="close">Cancel</button></div></form>`;
  } else if (m.t === "adjust") {
    const u = U(m.id);
    h = `<h3>Adjust wallet</h3><p class="mut" style="margin:0">${esc(u.name)} · balance ${NGN(u.wallet)}</p><form data-form="adjust" data-id="${u.id}"><div class="fld"><label>Amount (₦). Use a minus sign to debit</label><input name="amt" type="number" required></div><div class="fld"><label>Reason (saved in the ledger)</label><input name="note" required value="Manual adjustment"></div><div class="row"><button class="btn gold">Apply</button><button type="button" class="btn" data-act="close">Cancel</button></div></form>`;
  }
  $("#modal").innerHTML =
    `<div class="ov" data-act="ovclose"><div class="md ${m.t === "order" ? "wide" : ""}" role="dialog" aria-modal="true">${h}</div></div>`;
  const f = $("#modal input:not([readonly]),#modal select");
  if (f && !["order", "fund"].includes(m.t)) f.focus();
}

/* ============ events ============ */
const A = {
  quick: (d) => {
    const u = DB.users.find(
      (x) =>
        x.email === (d.r === "admin" ? "admin@demo.com" : "amaka@demo.com"),
    );
    S.uid = u.id;
    S.route = d.r;
    S.tab = "overview";
    S.atab = "overview";
    scrollTo(0, 0);
    render();
    toast("Signed in as the demo " + (d.r === "admin" ? "admin" : "customer"));
  },
  go: (d) => {
    if (d.r === "account" || d.r === "admin") {
      if (!me()) return A.auth({ m: "login" });
    }
    S.route = d.r;
    scrollTo(0, 0);
    render();
  },
  scroll: (d, e) => {
    e.preventDefault();
    $("#cat").scrollIntoView({ behavior: "smooth" });
  },
  auth: (d) => showModal({ t: "auth", m: d.m }),
  fill: (d) => showModal({ t: "auth", m: "login", email: d.e, pw: d.p }),
  logout: () => {
    S.uid = null;
    S.route = "store";
    S.tab = "overview";
    S.atab = "overview";
    closeModal();
    render();
    toast("Logged out");
  },
  close: closeModal,
  ovclose: (d, e) => {
    if (e.target.classList.contains("ov")) closeModal();
  },
  cat: (d) => {
    S.cat = d.c;
    render();
    $("#cat").scrollIntoView();
  },
  buy: (d) => {
    if (!me()) return showModal({ t: "auth", m: "login" });
    if (me().role === "admin")
      return toast("Log in as a customer to buy. Admins manage the store.", 1);
    showModal({ t: "buy", id: d.id, qty: 1 });
  },
  tab: (d) => {
    S.tab = d.t;
    render();
  },
  atab: (d) => {
    S.atab = d.t;
    render();
  },
  order: (d) => showModal({ t: "order", id: d.id }),
  fund: () => showModal({ t: "fund", stage: "form" }),
  amt: (d) => {
    const i = $("#am");
    if (i) i.value = d.a;
  },
  copy: (d) => {
    try {
      navigator.clipboard.writeText(
        DB.orders.find((o) => o.id === d.id).delivery,
      );
      toast("Copied");
    } catch (x) {
      toast("Select the text and copy it manually.", 1);
    }
  },
  pedit: (d) => showModal({ t: "pedit", id: d.id }),
  adjust: (d) => showModal({ t: "adjust", id: d.id }),
  suspend: (d) => {
    const u = U(d.id);
    u.status = u.status === "active" ? "suspended" : "active";
    logA(u.name + " set to " + u.status);
    render();
    toast(u.name + " is now " + u.status);
  },
  ptoggle: (d) => {
    const p = PR(d.id);
    p.status = p.status === "up" ? "down" : "up";
    logA(p.name + " marked " + p.status);
    render();
    toast(
      p.name +
        " is " +
        p.status +
        (p.status === "down" ? ". New auto orders will refund." : ""),
    );
  },
  ptop: (d) => {
    const p = PR(d.id);
    p.balance += 100000;
    logA("Topped up " + p.name + " by ₦100,000");
    render();
    toast("Provider balance topped up");
  },
  refund: (d) => {
    const o = DB.orders.find((x) => x.id === d.id);
    if (["refunded", "failed"].includes(o.status)) return;
    const u = U(o.uid);
    addTxn(u, "refund", o.total, "Refund " + o.id, Date.now(), o.id);
    o.status = "refunded";
    o.updated = Date.now();
    o.trace.push({
      t: Date.now(),
      label: "Refunded " + NGN(o.total) + " to wallet by admin",
    });
    logA("Refunded " + o.id);
    render();
    renderModal();
    toast("Refunded " + NGN(o.total));
  },
};
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-act]");
  if (!a) return;
  const f = A[a.dataset.act];
  if (f) {
    if (a.tagName === "A" && a.dataset.act !== "scroll") e.preventDefault();
    f(a.dataset, e);
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "q") {
    S.q = e.target.value;
    $("#grid").innerHTML = gridHTML();
  }
  if (e.target.name === "qty" && S.modal && S.modal.t === "buy") {
    const p = P(S.modal.id);
    $("#tot").textContent = NGN(p.price * Math.max(1, +e.target.value || 1));
  }
});
document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.dataset.sel === "ofilter") {
    S.ofilter = t.value;
    render();
  }
  if (t.dataset.chk) {
    const g = DB.gateways.find((x) => x.id === t.dataset.chk);
    g.on = t.checked;
    logA(g.name + (g.on ? " enabled" : " disabled"));
    render();
    toast(g.name + (g.on ? " is on" : " is off"));
  }
  if (t.name === "gw") {
    document
      .querySelectorAll("#modal .opt")
      .forEach((l) => l.classList.toggle("on", l.contains(t)));
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && S.modal) closeModal();
});
document.addEventListener("submit", (e) => {
  const f = e.target;
  if (!f.dataset.form) return;
  e.preventDefault();
  const v = Object.fromEntries(new FormData(f));
  const k = f.dataset.form;
  if (k === "auth") {
    const m = f.dataset.m,
      em = v.email.trim().toLowerCase();
    if (m === "login") {
      const u = DB.users.find((x) => x.email === em && x.pw === v.pw);
      if (!u)
        return showModal({
          t: "auth",
          m,
          email: v.email,
          err: "Email or password is wrong. Use a demo login below.",
        });
      S.uid = u.id;
      S.route = u.role === "admin" ? "admin" : "store";
      closeModal();
      render();
      toast("Welcome, " + u.name.split(" ")[0]);
    } else {
      if (DB.users.some((x) => x.email === em))
        return showModal({
          t: "auth",
          m,
          email: v.email,
          err: "That email already has an account. Log in instead.",
        });
      const u = {
        id: rid("u"),
        name: v.name.trim(),
        email: em,
        pw: v.pw,
        role: "customer",
        wallet: 0,
        status: "active",
        key: "ak_live_demo_" + code(1, 10).toLowerCase(),
        joined: Date.now(),
      };
      DB.users.push(u);
      addTxn(u, "fund", 5000, "Welcome demo credit");
      S.uid = u.id;
      S.route = "account";
      closeModal();
      render();
      toast("Account created with a ₦5,000 demo balance");
    }
  } else if (k === "buy") {
    const m = S.modal,
      p = P(m.id),
      r = placeOrder(me(), p, +v.qty, v.detail);
    if (r.err)
      return showModal({
        ...m,
        qty: +v.qty,
        detail: v.detail || "",
        err: r.err,
        short: r.short,
      });
    S.route = "account";
    S.tab = "orders";
    render();
    showModal({ t: "order", id: r.order.id });
    toast(
      p.mode === "auto"
        ? "Order sent to the supplier API"
        : "Order received. Our team will start soon.",
    );
  } else if (k === "fund") {
    const amt = Math.round(+v.amt);
    if (!(amt >= 500)) return;
    const gw = DB.gateways.find((g) => g.id === v.gw) || { name: "Card" };
    showModal({ t: "fund", stage: "wait" });
    setTimeout(() => {
      const u = me(),
        ref = code(2, 5);
      addTxn(u, "fund", amt, gw.name + " funding", Date.now(), ref);
      logA(u.name + " funded " + NGN(amt));
      render();
      showModal({ t: "fund", stage: "done", amt, ref });
    }, 1400);
  } else if (k === "api") {
    const [method, path0] = v.ep.split(" ");
    let path = path0,
      body = {};
    try {
      if (method === "POST") body = JSON.parse(v.body || "{}");
    } catch (x) {
      S.ptab.out = "Request body is not valid JSON.";
      return render();
    }
    if (path === "/v1/orders/{id}")
      path = "/v1/orders/" + (v.body || "").trim();
    const r = fakeApi(me().key, method, path, body);
    S.ptab.out =
      method +
      " " +
      path +
      "\n\nHTTP " +
      r.http +
      "\n" +
      JSON.stringify(r.body, null, 2);
    render();
  } else if (k === "fulfil") {
    const o = DB.orders.find((x) => x.id === f.dataset.id);
    o.status = v.status;
    o.updated = Date.now();
    if (v.note) {
      o.note = v.note;
      if (v.status === "delivered") o.delivery = v.note;
    }
    o.trace.push({
      t: Date.now(),
      label: "Admin set status to " + v.status.replace("_", " "),
    });
    logA(o.id + " → " + v.status);
    render();
    renderModal();
    toast("Customer sees the update straight away");
  } else if (k === "pedit") {
    const id = f.dataset.id,
      p = id ? P(id) : { id: rid("p"), kind: "code", sku: "SKU-" + code(1, 6) };
    Object.assign(p, {
      name: v.name.trim(),
      cat: v.cat.trim(),
      price: +v.price,
      mode: v.mode,
      pid: v.pid,
      stock: v.stock === "" ? null : +v.stock,
      needs: v.needs.trim(),
      desc: v.desc.trim(),
      active: !!v.active,
    });
    if (p.mode === "manual") p.kind = "service";
    if (!id) DB.products.push(p);
    logA((id ? "Edited " : "Added ") + p.name);
    closeModal();
    render();
    toast("Product saved");
  } else if (k === "adjust") {
    const u = U(f.dataset.id),
      a = Math.round(+v.amt);
    if (!a) return;
    addTxn(u, "adjust", a, v.note, Date.now());
    logA("Wallet adjusted for " + u.name + ": " + NGN(a));
    closeModal();
    render();
    toast("Wallet updated");
  }
});
addEventListener("hashchange", () => {});
render();
