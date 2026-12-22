/* RW TRY-ON backend (Cloudflare Worker, free Workers AI allowance)
 * POST /tryon  multipart: person, top?, bottom?, face? (images under 512px), view=front|side|back|sheet (sheet = 8-angle turnaround)
 * GET /app.js, /catalog.json  page code and product list, served from the GitHub repo
 * Returns { image: <base64 jpeg/png>, remaining: <tries left today> }
 * Photos are processed in memory only. Nothing is stored.
 * Bindings: AI (Workers AI, required) · RL (KV namespace, optional, per-visitor daily limit)
 */
const MODEL = '@cf/black-forest-labs/flux-2-klein-4b';
const ALLOWED_ORIGINS = ['https://riversworld.net', 'https://www.riversworld.net'];
const DAILY_PER_VISITOR = 10;
const MAX_IMAGE_BYTES = 900 * 1024;
const ASSETS = 'https://raw.githubusercontent.com/khairy1515/rw-ad-assets/main/tryon/';
const STATIC = { '/app.js': 'application/javascript; charset=utf-8', '/catalog.json': 'application/json; charset=utf-8' };

const VIEW_PROMPT = {
  front: 'Front view, facing the camera.',
  side: 'Turn the same person to a three-quarter side view, same outfit, same place.',
  back: 'Show the same person from behind, back view, same outfit, same place.',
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
function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(origin) },
  });
}
function isImage(f) {
  return f && typeof f === 'object' && typeof f.arrayBuffer === 'function' &&
    /^image\/(jpeg|png|webp)$/.test(f.type || '') && f.size > 0 && f.size <= MAX_IMAGE_BYTES;
}
const SHEET_BASE = 'Character turnaround sheet of the person from image 0: same face, hair, body and exactly the same outfit and shoes in every view. ';
const SHEET_END = ' Full body from head to shoes, standing straight, arms relaxed at the sides, same pose and same size in every view, each view centred in its own cell. Plain light grey studio background, even soft light, no text, no labels, no lines. Realistic photograph.';
const SHEETS = {
  a: { w: 1920, h: 1920, p: 'Eight views in a grid of 4 columns and 2 rows. Top row, left to right: front view; turned 45 degrees; side profile; back three-quarter view. Bottom row, left to right: back view; back three-quarter view from the other side; opposite side profile; front three-quarter view from the other side.' },
  b: { w: 1920, h: 960, p: 'Four views side by side in one row, left to right: front view; side profile facing right; back view; side profile facing left.' },
  c: { w: 1920, h: 640, p: 'Six views side by side in one row, like a rotating turntable, left to right: front view; front three-quarter view; side profile; back three-quarter view; back view; opposite side profile.' },
};
function buildPrompt(hasTop, hasBottom, view, faceIndex) {
  const parts = [];
  if (hasTop && hasBottom) {
    parts.push('Dress the person from image 0 in the top from image 1 and the trousers from image 2.');
  } else if (hasTop) {
    parts.push('Dress the person from image 0 in the top from image 1. Keep their own trousers.');
  } else {
    parts.push('Dress the person from image 0 in the trousers from image 1. Keep their own top.');
  }
  parts.push('Keep the same face, hair, beard, skin tone, body shape and height.');
  if (faceIndex) parts.push('Image ' + faceIndex + ' is a close-up of the same person: match this face exactly.');
  parts.push('Copy each garment exactly: same colour, fabric, collar, buttons, pockets, chest logo and fit. Do not invent prints or logos.');
  parts.push('Full body from head to shoes, full-length trousers, fully dressed, modest.');
  parts.push(VIEW_PROMPT[view] || VIEW_PROMPT.front);
  parts.push('Realistic photograph, natural light, sharp details.');
  return parts.join(' ');
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (url.pathname === '/health') return json({ ok: true, ai: !!env.AI, limit: !!env.RL }, 200, origin);
    if (STATIC[url.pathname] && request.method === 'GET') {
      const r = await fetch(ASSETS + url.pathname.slice(1), { cf: { cacheTtl: 60, cacheEverything: true } });
      if (!r.ok) return json({ error: 'asset_unavailable' }, 502, origin);
      return new Response(r.body, { status: 200, headers: { 'Content-Type': STATIC[url.pathname], 'Cache-Control': 'public, max-age=120', 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff' } });
    }
    if (url.pathname !== '/tryon' || request.method !== 'POST') return json({ error: 'not_found' }, 404, origin);
    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: 'forbidden' }, 403, origin);

    let form;
    try { form = await request.formData(); } catch (e) { return json({ error: 'bad_request' }, 400, origin); }
    const person = form.get('person');
    const top = form.get('top');
    const bottom = form.get('bottom');
    const face = form.get('face');
    const view = String(form.get('view') || 'front');
    if (!isImage(person)) return json({ error: 'person_required' }, 400, origin);
    const isSheet = view === 'sheet';
    const hasTop = !isSheet && isImage(top), hasBottom = !isSheet && isImage(bottom);
    if (!isSheet && !hasTop && !hasBottom) return json({ error: 'garment_required' }, 400, origin);
    const sheet = isSheet ? (SHEETS[String(form.get('layout') || 'a')] || SHEETS.a) : null;

    // Per-visitor daily limit (optional KV binding RL)
    let used = 0, key = null;
    if (env.RL) {
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      key = 'rl:' + new Date().toISOString().slice(0, 10) + ':' + ip;
      used = parseInt((await env.RL.get(key)) || '0', 10) || 0;
      if (used >= DAILY_PER_VISITOR) return json({ error: 'daily_limit', remaining: 0 }, 429, origin);
    }

    const ai = new FormData();
    const hasFace = !isSheet && isImage(face);
    const faceIndex = hasFace ? 1 + (hasTop ? 1 : 0) + (hasBottom ? 1 : 0) : 0;
    ai.append('prompt', sheet ? SHEET_BASE + sheet.p + SHEET_END : buildPrompt(hasTop, hasBottom, view, faceIndex));
    ai.append('width', String(sheet ? sheet.w : 768));
    ai.append('height', String(sheet ? sheet.h : 1024));
    let i = 0;
    ai.append('input_image_' + (i++), person);
    if (hasTop) ai.append('input_image_' + (i++), top);
    if (hasBottom) ai.append('input_image_' + (i++), bottom);
    if (hasFace) ai.append('input_image_' + (i++), face);

    let out;
    try {
      const wrapped = new Response(ai);
      out = await env.AI.run(MODEL, {
        multipart: { body: wrapped.body, contentType: wrapped.headers.get('content-type') },
      });
    } catch (e) {
      const msg = String((e && e.message) || e);
      // Free daily allowance used up, or model busy
      const quota = /neuron|quota|limit|allocation|4006|429/i.test(msg);
      return json({ error: quota ? 'free_quota_reached' : 'ai_failed', detail: msg.slice(0, 200) }, quota ? 429 : 502, origin);
    }
    const image = out && (out.image || (out.result && out.result.image));
    if (!image) return json({ error: 'ai_failed', detail: 'no image' }, 502, origin);

    if (env.RL && key) await env.RL.put(key, String(used + 1), { expirationTtl: 60 * 60 * 26 });
    return json({ image, remaining: env.RL ? Math.max(0, DAILY_PER_VISITOR - used - 1) : null }, 200, origin);
  },
};
