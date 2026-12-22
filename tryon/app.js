/* RW TRY-ON page app v1 — runs only on /pages/try-on (riversworld.net)
 * Loaded by a one-line loader. Self-contained: no dependencies, no store internals except the cart key.
 */
(function () {
  'use strict';
  if (window.__RWTO_LOADED) return;
  window.__RWTO_LOADED = true;

  var API = 'https://rw-tryon.khairy15.workers.dev';
  var CART_KEY = 'shofni-v2-cart';
  var DAILY = 10;
  var SAMPLE_MODEL = '/uploads/cmt7oolr8000011chg2aqco5f/1797230200709-xyafz7i-ES226-MPO1036-YLW_2.jpg';
  var AR = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') !== 0;
  var SAR = '\u20C1';

  var T = AR ? {
    badge: '⚡ خصومات نهاية السنة حتى 70%',
    h1a: 'جرّب الطقم عليك', h1b: 'قبل ما تطلب',
    sub: 'ارفع صورتك، اختر القطع، وشوف شكلها عليك خلال ثوانٍ. مجاناً.',
    start: 'ابدأ التجربة الآن ↓',
    s1: 'ارفع صورتك', s2: 'اختر القطع', s3: 'شوف النتيجة واطلب',
    up_t: 'ارفع صورة لكامل الجسم', up_s: 'واقف ومستقيم · إضاءة واضحة · من الرأس للقدم',
    cam: '📷 التقط صورة', gal: '🖼️ اختر من الصور', change: 'تغيير الصورة',
    priv: '🔒 صورتك تُستخدم للتجربة فقط ولا نحفظها.',
    model: 'ما تبي ترفع صورة؟ جرّب على الموديل',
    pick_t: 'اختر القطع', pick_s: 'تقدر تختار أكثر من قطعة وتبدّل بينها',
    tops: 'تيشيرتات وقمصان', bottoms: 'بناطيل',
    tryit: 'جرّبها', picked: '✓ مختارة', off: 'خصم',
    st_t: 'شكل الطقم عليك', gen: '✨ جرّب الطقم عليّ الآن', regen: '✨ حدّث التجربة بالقطع الجديدة',
    left: 'باقي لك {n} تجارب مجانية اليوم', drag: 'اسحب للتدوير ↔',
    front: 'أمام', side: 'جانب', back: 'خلف',
    genview: 'شوف هذه الزاوية', working: ['نجهّز صورتك…', 'نلبّسك القطع…', 'اللمسات الأخيرة…'],
    need_photo: 'ارفع صورتك أولاً', need_piece: 'اختر قطعة واحدة على الأقل',
    e_limit: 'خلصت تجاربك المجانية اليوم. ارجع بكرة، والطقم جاهز للطلب الآن.',
    e_quota: 'التجربة عليها ضغط كبير الآن. جرّب بعد شوي، وتقدر تطلب الطقم مباشرة.',
    e_fail: 'ما قدرنا نجهّز الصورة. جرّب مرة ثانية.',
    note: 'الصورة تقريبية بالذكاء الاصطناعي لتوضيح الشكل، والمقاس يُختار من جدول المقاسات.',
    tray: 'قطعك المختارة', size: 'المقاس', choose_size: 'اختر المقاس', onphoto: 'على الصورة', remove: 'حذف',
    empty: 'ما اخترت قطع بعد. اختر من فوق وشوفها عليك.',
    pieces: 'قطع', piece: 'قطعة', total: 'الإجمالي', order: 'اطلب الطقم الآن 🛒', pickfirst: 'اختر قطعك للبدء',
    freeship: '📦 شحن مجاني على طلبك', t1: '🚚 يشحن في نفس اليوم', t2: '📦 شحن مجاني فوق 99 ريال', t3: '🔄 تبديل مجاني', t4: '🔒 دفع آمن',
    soldout: 'نفد', view: 'تفاصيل المنتج', you: 'صورتك', fab: '✨ شوف الطقم عليك', buy: 'عجبك؟ اطلب الطقم الآن 🛒'
  } : {
    badge: '⚡ Year-end sale · up to 70% off',
    h1a: 'Try the outfit on yourself', h1b: 'before you order',
    sub: 'Upload your photo, pick the pieces and see them on you in seconds. Free.',
    start: 'Start now ↓',
    s1: 'Upload your photo', s2: 'Pick the pieces', s3: 'See it and order',
    up_t: 'Upload a full-body photo', up_s: 'Standing straight · good light · head to toe',
    cam: '📷 Take a photo', gal: '🖼️ Choose a photo', change: 'Change photo',
    priv: '🔒 Your photo is used for the try-on only. We do not store it.',
    model: 'No photo? Try it on our model',
    pick_t: 'Pick the pieces', pick_s: 'Choose more than one piece and switch between them',
    tops: 'Tees & shirts', bottoms: 'Trousers',
    tryit: 'Try it', picked: '✓ Selected', off: 'off',
    st_t: 'The outfit on you', gen: '✨ Try the outfit on me', regen: '✨ Update with the new pieces',
    left: '{n} free try-ons left today', drag: 'Drag to rotate ↔',
    front: 'Front', side: 'Side', back: 'Back',
    genview: 'See this angle', working: ['Preparing your photo…', 'Dressing you…', 'Final touches…'],
    need_photo: 'Upload your photo first', need_piece: 'Pick at least one piece',
    e_limit: 'You have used today\u2019s free try-ons. Come back tomorrow. Your outfit is ready to order now.',
    e_quota: 'The try-on is very busy right now. Try again shortly, or order the outfit directly.',
    e_fail: 'We could not prepare the image. Please try again.',
    note: 'AI preview to show the look. Choose your size from the size guide.',
    tray: 'Your pieces', size: 'Size', choose_size: 'Choose size', onphoto: 'On photo', remove: 'Remove',
    empty: 'No pieces yet. Pick some above and see them on you.',
    pieces: 'pieces', piece: 'piece', total: 'Total', order: 'Order the outfit now 🛒', pickfirst: 'Pick your pieces to start',
    freeship: '📦 Free shipping on your order', t1: '🚚 Ships the same day', t2: '📦 Free shipping over SAR 99', t3: '🔄 Free exchange', t4: '🔒 Secure payment',
    soldout: 'Sold out', view: 'Product details', you: 'Your photo', fab: '✨ See it on you', buy: 'Like it? Order the outfit now 🛒'
  };

  var CSS = '' +
'.rwto,.rwto-bar,.rwto-fab{--navy:#0b1d51;--blue:#2a4bb8;--ink:#0f172a;--mut:#64748b;--line:#e5e9f2;--gold:#f5b301;--bg:#f6f8fc}.rwto{font-family:inherit;color:var(--ink);max-width:1180px;margin:0 auto;padding:0 0 120px;line-height:1.5;overflow-x:clip}' +
'.rwto *{box-sizing:border-box}.rwto button{font-family:inherit;cursor:pointer}' +
'.rwto-hero{background:linear-gradient(160deg,#2a4bb8,#0b1d51 55%,#050c26);color:#fff;text-align:center;padding:26px 18px 30px;border-radius:0 0 26px 26px}' +
'.rwto-badge{display:inline-block;background:var(--gold);color:#1a1300;font-weight:800;font-size:13px;padding:6px 14px;border-radius:999px;margin-bottom:12px}' +
'.rwto-hero h1{font-size:clamp(26px,6vw,44px);line-height:1.2;margin:0 0 8px;font-weight:900;color:#fff}.rwto-hero h1 span{display:block;color:var(--gold)}' +
'.rwto-hero p{margin:0 auto 16px;max-width:520px;font-size:15px;opacity:.92}' +
'.rwto-cta{background:var(--gold);color:#1a1300;border:0;border-radius:14px;font-weight:900;font-size:17px;padding:14px 26px;box-shadow:0 8px 24px rgba(245,179,1,.35);transition:transform .15s}.rwto-cta:active{transform:scale(.97)}' +
'.rwto-steps{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:16px}.rwto-steps span{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:6px 12px;font-size:12.5px;font-weight:700}.rwto-steps b{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#fff;color:var(--navy);font-size:12px;margin-inline-end:6px}' +
'.rwto-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;padding:16px 12px 0}@media(min-width:960px){.rwto-grid{grid-template-columns:minmax(0,1fr) 420px;align-items:start;padding:22px 16px 0}.rwto-side{position:sticky;top:84px}}' +
'.rwto-card{background:#fff;border:1px solid var(--line);border-radius:20px;padding:16px;box-shadow:0 2px 10px rgba(11,29,81,.04);margin-bottom:16px}' +
'.rwto-h{display:flex;align-items:center;gap:10px;margin:0 0 4px;font-size:19px;font-weight:900}.rwto-h i{font-style:normal;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--navy);color:#fff;font-size:14px;flex:none}.rwto-sub{color:var(--mut);font-size:13.5px;margin:0 0 12px}' +
'.rwto-up{display:grid;grid-template-columns:110px minmax(0,1fr);gap:14px;align-items:center}.rwto-ph{width:110px;aspect-ratio:3/4;border-radius:14px;background:repeating-linear-gradient(135deg,#eef2fb,#eef2fb 10px,#e3e9f7 10px,#e3e9f7 20px);border:2px dashed #b9c5e6;display:grid;place-items:center;font-size:34px;overflow:hidden}.rwto-ph img{width:100%;height:100%;object-fit:cover}' +
'.rwto-btns{display:flex;gap:8px;flex-wrap:wrap}.rwto-b{background:var(--navy);color:#fff;border:0;border-radius:12px;padding:12px 12px;font-weight:800;font-size:14px;min-height:46px;flex:1 1 auto;white-space:nowrap}.rwto-b.alt{background:#fff;color:var(--navy);border:2px solid var(--navy)}.rwto-link{background:none;border:0;color:var(--blue);font-weight:800;text-decoration:underline;padding:8px 0;font-size:13.5px}.rwto-priv{font-size:12.5px;color:var(--mut);margin:10px 0 0}' +
'.rwto-seg{display:grid;grid-template-columns:1fr 1fr;background:#eef2fb;border-radius:14px;padding:4px;margin-bottom:10px}.rwto-seg button{border:0;background:none;border-radius:11px;padding:11px 6px;font-weight:800;font-size:14.5px;color:var(--mut)}.rwto-seg button.on{background:#fff;color:var(--navy);box-shadow:0 2px 8px rgba(11,29,81,.12)}.rwto-seg em{font-style:normal;background:var(--gold);color:#1a1300;border-radius:999px;padding:1px 7px;font-size:11.5px;margin-inline-start:6px}' +
'.rwto-chips{display:flex;gap:8px;overflow-x:auto;padding:2px 0 10px;scrollbar-width:none}.rwto-chips::-webkit-scrollbar{display:none}.rwto-chips button{flex:none;border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:8px 14px;font-weight:700;font-size:13.5px;color:var(--ink)}.rwto-chips button.on{background:var(--navy);border-color:var(--navy);color:#fff}' +
'.rwto-prods{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}@media(min-width:640px){.rwto-prods{grid-template-columns:repeat(3,minmax(0,1fr))}}' +
'.rwto-p{position:relative;border:2px solid var(--line);border-radius:16px;overflow:hidden;background:#fff;display:flex;flex-direction:column;transition:border-color .15s,transform .15s}.rwto-p.on{border-color:var(--navy);box-shadow:0 6px 18px rgba(11,29,81,.16)}.rwto-p .im{aspect-ratio:3/4;background:#f1f3f8;display:block;width:100%;object-fit:cover}.rwto-p .pct{position:absolute;top:8px;inset-inline-start:8px;background:#e11d48;color:#fff;font-weight:800;font-size:11.5px;border-radius:8px;padding:3px 7px}.rwto-p .ck{position:absolute;top:8px;inset-inline-end:8px;width:26px;height:26px;border-radius:50%;background:var(--navy);color:#fff;display:none;place-items:center;font-weight:900}.rwto-p.on .ck{display:grid}' +
'.rwto-p .nm{font-size:12.5px;font-weight:700;margin:8px 10px 2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:37px}.rwto-pr{margin:0 10px 8px;font-weight:900;font-size:15px;color:var(--navy)}.rwto-pr s{color:#94a3b8;font-weight:600;font-size:12px;margin-inline-start:6px}.rwto-p .go{margin:auto 8px 8px;border:0;border-radius:11px;background:var(--navy);color:#fff;font-weight:800;padding:10px;font-size:14px;min-height:42px}.rwto-p.on .go{background:#e8f7ee;color:#127a3e}' +
'.rwto-stage{position:relative;height:min(64vh,520px);perspective:1100px;border-radius:18px;background:radial-gradient(ellipse at 50% 20%,#eef2fb,#dfe6f6 60%,#cfd8ee);overflow:hidden;touch-action:pan-y;user-select:none}.rwto-turn{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.2,.8,.2,1)}.rwto-turn.drag{transition:none}' +
'.rwto-face{position:absolute;top:5%;left:50%;height:86%;aspect-ratio:3/4;margin-left:calc(var(--fw) / -2);backface-visibility:hidden;border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 22px 40px rgba(11,29,81,.28)}.rwto-face img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}.rwto-face .ov{position:absolute;inset:0;display:grid;place-items:center;background:rgba(11,29,81,.45);backdrop-filter:blur(6px);padding:14px;text-align:center}.rwto-face .ov button{background:var(--gold);border:0;border-radius:12px;padding:12px 16px;font-weight:900;color:#1a1300;font-size:14.5px}' +
'.rwto-floor{position:absolute;bottom:3%;left:50%;width:46%;height:18px;margin-left:-23%;border-radius:50%;background:radial-gradient(ellipse,rgba(11,29,81,.35),transparent 70%);filter:blur(4px)}' +
'.rwto-scan{position:absolute;inset:0;display:none;z-index:5;background:rgba(5,12,38,.55);color:#fff;place-items:center;text-align:center;font-weight:800}.rwto-scan.on{display:grid}.rwto-scan:before{content:"";position:absolute;left:0;right:0;height:90px;background:linear-gradient(180deg,transparent,rgba(245,179,1,.55),transparent);animation:rwtoscan 1.6s linear infinite}@keyframes rwtoscan{0%{top:-90px}100%{top:100%}}.rwto-scan span{position:relative;font-size:16px;padding:0 20px}' +
'.rwto-views{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.rwto-views button{border:1.5px solid var(--line);background:#fff;border-radius:11px;padding:9px 4px;font-weight:800;font-size:13.5px;color:var(--ink)}.rwto-views button.on{background:var(--navy);color:#fff;border-color:var(--navy)}' +
'.rwto-gen{width:100%;margin-top:10px;background:linear-gradient(135deg,#f5b301,#ffd24d);color:#1a1300;border:0;border-radius:14px;font-weight:900;font-size:17px;padding:15px;min-height:54px;box-shadow:0 8px 22px rgba(245,179,1,.4);animation:rwtopulse 2.2s ease-in-out infinite}.rwto-gen[disabled]{opacity:.55;animation:none}@keyframes rwtopulse{0%,100%{transform:scale(1)}50%{transform:scale(1.018)}}' +
'.rwto-meta{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:var(--mut);margin-top:8px;font-weight:700}.rwto-note{font-size:11.5px;color:var(--mut);margin:8px 0 0}.rwto-err{display:none;background:#fff4e5;border:1px solid #ffd08a;color:#7a4a00;border-radius:12px;padding:10px 12px;font-size:13.5px;font-weight:700;margin-top:10px}.rwto-err.on{display:block}' +
'.rwto-it{display:grid;grid-template-columns:64px 1fr;gap:10px;padding:10px 0;border-top:1px solid var(--line)}.rwto-it:first-of-type{border-top:0}.rwto-it img{width:64px;aspect-ratio:3/4;object-fit:cover;border-radius:10px;background:#f1f3f8}.rwto-it .nm{font-size:13px;font-weight:800;margin:0 0 2px}.rwto-it .row{display:flex;justify-content:space-between;align-items:center;gap:8px}.rwto-sz{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.rwto-sz button{min-width:42px;min-height:38px;border:1.5px solid var(--line);background:#fff;border-radius:10px;font-weight:800;font-size:13px;padding:0 8px;color:var(--ink)}.rwto-sz button.on{background:var(--navy);color:#fff;border-color:var(--navy)}.rwto-sz button[disabled]{opacity:.35;text-decoration:line-through}.rwto-sz.miss button:not([disabled]){border-color:#e11d48}.rwto-mini{background:none;border:0;color:var(--mut);font-weight:700;font-size:12px;text-decoration:underline;padding:4px 0}.rwto-on{border:1.5px solid var(--line);background:#fff;border-radius:999px;font-size:11.5px;font-weight:800;padding:4px 9px;color:var(--mut)}.rwto-on.on{background:#e8f7ee;border-color:#9ad9b3;color:#127a3e}.rwto-warn{color:#e11d48;font-size:12px;font-weight:800;margin-top:4px}' +
'.rwto-trust{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.rwto-trust span{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px;font-size:12.5px;font-weight:800;text-align:center}@media(min-width:640px){.rwto-trust{grid-template-columns:repeat(4,minmax(0,1fr))}}' +
'.rwto-bar{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#fff;border-top:1px solid var(--line);box-shadow:0 -8px 24px rgba(11,29,81,.12);padding:10px 12px calc(10px + env(safe-area-inset-bottom))}.rwto-bar>div{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center}.rwto-bar .sum{font-size:12px;color:var(--mut);font-weight:700;line-height:1.25}.rwto-bar .sum b{display:block;color:var(--navy);font-size:18px;font-weight:900}.rwto-bar button{background:var(--navy);color:#fff;border:0;border-radius:14px;font-weight:900;font-size:16.5px;padding:14px 10px;min-height:54px}.rwto-bar button.hot{background:linear-gradient(135deg,#f5b301,#ffd24d);color:#1a1300;box-shadow:0 6px 18px rgba(245,179,1,.45)}.rwto-ship{font-size:11.5px;color:#127a3e;font-weight:800}' +
'.rwto-fab{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(92px + env(safe-area-inset-bottom));z-index:2147483001;display:none;background:linear-gradient(135deg,#f5b301,#ffd24d);color:#1a1300;border:0;border-radius:999px;font-weight:900;font-size:15px;padding:12px 20px;box-shadow:0 10px 26px rgba(11,29,81,.35);white-space:nowrap;font-family:inherit}.rwto-fab.on{display:block}@media(min-width:960px){.rwto-fab{display:none!important}}' +
'.rwto-buy{display:none;width:100%;margin-top:10px;background:var(--navy);color:#fff;border:0;border-radius:14px;font-weight:900;font-size:16.5px;padding:14px;min-height:54px}.rwto-buy.on{display:block}';

  /* ---------- helpers ---------- */
  function h(tag, attrs, kids) {
    var e = document.createElement(tag), k;
    if (attrs) for (k in attrs) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'text') e.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function money(n) { return (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '') + ' ' + SAR; }
  function thumb(u, w) { return '/_next/image?url=' + encodeURIComponent(u) + '&w=' + w + '&q=70'; }
  function imgEl(u, w, cls) {
    var im = h('img', { class: cls || '', loading: 'lazy', alt: '' });
    im.onerror = function () { im.onerror = null; im.src = u; };
    im.src = thumb(u, w);
    return im;
  }
  function track(name, data) {
    try { if (window.fbq) { if (name === 'AddToCart') window.fbq('track', 'AddToCart', data); else window.fbq('trackCustom', name, data || {}); } } catch (e) {}
    try { if (window.ttq && name === 'AddToCart') window.ttq.track('AddToCart', data); } catch (e) {}
    try { if (window.snaptr && name === 'AddToCart') window.snaptr('track', 'ADD_CART', { price: data.value, currency: 'SAR', item_ids: data.content_ids }); } catch (e) {}
    try { if (window.gtag) window.gtag('event', name === 'AddToCart' ? 'add_to_cart' : name, data || {}); } catch (e) {}
  }
  function loadImage(src) {
    return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = rej; im.src = src; });
  }
  /* draw (optionally cropped) image into a JPEG blob whose longest side is <= max (AI inputs must stay under 512px) */
  function toBlob(im, max, crop) {
    var W = im.naturalWidth || im.width, H = im.naturalHeight || im.height;
    var sx = 0, sy = 0, sw = W, sh = H;
    if (crop) { sx = W * crop[0]; sy = H * crop[1]; sw = W * (crop[2] - crop[0]); sh = H * (crop[3] - crop[1]); }
    var k = Math.min(1, max / Math.max(sw, sh));
    var c = document.createElement('canvas'); c.width = Math.round(sw * k); c.height = Math.round(sh * k);
    c.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return new Promise(function (res) { c.toBlob(function (b) { res(b); }, 'image/jpeg', 0.92); });
  }
  function today() { return new Date().toISOString().slice(0, 10); }
  function triesLeft() {
    try { var d = JSON.parse(localStorage.getItem('rwto_d') || '{}'); return d.d === today() ? Math.max(0, DAILY - (d.c || 0)) : DAILY; } catch (e) { return DAILY; }
  }
  function setTriesLeft(n) { try { localStorage.setItem('rwto_d', JSON.stringify({ d: today(), c: DAILY - n })); } catch (e) {} }

  /* ---------- state ---------- */
  var S = {
    cats: [], part: 'top', cat: null,
    photo: null,            // { im, url }
    sel: [],                // [{ p, detail, combo }]
    active: { top: null, bottom: null },
    views: {}, lookKey: '', angle: 0, busy: false
  };
  var el = {};

  function lookKey() { return [S.photo ? S.photo.url.slice(-24) : '', S.active.top, S.active.bottom].join('|'); }
  function find(id) { for (var i = 0; i < S.sel.length; i++) if (S.sel[i].p.id === id) return S.sel[i]; return null; }
  function partOf(p) { return p._part; }

  /* ---------- product picking ---------- */
  function toggle(p) {
    var it = find(p.id);
    if (it) {
      S.sel = S.sel.filter(function (x) { return x !== it; });
      if (S.active[partOf(p)] === p.id) {
        var other = S.sel.filter(function (x) { return partOf(x.p) === partOf(p); }).pop();
        S.active[partOf(p)] = other ? other.p.id : null;
      }
    } else {
      it = { p: p, detail: p.detail || false, combo: null };
      S.sel.push(it);
      S.active[partOf(p)] = p.id;
      track('TryOnPick', { id: p.id });
    }
    renderProducts(); renderTray(); renderBar(); renderStage();
  }

  function renderSeg() {
    el.seg.textContent = '';
    ['top', 'bottom'].forEach(function (part) {
      var n = S.sel.filter(function (x) { return partOf(x.p) === part; }).length;
      var b = h('button', { class: S.part === part ? 'on' : '', type: 'button', onclick: function () { S.part = part; S.cat = null; renderSeg(); renderChips(); renderProducts(); } },
        [part === 'top' ? T.tops : T.bottoms, n ? h('em', { text: String(n) }) : null]);
      el.seg.appendChild(b);
    });
  }
  function catsOfPart() { return S.cats.filter(function (c) { return c.part === S.part; }); }
  function renderChips() {
    var cs = catsOfPart(); if (!S.cat && cs[0]) S.cat = cs[0].k;
    el.chips.textContent = '';
    cs.forEach(function (c) {
      el.chips.appendChild(h('button', { type: 'button', class: S.cat === c.k ? 'on' : '', text: AR ? c.ar : c.en, onclick: function () { S.cat = c.k; renderChips(); renderProducts(); } }));
    });
  }
  /* live product data (name, price, sizes, stock) straight from the store, so the page never shows stale prices */
  function inStock(d) {
    if (!d || d.isActive === false || d.isHidden || d.status !== 'PUBLISHED' || !d.images || !d.images.length) return false;
    if (!d.trackStock) return true;
    var cs = d.combinations || [];
    if (!cs.length) return (d.stock || 0) > 0;
    return cs.some(function (c) { return c.isEnabled !== false && (c.stock || 0) > 0; });
  }
  function loadCat(c) {
    if (c._loading) return; c._loading = true;
    Promise.all(c.ids.map(function (id) {
      return fetch('/api/storefront/products/' + id, { headers: { accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    })).then(function (list) {
      c.items = list.filter(inStock).map(function (d) {
        return { id: d.id, ar: d.name, en: d.nameEn || d.name, price: d.price, cmp: d.comparePrice, img: d.images[0], slug: d.slugEn || d.slug, detail: d, _part: c.part };
      });
      if (S.cat === c.k) renderProducts();
    });
  }
  function renderProducts() {
    renderSeg();
    var c = S.cats.filter(function (x) { return x.k === S.cat; })[0];
    el.prods.textContent = '';
    if (!c) return;
    if (!c.items) {
      for (var sk = 0; sk < 6; sk++) el.prods.appendChild(h('div', { class: 'rwto-p' }, [h('div', { class: 'im' }), h('div', { class: 'nm', text: '…' })]));
      loadCat(c); return;
    }
    c.items.forEach(function (p) {
      p._part = c.part;
      var on = !!find(p.id);
      var pct = p.cmp && p.cmp > p.price ? Math.round((1 - p.price / p.cmp) * 100) : 0;
      var card = h('div', { class: 'rwto-p' + (on ? ' on' : '') }, [
        imgEl(p.img, 384, 'im'),
        pct ? h('span', { class: 'pct', text: (AR ? T.off + ' ' : '') + pct + '%' + (AR ? '' : ' ' + T.off) }) : null,
        h('span', { class: 'ck', text: '✓' }),
        h('div', { class: 'nm', text: AR ? p.ar : p.en }),
        h('div', { class: 'rwto-pr' }, [money(p.price), pct ? h('s', { text: money(p.cmp) }) : null]),
        h('button', { class: 'go', type: 'button', text: on ? T.picked : T.tryit, onclick: function () { toggle(p); } })
      ]);
      card.querySelector('.im').addEventListener('click', function () { toggle(p); });
      el.prods.appendChild(card);
    });
  }

  /* ---------- tray (selected pieces + sizes) ---------- */
  function combos(it) {
    var d = it.detail; if (!d || !d.combinations) return [];
    return d.combinations.filter(function (c) { return c.isEnabled !== false; }).sort(function (a, b) { return (a.sortOrder || 0) - (b.sortOrder || 0); });
  }
  function renderTray() {
    el.tray.textContent = '';
    el.trayTitle.textContent = T.tray + (S.sel.length ? ' (' + S.sel.length + ')' : '');
    if (!S.sel.length) { el.tray.appendChild(h('p', { class: 'rwto-sub', text: T.empty })); return; }
    S.sel.forEach(function (it) {
      var p = it.p, part = partOf(p), isOn = S.active[part] === p.id;
      var sz = h('div', { class: 'rwto-sz' + (it._miss && !it.combo ? ' miss' : '') });
      combos(it).forEach(function (c) {
        var o = (c.options && c.options[0]) || {}, out = it.detail.trackStock && (c.stock || 0) <= 0;
        var b = h('button', { type: 'button', class: it.combo === c ? 'on' : '', text: AR ? (o.label || c.key) : (o.labelEn || o.label || c.key), onclick: function () { it.combo = c; it._miss = false; renderTray(); renderBar(); } });
        if (out) b.setAttribute('disabled', '');
        sz.appendChild(b);
      });
      el.tray.appendChild(h('div', { class: 'rwto-it' }, [
        imgEl(p.img, 128),
        h('div', null, [
          h('div', { class: 'row' }, [h('p', { class: 'nm', text: AR ? p.ar : p.en }),
            h('button', { type: 'button', class: 'rwto-on' + (isOn ? ' on' : ''), text: (isOn ? '✓ ' : '') + T.onphoto, onclick: function () { S.active[part] = p.id; renderTray(); renderStage(); } })]),
          h('div', { class: 'row' }, [h('span', { class: 'rwto-pr', text: money(it.combo && it.combo.resolvedPrice ? it.combo.resolvedPrice : p.price) }),
            h('button', { type: 'button', class: 'rwto-mini', text: T.remove, onclick: function () { toggle(p); } })]),
          sz,
          it._miss && !it.combo ? h('div', { class: 'rwto-warn', text: T.choose_size }) : null
        ])
      ]));
    });
  }
  function total() { return S.sel.reduce(function (s, it) { return s + (it.combo && it.combo.resolvedPrice ? it.combo.resolvedPrice : it.p.price); }, 0); }
  function renderBar() {
    var n = S.sel.length, t = total();
    el.barSum.textContent = '';
    if (n) {
      el.barSum.appendChild(document.createTextNode(n + ' ' + (n > 1 ? T.pieces : T.piece)));
      el.barSum.appendChild(h('b', { text: money(t) }));
      if (t >= 99) el.barSum.appendChild(h('span', { class: 'rwto-ship', text: T.freeship }));
    }
    el.barBtn.textContent = n ? T.order : T.pickfirst;
    el.barBtn.className = n ? 'hot' : '';
  }

  /* ---------- cart ---------- */
  function cartItem(it) {
    var d = it.detail, c = it.combo, o = (c.options && c.options[0]) || {}, v = (d.variants && d.variants[0]) || {};
    var label = o.label || '', labelEn = o.labelEn || label;
    return {
      id: d.id + '|c:' + c.key + '|v:' + (v.id || '') + '=' + label,
      productId: d.id, name: d.name + ' (' + label + ')', nameEn: (d.nameEn || d.name) + ' (' + labelEn + ')',
      price: c.resolvedPrice || d.price, quantity: 1, imageUrl: (d.images && d.images[0]) || it.p.img,
      selectedVariant: label, selectedVariantEn: labelEn, selectedVariantOptions: [label],
      combinationId: c.id, combinationKey: c.key, sku: c.sku || d.sku, selectedAddons: [], isGift: false,
      comparePrice: c.resolvedComparePrice || d.comparePrice || null
    };
  }
  function order() {
    if (!S.sel.length) { el.pick.scrollIntoView({ behavior: 'smooth' }); return; }
    var miss = S.sel.filter(function (it) { return !it.combo; });
    if (miss.length) {
      // products we could not read live fall back to their own page
      var broken = miss.filter(function (it) { return it.detail === false || (it.detail && (!it.detail.combinations || !it.detail.combinations.length || (it.detail.variants || []).length !== 1)); });
      if (broken.length && broken.length === S.sel.length) { location.href = '/products/' + broken[0].p.slug; return; }
      miss.forEach(function (it) { it._miss = true; });
      renderTray(); el.trayCard.scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
    }
    try {
      var raw = localStorage.getItem(CART_KEY), data = raw ? JSON.parse(raw) : null;
      if (!data || !data.state) data = { state: { cart: [], favorites: [], storeId: S.sel[0].detail.storeId, selectedCity: null, selectedBranch: null, cartNote: '' }, version: 0 };
      if (!Array.isArray(data.state.cart)) data.state.cart = [];
      S.sel.forEach(function (it) {
        var ci = cartItem(it), ex = data.state.cart.filter(function (x) { return x.id === ci.id; })[0];
        if (ex) ex.quantity = (ex.quantity || 1) + 1; else data.state.cart.push(ci);
      });
      localStorage.setItem(CART_KEY, JSON.stringify(data));
      track('AddToCart', { content_ids: S.sel.map(function (it) { return it.p.id; }), content_type: 'product', value: total(), currency: 'SAR', num_items: S.sel.length });
      el.barBtn.textContent = '✓';
      setTimeout(function () { location.href = '/checkout'; }, 350);
    } catch (e) { location.href = '/products/' + S.sel[0].p.slug; }
  }

  /* ---------- photo ---------- */
  function setPhoto(src) {
    return loadImage(src).then(function (im) {
      S.photo = { im: im, url: src }; S.views = {}; S.lookKey = '';
      el.ph.textContent = ''; el.ph.appendChild(h('img', { src: src, alt: T.you }));
      el.galBtn.textContent = T.change;
      renderStage(); track('TryOnPhoto', {});
    });
  }
  function onFile(e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    setPhoto(URL.createObjectURL(f)).then(function () { el.pick.scrollIntoView({ behavior: 'smooth' }); });
    e.target.value = '';
  }

  /* ---------- try-on ---------- */
  function err(msg) { el.err.textContent = msg || ''; el.err.className = 'rwto-err' + (msg ? ' on' : ''); }
  function garmentBlob(id, isTop) {
    var it = find(id); if (!it) return Promise.resolve(null);
    return loadImage(it.p.img).then(function (im) { return toBlob(im, 504, isTop ? [0, 0.17, 1, 1] : null); }).catch(function () { return null; });
  }
  function generate(view) {
    if (S.busy) return;
    if (!S.photo) { err(T.need_photo); el.upCard.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (!S.active.top && !S.active.bottom) { err(T.need_piece); el.pick.scrollIntoView({ behavior: 'smooth' }); return; }
    if (triesLeft() <= 0) { err(T.e_limit); return; }
    err(''); S.busy = true; el.gen.setAttribute('disabled', ''); el.fab.className = 'rwto-fab';
    var key = lookKey(), base = view === 'front' ? null : S.views.front;
    var msgI = 0; el.scan.className = 'rwto-scan on'; el.scanTxt.textContent = T.working[0];
    var tick = setInterval(function () { msgI = Math.min(T.working.length - 1, msgI + 1); el.scanTxt.textContent = T.working[msgI]; }, 2200);
    var person = base ? loadImage(base).then(function (im) { return toBlob(im, 504); }) : toBlob(S.photo.im, 504);
    var face = base ? Promise.resolve(null) : toBlob(S.photo.im, 504, [0.2, 0, 0.8, 0.3]);
    Promise.all([person, garmentBlob(S.active.top, true), garmentBlob(S.active.bottom, false), face]).then(function (b) {
      var fd = new FormData();
      fd.append('person', b[0], 'person.jpg');
      if (b[1]) fd.append('top', b[1], 'top.jpg');
      if (b[2]) fd.append('bottom', b[2], 'bottom.jpg');
      if (b[3]) fd.append('face', b[3], 'face.jpg');
      fd.append('view', view);
      return fetch(API + '/tryon', { method: 'POST', body: fd });
    }).then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); }).then(function (o) {
      if (o.j && o.j.image) {
        if (key !== S.lookKey) { S.views = {}; S.lookKey = key; }
        S.views[view] = 'data:image/jpeg;base64,' + o.j.image;
        setTriesLeft(typeof o.j.remaining === 'number' ? o.j.remaining : Math.max(0, triesLeft() - 1));
        S.angle = view === 'front' ? 0 : view === 'side' ? 1 : 2;
        track('TryOnGenerated', { view: view });
      } else if (o.j && o.j.error === 'daily_limit') { setTriesLeft(0); err(T.e_limit); }
      else if (o.j && o.j.error === 'free_quota_reached') err(T.e_quota);
      else err(T.e_fail);
    }).catch(function () { err(T.e_fail); }).then(function () {
      clearInterval(tick); S.busy = false; el.scan.className = 'rwto-scan'; el.gen.removeAttribute('disabled'); renderStage();
    });
  }

  var VIEWS = ['front', 'side', 'back'];
  function renderStage() {
    var fw = el.stage.clientHeight * 0.86 * 0.75;
    el.stage.style.setProperty('--fw', fw + 'px');
    var r = fw * 0.2887, fresh = S.lookKey === lookKey() && !!S.views.front;
    el.turn.style.transform = 'translateZ(' + (-r) + 'px) rotateY(' + (-S.angle * 120) + 'deg)';
    VIEWS.forEach(function (v, i) {
      var f = el.faces[i]; f.textContent = '';
      f.style.transform = 'rotateY(' + (i * 120) + 'deg) translateZ(' + r + 'px)';
      var src = (fresh && S.views[v]) || (fresh && S.views.front) || (S.photo && S.photo.url);
      if (src) f.appendChild(h('img', { src: src, alt: '' }));
      else f.appendChild(h('div', { class: 'ov', style: 'background:none;color:#64748b;font-weight:800;font-size:40px' }, ['🧍']));
      if (fresh && v !== 'front' && !S.views[v]) {
        f.appendChild(h('div', { class: 'ov' }, [h('button', { type: 'button', text: '✨ ' + T.genview, onclick: function () { generate(v); } })]));
      }
    });
    Array.prototype.forEach.call(el.viewBtns.children, function (b, i) { b.className = S.angle === i ? 'on' : ''; });
    el.gen.textContent = S.views.front && !fresh ? T.regen : T.gen;
    el.gen.style.display = fresh ? 'none' : '';
    el.left.textContent = T.left.replace('{n}', String(triesLeft()));
    el.dragHint.textContent = fresh ? T.drag : '';
    el.buy.className = 'rwto-buy' + (fresh && S.sel.length ? ' on' : '');
    el.fab.className = 'rwto-fab' + (!fresh && !S.busy && (S.active.top || S.active.bottom) ? ' on' : '');
  }
  function bindDrag() {
    var sx = null, start = 0;
    el.stage.addEventListener('pointerdown', function (e) { if (e.target.tagName === 'BUTTON') return; sx = e.clientX; start = S.angle; el.turn.className = 'rwto-turn drag'; });
    window.addEventListener('pointermove', function (e) {
      if (sx === null) return;
      var d = (e.clientX - sx) / (el.stage.clientWidth * 0.6), fw = el.stage.clientHeight * 0.86 * 0.75, r = fw * 0.2887;
      el.turn.style.transform = 'translateZ(' + (-r) + 'px) rotateY(' + (-(start - d) * 120) + 'deg)';
      el.turn._d = d;
    });
    window.addEventListener('pointerup', function () {
      if (sx === null) return; sx = null; el.turn.className = 'rwto-turn';
      var d = el.turn._d || 0; el.turn._d = 0;
      if (Math.abs(d) > 0.18) S.angle = ((start - Math.sign(d)) % 3 + 3) % 3;
      renderStage();
    });
    window.addEventListener('resize', renderStage);
  }

  /* ---------- build ---------- */
  function build(root) {
    var style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
    var fileCam = h('input', { type: 'file', accept: 'image/*', capture: 'environment', style: 'display:none', onchange: onFile });
    var fileGal = h('input', { type: 'file', accept: 'image/*', style: 'display:none', onchange: onFile });
    el.ph = h('div', { class: 'rwto-ph' }, ['🧍']);
    el.galBtn = h('button', { type: 'button', class: 'rwto-b alt', text: T.gal, onclick: function () { fileGal.click(); } });
    el.upCard = h('div', { class: 'rwto-card' }, [
      h('h2', { class: 'rwto-h' }, [h('i', { text: '1' }), T.up_t]), h('p', { class: 'rwto-sub', text: T.up_s }),
      h('div', { class: 'rwto-up' }, [el.ph, h('div', null, [
        h('div', { class: 'rwto-btns' }, [h('button', { type: 'button', class: 'rwto-b', text: T.cam, onclick: function () { fileCam.click(); } }), el.galBtn]),
        h('button', { type: 'button', class: 'rwto-link', text: T.model, onclick: function () { setPhoto(SAMPLE_MODEL).then(function () { el.pick.scrollIntoView({ behavior: 'smooth' }); }); } }),
        h('p', { class: 'rwto-priv', text: T.priv })
      ])]), fileCam, fileGal
    ]);
    el.seg = h('div', { class: 'rwto-seg' }); el.chips = h('div', { class: 'rwto-chips' }); el.prods = h('div', { class: 'rwto-prods' });
    el.pick = h('div', { class: 'rwto-card' }, [h('h2', { class: 'rwto-h' }, [h('i', { text: '2' }), T.pick_t]), h('p', { class: 'rwto-sub', text: T.pick_s }), el.seg, el.chips, el.prods]);

    el.turn = h('div', { class: 'rwto-turn' }); el.faces = VIEWS.map(function () { var f = h('div', { class: 'rwto-face' }); el.turn.appendChild(f); return f; });
    el.scanTxt = h('span'); el.scan = h('div', { class: 'rwto-scan' }, [el.scanTxt]);
    el.stage = h('div', { class: 'rwto-stage' }, [h('div', { class: 'rwto-floor' }), el.turn, el.scan]);
    el.viewBtns = h('div', { class: 'rwto-views' }, VIEWS.map(function (v, i) { return h('button', { type: 'button', text: T[v], onclick: function () { S.angle = i; renderStage(); } }); }));
    el.gen = h('button', { type: 'button', class: 'rwto-gen', text: T.gen, onclick: function () { generate('front'); } });
    el.left = h('span'); el.dragHint = h('span'); el.err = h('div', { class: 'rwto-err' });
    el.buy = h('button', { type: 'button', class: 'rwto-buy', text: T.buy, onclick: order });
    el.fab = h('button', { type: 'button', class: 'rwto-fab', text: T.fab, onclick: function () { el.stage.scrollIntoView({ behavior: 'smooth', block: 'center' }); generate('front'); } });
    var stageCard = h('div', { class: 'rwto-card' }, [h('h2', { class: 'rwto-h' }, [h('i', { text: '3' }), T.st_t]), el.stage, el.viewBtns, el.gen, el.buy, el.err,
      h('div', { class: 'rwto-meta' }, [el.left, el.dragHint]), h('p', { class: 'rwto-note', text: T.note })]);
    el.trayTitle = h('h2', { class: 'rwto-h', text: T.tray }); el.tray = h('div');
    el.trayCard = h('div', { class: 'rwto-card' }, [el.trayTitle, el.tray]);

    el.barSum = h('div', { class: 'sum' }); el.barBtn = h('button', { type: 'button', onclick: order });
    var bar = h('div', { class: 'rwto-bar' }, [h('div', null, [el.barSum, el.barBtn])]);

    var app = h('div', { class: 'rwto', dir: AR ? 'rtl' : 'ltr' }, [
      h('div', { class: 'rwto-hero' }, [h('div', { class: 'rwto-badge', text: T.badge }), h('h1', null, [T.h1a, h('span', { text: T.h1b })]), h('p', { text: T.sub }),
        h('button', { type: 'button', class: 'rwto-cta', text: T.start, onclick: function () { el.upCard.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }),
        h('div', { class: 'rwto-steps' }, [T.s1, T.s2, T.s3].map(function (s, i) { return h('span', null, [h('b', { text: String(i + 1) }), s]); }))]),
      h('div', { class: 'rwto-grid' }, [h('div', null, [el.upCard, el.pick]), h('div', { class: 'rwto-side' }, [stageCard, el.trayCard])]),
      h('div', { style: 'padding:0 12px' }, [h('div', { class: 'rwto-trust' }, [T.t1, T.t2, T.t3, T.t4].map(function (t) { return h('span', { text: t }); }))])
    ]);
    root.textContent = ''; root.appendChild(app); document.body.appendChild(bar); document.body.appendChild(el.fab);
    bindDrag(); renderSeg(); renderChips(); renderProducts(); renderTray(); renderBar(); renderStage();
    // hide the store's own fixed bottom tab bar on this page so it does not cover the order button
    setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll('nav,div,footer'), function (n) {
        if (n === bar || n === el.fab || bar.contains(n) || n.contains(bar)) return;
        var cs = getComputedStyle(n);
        if (cs.position === 'fixed' && parseFloat(cs.bottom) === 0 && n.offsetHeight > 30 && n.offsetHeight < 110 && n.offsetWidth > window.innerWidth * 0.8) n.style.display = 'none';
      });
    }, 1200);
  }

  function start() {
    var root = document.querySelector('.rwto-mount');
    if (!root && window.__RWTO_FORCE) { root = h('div', { class: 'rwto-mount', style: 'position:fixed;inset:0;overflow:auto;background:#f6f8fc;z-index:2147482000' }); document.body.appendChild(root); }
    if (!root) return;
    fetch(API + '/catalog.json').then(function (r) { return r.json(); }).then(function (cats) {
      S.cats = (cats || []).filter(function (c) { return c.ids && c.ids.length; });
      build(root); track('TryOnView', {});
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
