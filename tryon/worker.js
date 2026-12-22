/* RW TRY-ON backend v5 (Cloudflare Worker, free Workers AI allowance)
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
const ALLOWED_ORIGINS = [STORE, 'https://www.riversworld.net'];
const DAILY_PER_VISITOR = 10;          // complete try-ons per visitor per day
const MAX_IMAGE_BYTES = 900 * 1024;
const ASSETS = 'https://raw.githubusercontent.com/khairy1515/rw-ad-assets/main/tryon/';
// measured on 2026-12-22: roughly 240 neurons per output megapixel
const COST_FRONT = 190, COST_SPIN = 430, SPIN_UNTIL = 7000; // after SPIN_UNTIL neurons today, keep the rest for photo-only try-ons
const CACHE_SECONDS = 1800;          // product data cache (KV free plan allows 1,000 writes a day, so keep this long)

const SPIN_BASE = 'The same person from image 0, with the same face, hair, body and exactly the same outfit and shoes. Full body from head to shoes, standing straight, arms relaxed at the sides, centred in the frame, small margin above the head and below the shoes. Plain light grey seamless studio background, soft even light, soft shadow on the floor. Realistic photograph. ';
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
  parts.push('Copy each garment exactly: same colour, fabric, collar, buttons, pockets, chest logo and fit. Do not invent prints or logos.');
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

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (path === '/health') return json({ ok: true, ai: !!env.AI, limit: !!env.RL, v: 5 }, 200, origin);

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
        let bootJson = env.RL ? await env.RL.get('boot5') : null;
        const codeP = fetch(ASSETS + 'app.js', { cf: { cacheTtl: 60, cacheEverything: true } }).then((r) => (r.ok ? r.text() : ''));
        if (!bootJson) {
          const boot = await getBoot(env).catch(() => null);
          bootJson = JSON.stringify(boot);
          if (env.RL && boot) { try { await env.RL.put('boot5', bootJson, { expirationTtl: 900 }); } catch (e) {} }
        }
        const code = await codeP;
        if (!code) return json({ error: 'asset_unavailable' }, 502, origin);
        const body = 'window.__RWTO_BOOT=' + bootJson + ';\n' + code;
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
        auto3d = String(form.get('want3d') || '') === '1' && (g.n + COST_FRONT + COST_SPIN) <= SPIN_UNTIL;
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
