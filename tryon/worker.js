/* RW TRY-ON backend v10 (Cloudflare Worker, free Workers AI allowance)
 * GET  /try        the standalone try-on page (one instant HTML file with the product data and page code inside)
 * GET  /img        same-origin copy of a store product image, for the standalone page
 * GET  /order-items  cart lines for the pieces chosen on the standalone page, built from the store's own product data
 * POST /tryon      multipart: person, top?, bottom?, face? (images under 512px), view=front, want3d=1
 *                  or view=a0..a315 for one 360-spin frame made from the front result
 * GET  /app.js     page code with the product list and first categories already inside (one request, cached)
 * GET  /boot.json  the same product data alone
 * GET  /cat/<key>  products of one category (name, price, sizes, stock), cached about thirty minutes
 * Photos are processed in memory only. Nothing is stored.
 * Bindings: AI (Workers AI) · RL (KV: daily limits and small caches)
 */
const MODEL = '@cf/black-forest-labs/flux-2-klein-4b';
const STORE = 'https://riversworld.net';
const SELF = 'https://rw-tryon.khairy15.workers.dev';
const ALLOWED_ORIGINS = [STORE, 'https://www.riversworld.net', SELF];
const DAILY_PER_VISITOR = 50;          // complete try-ons per visitor per day
const MAX_IMAGE_BYTES = 900 * 1024;
const ASSETS = 'https://raw.githubusercontent.com/khairy1515/rw-ad-assets/main/tryon/';
// measured on 2026-12-22: roughly 240 neurons per output megapixel
const COST_FRONT = 190, COST_SPIN = 430, SPIN_UNTIL = 7000; // after SPIN_UNTIL neurons today, keep the rest for photo-only try-ons
const DAILY_NEURON_CAP = 60000;       // about 300 try-ons a day; with 10,000 free, at most about $0.55 a day on Workers Paid
const SPIN_ENABLED = false;          // side and rear views (360 spin) are off: the engine changed the person's face in them
const CACHE_SECONDS = 1800;          // product data cache (KV free plan allows 1,000 writes a day, so keep this long)

const SPIN_BASE = 'The same person from image 0, with the same face, hair, body and exactly the same outfit and shoes. No logos, emblems or text on the clothes. Full body from head to shoes, standing straight, arms relaxed at the sides, centred in the frame, small margin above the head and below the shoes. Plain light grey seamless studio background, soft even light, soft shadow on the floor. Realistic photograph. ';
const SPIN = {
  a0: 'Front view, facing the camera.',
  a45: 'Front three-quarter view: the body and the face are turned 45 degrees toward the right edge of the image.',
  a90: 'Exact side profile view: the whole body and the face point toward the right edge of the image.',
  a135: 'Back three-quarter view: seen from behind at an angle, the body points away from the camera and toward the right edge of the image, the face is mostly hidden.',
  a180: 'Back view: seen directly from behind, the back of the head and the back of the outfit, no face visible.',
  a225: 'Back three-quarter view: seen from behind at an angle, the body points away from the camera and toward the left edge of the image, the face is mostly hidden.',
  a270: 'Exact side profile view: the whole body and the face point toward the left edge of the image.',
  a315: 'Front three-quarter view: the body and the face are turned 45 degrees toward the left edge of the image.',
};

function cors(origin) {
  const ok = ALLOWED_ORIGINS.includes(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}
function json(body, status, origin, cache) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache || 'no-store', ...cors(origin) },
  });
}
function isImage(f) {
  return f && typeof f === 'object' && typeof f.arrayBuffer === 'function' &&
    /^image\/(jpeg|png|webp)$/.test(f.type || '') && f.size > 0 && f.size <= MAX_IMAGE_BYTES;
}
function buildPrompt(hasTop, hasBottom, faceIndex) {
  const parts = [];
  if (hasTop && hasBottom) parts.push('Dress the person from image 0 in the top from image 1 and the trousers from image 2.');
  else if (hasTop) parts.push('Dress the person from image 0 in the top from image 1. Keep their own trousers.');
  else parts.push('Dress the person from image 0 in the trousers from image 1. Keep their own top.');
  parts.push('Keep the same face, hair, beard, skin tone, body shape and height.');
  if (faceIndex) parts.push('Image ' + faceIndex + ' is a close-up of the same person: match this face exactly.');
  parts.push('Copy each garment: same colour, fabric texture, collar, buttons, pockets and fit. If the fabric has stripes or an all-over pattern, keep it.');
  parts.push('Leave out every logo, emblem, embroidery, badge, label and all text or lettering: the chest, sleeves and pockets are completely plain, with no logo and no writing anywhere on the clothes.');
  parts.push('Full body from head to shoes, full-length trousers, fully dressed, modest.');
  parts.push('Front view, facing the camera. Realistic photograph, natural light, sharp details.');
  return parts.join(' ');
}

/* ---------- product data (read from the store's public product API, kept small, cached in KV) ---------- */
function compact(d, part) {
  if (!d || d.isActive === false || d.isHidden || d.status !== 'PUBLISHED' || !d.images || !d.images.length) return null;
  const combos = (d.combinations || []).filter((c) => c.isEnabled !== false)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    .map((c) => {
      const o = (c.options && c.options[0]) || {};
      return { id: c.id, k: c.key, sku: c.sku || '', l: o.label || c.key, le: o.labelEn || o.label || c.key, s: d.trackStock ? (c.stock || 0) : 99, p: c.resolvedPrice || null, cp: c.resolvedComparePrice || null };
    });
  const inStock = !d.trackStock || (combos.length ? combos.some((c) => c.s > 0) : (d.stock || 0) > 0);
  if (!inStock) return null;
  return {
    id: d.id, ar: d.name, en: d.nameEn || d.name, price: d.price, cmp: d.comparePrice || null, img: d.images[0],
    slug: d.slugEn || d.slug, sid: d.storeId, sku: d.sku || '', part,
    vid: (d.variants && d.variants.length === 1) ? d.variants[0].id : '', c: combos,
  };
}
async function getCatalog() {
  const r = await fetch(ASSETS + 'catalog.json', { cf: { cacheTtl: 300, cacheEverything: true } });
  if (!r.ok) throw new Error('catalog');
  return r.json();
}
async function getCategory(env, cat) {
  const key = 'cat5:' + cat.k;
  if (env.RL) { const hit = await env.RL.get(key); if (hit) return JSON.parse(hit); }
  const list = await Promise.all(cat.ids.map((id) =>
    fetch(STORE + '/api/storefront/products/' + id, { headers: { accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null)).catch(() => null)));
  const items = list.map((d) => compact(d, cat.part)).filter(Boolean);
  if (env.RL && items.length) { try { await env.RL.put(key, JSON.stringify(items), { expirationTtl: CACHE_SECONDS }); } catch (e) {} }
  return items;
}
async function getBoot(env) {
  const cats = await getCatalog();
  const firstTop = cats.find((c) => c.part === 'top'), firstBottom = cats.find((c) => c.part === 'bottom');
  const pre = await Promise.all([firstTop, firstBottom].filter(Boolean).map((c) => getCategory(env, c).then((items) => [c.k, items]).catch(() => [c.k, null])));
  const map = Object.fromEntries(pre);
  return cats.map((c) => ({ k: c.k, part: c.part, ar: c.ar, en: c.en, items: map[c.k] || undefined }));
}

/* ---------- standalone page (/try) ---------- */
function cartLine(p, c) {
  return {
    id: p.id + '|c:' + c.k + '|v:' + p.vid + '=' + c.l,
    productId: p.id, name: p.ar + ' (' + c.l + ')', nameEn: p.en + ' (' + c.le + ')',
    price: c.p || p.price, quantity: 1, imageUrl: p.img,
    selectedVariant: c.l, selectedVariantEn: c.le, selectedVariantOptions: [c.l],
    combinationId: c.id, combinationKey: c.k, sku: c.sku || p.sku, selectedAddons: [], isGift: false,
    comparePrice: c.cp || p.cmp || null,
  };
}
/* runs on riversworld.net/pages/try-on only when the address carries an order from the standalone page */
const HANDOFF = ";(function(){try{var m=/^#rwto-order=([A-Za-z0-9_-]{8,900})$/.exec(location.hash||'');if(!m)return;window.__RWTO_LOADED=true;var tok=m[1],en=(document.documentElement.lang||'ar').toLowerCase().indexOf('en')===0;try{history.replaceState(null,'',location.pathname)}catch(e){}var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:2147483600;background:#0b1d51;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font-size:20px;font-weight:800;line-height:1.6';o.textContent=en?'Preparing your order\\u2026':'\\u062c\\u0627\\u0631\\u064a \\u062a\\u062c\\u0647\\u064a\\u0632 \\u0637\\u0644\\u0628\\u0643\\u2026';(document.body||document.documentElement).appendChild(o);function go(u){location.replace(u)}var done='';try{done=sessionStorage.getItem('rwto_o')||''}catch(e){}if(done===tok){go('/checkout');return}fetch('" + SELF + "/order-items?i='+tok).then(function(r){return r.json()}).then(function(j){if(!j||!j.items||!j.items.length)throw 0;var K='shofni-v2-cart',raw=localStorage.getItem(K),d=raw?JSON.parse(raw):null;if(!d||!d.state)d={state:{cart:[],favorites:[],storeId:j.sid,selectedCity:null,selectedBranch:null,cartNote:''},version:0};if(!Array.isArray(d.state.cart))d.state.cart=[];var v=0,ids=[];j.items.forEach(function(ci){var ex=d.state.cart.filter(function(x){return x.id===ci.id})[0];if(ex)ex.quantity=(ex.quantity||1)+1;else d.state.cart.push(ci);v+=ci.price||0;ids.push(ci.productId)});localStorage.setItem(K,JSON.stringify(d));try{sessionStorage.setItem('rwto_o',tok)}catch(e){}var a={content_ids:ids,content_type:'product',value:v,currency:'SAR',num_items:ids.length};try{if(window.fbq)window.fbq('track','AddToCart',a)}catch(e){}try{if(window.ttq)window.ttq.track('AddToCart',a)}catch(e){}try{if(window.snaptr)window.snaptr('track','ADD_CART',{price:v,currency:'SAR',item_ids:ids})}catch(e){}try{if(window.gtag)window.gtag('event','add_to_cart',a)}catch(e){}setTimeout(function(){go('/checkout')},350)}).catch(function(){go('/pages/try-on')})}catch(e){}})();\n";

function pageHtml(en, bootJson, code) {
  const t = en
    ? { title: 'Virtual Try-On | Rivers World', store: 'Store', other: 'العربية', otherHref: '/try', js: 'Please turn on JavaScript to use the try-on.' }
    : { title: 'جرّب الطقم عليك | ريفرز ورلد', store: 'المتجر', other: 'English', otherHref: '/try?lang=en', js: 'فعّل JavaScript لاستخدام تجربة المقاسات.' };
  return '<!doctype html><html lang="' + (en ? 'en' : 'ar') + '" dir="' + (en ? 'ltr' : 'rtl') + '"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>' + t.title + '</title>' +
    '<meta name="robots" content="noindex"><meta name="theme-color" content="#0b1d51"><link rel="preconnect" href="' + STORE + '">' +
    '<link rel="icon" href="' + STORE + '/favicon.ico">' +
    '<style>*,*::before,*::after{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:#f6f8fc;color:#0f172a;' +
    'font-family:system-ui,-apple-system,"Segoe UI","SF Arabic","Noto Sans Arabic",Tahoma,Arial,sans-serif;-webkit-font-smoothing:antialiased}' +
    'img,video,canvas{max-width:100%}h1,h2,h3,h4,p{margin:0}button{font:inherit;color:inherit}a{color:inherit}' +
    '.rw-top{display:flex;align-items:center;justify-content:space-between;gap:12px;max-width:1180px;margin:0 auto;padding:12px 14px}' +
    '.rw-top b{font-size:17px;font-weight:900;letter-spacing:.22em;color:#0b1d51}.rw-top a{font-size:13px;font-weight:700;color:#2a4bb8;text-decoration:none;padding:6px 10px;border-radius:999px;background:#eef2fb}' +
    '.rw-top nav{display:flex;gap:6px}.rwto-mount{padding:0 10px}</style></head><body>' +
    '<header class="rw-top"><b>RIVERS WORLD</b><nav><a href="' + t.otherHref + '">' + t.other + '</a><a href="' + STORE + '">' + t.store + ' ↗</a></nav></header>' +
    '<div class="rwto-mount"></div><noscript><p style="padding:24px;text-align:center">' + t.js + '</p></noscript>' +
    '<script>window.__RWTO_BOOT=' + bootJson.replace(/</g, '\\u003c') + ';</script>' +
    '<script>' + code.replace(/<\/script/gi, '<\\/script') + '</script></body></html>';
}
/* page code for /try: kept in KV for fifteen minutes so the page does not wait on the repo; /try?fresh=1 reloads it now */
async function pageCode(env, fresh) {
  if (env.RL && !fresh) { const hit = await env.RL.get('apps1'); if (hit) return hit; }
  const code = await fetch(ASSETS + 'app.s.js', fresh ? {} : { cf: { cacheTtl: 60, cacheEverything: true } }).then((r) => (r.ok ? r.text() : '')).catch(() => '');
  if (env.RL && code) { try { await env.RL.put('apps1', code, { expirationTtl: 900 }); } catch (e) {} }
  return code;
}
async function bootText(env) {
  let bootJson = env.RL ? await env.RL.get('boot5') : null;
  if (!bootJson) {
    const boot = await getBoot(env).catch(() => null);
    bootJson = JSON.stringify(boot);
    if (env.RL && boot) { try { await env.RL.put('boot5', bootJson, { expirationTtl: 900 }); } catch (e) {} }
  }
  return bootJson;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (path === '/health') return json({ ok: true, ai: !!env.AI, limit: !!env.RL, v: 10, spin: SPIN_ENABLED, cap: DAILY_NEURON_CAP, perVisitor: DAILY_PER_VISITOR }, 200, origin);

    // standalone page: product data + page code inside one HTML file, so it is usable as soon as it arrives
    if (request.method === 'GET' && (path === '/' || path === '/try')) {
      try {
        const fresh = url.searchParams.get('fresh') === '1';
        const [bootJson, code] = await Promise.all([bootText(env), pageCode(env, fresh)]);
        if (!code) return new Response('Temporarily unavailable', { status: 502 });
        return new Response(pageHtml(url.searchParams.get('lang') === 'en', bootJson, code), { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': fresh ? 'no-store' : 'public, max-age=60', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Content-Security-Policy': "frame-ancestors 'self'" } });
      } catch (e) {
        return new Response('Temporarily unavailable', { status: 502 });
      }
    }
    // same-origin copy of a store image (only files under the store's /uploads/), so the page can resize it for the try-on
    if (request.method === 'GET' && path === '/img') {
      let rel = url.searchParams.get('u') || '';
      if (rel.startsWith(STORE + '/')) rel = rel.slice(STORE.length);
      if (!/^\/uploads\/[A-Za-z0-9._\-\/%]{3,300}$/.test(rel) || rel.includes('..') || rel.includes('//')) return json({ error: 'bad_request' }, 400, origin);
      try {
        const r = await fetch(STORE + rel, { cf: { cacheTtl: 86400, cacheEverything: true } });
        const ct = r.headers.get('content-type') || '';
        if (!r.ok || !/^image\/(jpeg|png|webp|avif)/.test(ct)) return json({ error: 'not_found' }, 404, origin);
        return new Response(r.body, { status: 200, headers: { 'Content-Type': ct, 'Cache-Control': 'public, max-age=86400', 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff' } });
      } catch (e) {
        return json({ error: 'not_found' }, 404, origin);
      }
    }
    // cart lines for an order coming from the standalone page: names, prices and sizes are read from the store, never from the link
    if (request.method === 'GET' && path === '/order-items') {
      let pairs = null;
      try { pairs = JSON.parse(atob((url.searchParams.get('i') || '').replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) {}
      if (!Array.isArray(pairs) || !pairs.length || pairs.length > 8) return json({ error: 'bad_request' }, 400, origin);
      const found = (await Promise.all(pairs.map(async (pr) => {
        const id = String((pr && pr[0]) || ''), k = String((pr && pr[1]) || '');
        if (!/^[A-Za-z0-9_-]{8,40}$/.test(id)) return null;
        const d = await fetch(STORE + '/api/storefront/products/' + id, { headers: { accept: 'application/json' } }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
        const p = compact(d, '');
        if (!p || !p.vid) return null;
        const c = p.c.find((x) => x.k === k && x.s > 0);
        return c ? { sid: p.sid, line: cartLine(p, c) } : null;
      }))).filter(Boolean);
      return json({ items: found.map((x) => x.line), sid: found.length ? found[0].sid : null, asked: pairs.length }, 200, origin);
    }

    if (request.method === 'GET' && (path === '/app.js' || path === '/boot.json' || path === '/catalog.json' || path.startsWith('/cat/'))) {
      try {
        if (path === '/catalog.json') return json(await getCatalog(), 200, origin, 'public, max-age=300');
        if (path.startsWith('/cat/')) {
          const cat = (await getCatalog()).find((c) => c.k === path.slice(5));
          if (!cat) return json({ error: 'not_found' }, 404, origin);
          return json(await getCategory(env, cat), 200, origin, 'public, max-age=300');
        }
        if (path === '/boot.json') return json(await getBoot(env), 200, origin, 'public, max-age=120');
        // /app.js: product data (cached in KV) + page code (from the repo), sent as one file
        const codeP = fetch(ASSETS + 'app.js', { cf: { cacheTtl: 60, cacheEverything: true } }).then((r) => (r.ok ? r.text() : ''));
        const bootJson = await bootText(env);
        const code = await codeP;
        if (!code) return json({ error: 'asset_unavailable' }, 502, origin);
        const body = HANDOFF + 'window.__RWTO_BOOT=' + bootJson + ';\n' + code;
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600', 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff' } });
      } catch (e) {
        return json({ error: 'asset_unavailable' }, 502, origin);
      }
    }

    if (path !== '/tryon' || request.method !== 'POST') return json({ error: 'not_found' }, 404, origin);
    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: 'forbidden' }, 403, origin);

    let form;
    try { form = await request.formData(); } catch (e) { return json({ error: 'bad_request' }, 400, origin); }
    const person = form.get('person'), top = form.get('top'), bottom = form.get('bottom'), face = form.get('face');
    const view = String(form.get('view') || 'front');
    if (!isImage(person)) return json({ error: 'person_required' }, 400, origin);
    const spin = SPIN[view] || '';
    if (spin && !SPIN_ENABLED) return json({ error: 'spin_disabled' }, 403, origin);
    const hasTop = !spin && isImage(top), hasBottom = !spin && isImage(bottom);
    if (!spin && !hasTop && !hasBottom) return json({ error: 'garment_required' }, 400, origin);

    // limits: a visitor gets DAILY_PER_VISITOR try-ons a day (counted on the photo step); spin frames need a photo step first
    const day = new Date().toISOString().slice(0, 10);
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const key = 'rl5:' + day + ':' + ip, gkey = 'g5:' + day;
    let used = 0, auto3d = false, g = { n: 0 };
    if (env.RL) {
      used = parseInt((await env.RL.get(key)) || '0', 10) || 0;
      if (spin) {
        if (used < 1) return json({ error: 'forbidden' }, 403, origin);
      } else {
        if (used >= DAILY_PER_VISITOR) return json({ error: 'daily_limit', remaining: 0 }, 429, origin);
        try { g = JSON.parse((await env.RL.get(gkey)) || '{"n":0}'); } catch (e) { g = { n: 0 }; }
        if ((g.n || 0) + COST_FRONT > DAILY_NEURON_CAP) return json({ error: 'free_quota_reached', detail: 'daily cap reached' }, 429, origin);
        auto3d = SPIN_ENABLED && String(form.get('want3d') || '') === '1' && (g.n + COST_FRONT + COST_SPIN) <= SPIN_UNTIL;
      }
    }

    const ai = new FormData();
    const hasFace = !spin && isImage(face);
    const faceIndex = hasFace ? 1 + (hasTop ? 1 : 0) + (hasBottom ? 1 : 0) : 0;
    ai.append('prompt', spin ? SPIN_BASE + spin : buildPrompt(hasTop, hasBottom, faceIndex));
    ai.append('width', spin ? '384' : '768');
    ai.append('height', spin ? '576' : '1024');
    let i = 0;
    ai.append('input_image_' + (i++), person);
    if (hasTop) ai.append('input_image_' + (i++), top);
    if (hasBottom) ai.append('input_image_' + (i++), bottom);
    if (hasFace) ai.append('input_image_' + (i++), face);

    let out;
    try {
      const wrapped = new Response(ai);
      out = await env.AI.run(MODEL, { multipart: { body: wrapped.body, contentType: wrapped.headers.get('content-type') } });
    } catch (e) {
      const msg = String((e && e.message) || e);
      const quota = /neuron|quota|limit|allocation|4006|429/i.test(msg); // free daily allowance used up, or model busy
      return json({ error: quota ? 'free_quota_reached' : 'ai_failed', detail: msg.slice(0, 200) }, quota ? 429 : 502, origin);
    }
    const image = out && (out.image || (out.result && out.result.image));
    if (!image) return json({ error: 'ai_failed', detail: 'no image' }, 502, origin);

    if (spin) return json({ image }, 200, origin);
    if (env.RL) {
      try { await env.RL.put(key, String(used + 1), { expirationTtl: 60 * 60 * 26 }); } catch (e) {}
      try { await env.RL.put(gkey, JSON.stringify({ n: g.n + COST_FRONT + (auto3d ? COST_SPIN : 0) }), { expirationTtl: 60 * 60 * 26 }); } catch (e) {}
    }
    return json({ image, remaining: env.RL ? Math.max(0, DAILY_PER_VISITOR - used - 1) : null, auto3d }, 200, origin);
  },
};
