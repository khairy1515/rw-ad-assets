/* RW TRY-ON standalone page app v1 — built from app.js by build_standalone.py, do not edit by hand.
 * Runs on the Worker's own page (/try). The order is handed to riversworld.net at checkout time.
 */
(function () {
  'use strict';
  if (window.__RWTO_LOADED) return;
  window.__RWTO_LOADED = true;

  var API = location.origin, STORE = 'https://riversworld.net';
  var CART_KEY = 'shofni-v2-cart';
  var DAILY = 50;
  var SPIN_ON = false; // side and rear views (360 spin) are off: the engine changed the person's face in them. Front view only.
  var SAMPLE_MODEL = '/uploads/cmt7oolr8000011chg2aqco5f/1797230200709-xyafz7i-ES226-MPO1036-YLW_2.jpg';
  var AR = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') !== 0;
  var SAR = AR ? '\u0631.\u0633' : 'SAR';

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
    left: 'باقي لك {n} تجارب مجانية اليوم', drag: 'اسحب للتدوير بحرية ↔',
    spin: '↻ جرّب عرض 3D مرة ثانية', tab_photo: '📷 صورتك', tab_3d: '↻ 3D', spinning: '3D ↻ {n}/8', rm: 'حذف صورتي', save: '⬇ احفظ الصورة', e_spin: 'ما قدرنا نجهّز الدوران. جرّب مرة ثانية.',
    front: 'أمام', side: 'جانب', back: 'خلف',
    genview: 'شوف هذه الزاوية', working: ['نجهّز صورتك…', 'نلبّسك القطع…', 'اللمسات الأخيرة…'],
    need_photo: 'ارفع صورتك أولاً', need_piece: 'اختر قطعة واحدة على الأقل',
    e_limit: 'خلصت تجاربك المجانية اليوم. ارجع بكرة، والطقم جاهز للطلب الآن.',
    e_quota: 'التجربة عليها ضغط كبير الآن. جرّب بعد شوي، وتقدر تطلب الطقم مباشرة.',
    e_fail: 'ما قدرنا نجهّز الصورة. جرّب مرة ثانية.',
    note: 'الصورة تقريبية بالذكاء الاصطناعي لتوضيح الشكل واللون، ولا تُظهر الشعار والتفاصيل الصغيرة. المقاس يُختار من جدول المقاسات.',
    tray: 'قطعك المختارة', size: 'المقاس', choose_size: 'اختر المقاس', onphoto: 'على الصورة', remove: 'حذف',
    empty: 'ما اخترت قطع بعد. اختر من فوق وشوفها عليك.',
    pieces: 'قطع', piece: 'قطعة', total: 'الإجمالي', order: 'اطلب الطقم الآن 🛒', pickfirst: 'اختر قطعك للبدء',
    freeship: '📦 شحن مجاني على طلبك', t1: '🚚 يشحن في نفس اليوم', t2: '📦 شحن مجاني فوق 149 ريال', t3: '🔄 تبديل مجاني', t4: '🔒 دفع آمن',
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
    left: '{n} free try-ons left today', drag: 'Drag to rotate freely ↔',
    spin: '↻ Try the 3D view again', tab_photo: '📷 Your photo', tab_3d: '↻ 3D', spinning: '3D ↻ {n}/8', rm: 'Remove my photo', save: '⬇ Save image', e_spin: 'We could not prepare the spin. Please try again.',
    front: 'Front', side: 'Side', back: 'Back',
    genview: 'See this angle', working: ['Preparing your photo…', 'Dressing you…', 'Final touches…'],
    need_photo: 'Upload your photo first', need_piece: 'Pick at least one piece',
    e_limit: 'You have used today\u2019s free try-ons. Come back tomorrow. Your outfit is ready to order now.',
    e_quota: 'The try-on is very busy right now. Try again shortly, or order the outfit directly.',
    e_fail: 'We could not prepare the image. Please try again.',
    note: 'AI preview of the fit and colour. Logos and small details are not shown. Choose your size from the size guide.',
    tray: 'Your pieces', size: 'Size', choose_size: 'Choose size', onphoto: 'On photo', remove: 'Remove',
    empty: 'No pieces yet. Pick some above and see them on you.',
    pieces: 'pieces', piece: 'piece', total: 'Total', order: 'Order the outfit now 🛒', pickfirst: 'Pick your pieces to start',
    freeship: '📦 Free shipping on your order', t1: '🚚 Ships the same day', t2: '📦 Free shipping over SAR 149', t3: '🔄 Free exchange', t4: '🔒 Secure payment',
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
'.rwto-stage{position:relative;height:min(66vh,540px);perspective:1100px;border-radius:18px;background:radial-gradient(ellipse at 50% 18%,#f4f6fb,#e3e8f4 55%,#cfd8ee);overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none}.rwto-stage.spin{cursor:grab}.rwto-stage.spin:active{cursor:grabbing}' +
'.rwto-face{position:absolute;top:4%;left:50%;height:88%;aspect-ratio:3/4;transform:translateX(-50%);border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 22px 40px rgba(11,29,81,.28);transform-style:preserve-3d;will-change:transform}.rwto-stage.spin .rwto-face{aspect-ratio:2/3;background:#e6e8ee}.rwto-face img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;-webkit-user-drag:none}.rwto-face .ph{position:absolute;inset:0;display:grid;place-items:center;font-size:40px}.rwto-deg{position:absolute;top:10px;inset-inline-end:10px;z-index:4;background:rgba(11,29,81,.78);color:#fff;font-weight:800;font-size:12px;border-radius:999px;padding:4px 10px;display:none}.rwto-stage.spin .rwto-deg{display:block}.rwto-deg.load{display:block;background:#f5b301;color:#1a1300;animation:rwtopulse 1.2s ease-in-out infinite}.rwto-save{display:none;background:none;border:0;color:var(--blue);font-weight:800;font-size:13.5px;text-decoration:underline;padding:10px 0 0;width:100%;text-align:center}.rwto-save.on{display:block}' +
'.rwto-floor{position:absolute;bottom:3%;left:50%;width:46%;height:18px;margin-left:-23%;border-radius:50%;background:radial-gradient(ellipse,rgba(11,29,81,.35),transparent 70%);filter:blur(4px)}' +
'.rwto-scan{position:absolute;inset:0;display:none;z-index:5;background:rgba(5,12,38,.55);color:#fff;place-items:center;text-align:center;font-weight:800}.rwto-scan.on{display:grid}.rwto-scan:before{content:"";position:absolute;left:0;right:0;height:90px;background:linear-gradient(180deg,transparent,rgba(245,179,1,.55),transparent);animation:rwtoscan 1.6s linear infinite}@keyframes rwtoscan{0%{top:-90px}100%{top:100%}}.rwto-scan span{position:relative;font-size:16px;padding:0 20px}' +
'.rwto-views{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px}.rwto-views button{border:1.5px solid var(--line);background:#fff;border-radius:11px;padding:10px 4px;font-weight:800;font-size:14px;color:var(--ink)}.rwto-views button.on{background:var(--navy);color:#fff;border-color:var(--navy)}.rwto-spinbtn{display:none;width:100%;margin-top:10px;background:linear-gradient(135deg,#f5b301,#ffd24d);color:#1a1300;border:0;border-radius:14px;font-weight:900;font-size:16.5px;padding:14px;min-height:54px;box-shadow:0 8px 22px rgba(245,179,1,.4)}.rwto-spinbtn.on{display:block}' +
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
  function thumb(u, w) { return /^https?:/.test(u) ? u : STORE + u; }
  /* same-origin copy of a store image, so it can be drawn on a canvas */
  function cv(u, w) { return /^(data:|blob:)/.test(u) ? u : API + '/img?u=' + encodeURIComponent(u) + '&w=' + (w || 640); }
  function imgEl(u, w, cls) {
    var im = h('img', { class: cls || '', loading: 'lazy', alt: '' });
    im.onerror = function () { im.onerror = null; im.src = cv(u, w); };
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
    views: {}, lookKey: '', busy: false,
    spin: null, mode: 'photo', rot: 0, tilt: 0, auto: false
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
      it = { p: p, combo: null };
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
  /* products of a category arrive ready-made (name, price, sizes, stock) from the backend's cache */
  function loadCat(c) {
    if (c._loading) return; c._loading = true;
    fetch(API + '/cat/' + c.k).then(function (r) { return r.json(); }).then(function (items) {
      c.items = Array.isArray(items) ? items : [];
      if (S.cat === c.k) renderProducts();
    }).catch(function () { c._loading = false; });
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
  function combos(it) { return it.p.c || []; }
  function renderTray() {
    el.tray.textContent = '';
    el.trayTitle.textContent = T.tray + (S.sel.length ? ' (' + S.sel.length + ')' : '');
    if (!S.sel.length) { el.tray.appendChild(h('p', { class: 'rwto-sub', text: T.empty })); return; }
    S.sel.forEach(function (it) {
      var p = it.p, part = partOf(p), isOn = S.active[part] === p.id;
      var sz = h('div', { class: 'rwto-sz' + (it._miss && !it.combo ? ' miss' : '') });
      combos(it).forEach(function (c) {
        var out = (c.s || 0) <= 0;
        var b = h('button', { type: 'button', class: it.combo === c ? 'on' : '', text: AR ? c.l : c.le, onclick: function () { it.combo = c; it._miss = false; renderTray(); renderBar(); } });
        if (out) b.setAttribute('disabled', '');
        sz.appendChild(b);
      });
      el.tray.appendChild(h('div', { class: 'rwto-it' }, [
        imgEl(p.img, 128),
        h('div', null, [
          h('div', { class: 'row' }, [h('p', { class: 'nm', text: AR ? p.ar : p.en }),
            h('button', { type: 'button', class: 'rwto-on' + (isOn ? ' on' : ''), text: (isOn ? '✓ ' : '') + T.onphoto, onclick: function () { S.active[part] = p.id; renderTray(); renderStage(); } })]),
          h('div', { class: 'row' }, [h('span', { class: 'rwto-pr', text: money(it.combo && it.combo.p ? it.combo.p : p.price) }),
            h('button', { type: 'button', class: 'rwto-mini', text: T.remove, onclick: function () { toggle(p); } })]),
          sz,
          it._miss && !it.combo ? h('div', { class: 'rwto-warn', text: T.choose_size }) : null
        ])
      ]));
    });
  }
  function total() { return S.sel.reduce(function (s, it) { return s + (it.combo && it.combo.p ? it.combo.p : it.p.price); }, 0); }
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
    var p = it.p, c = it.combo;
    return {
      id: p.id + '|c:' + c.k + '|v:' + p.vid + '=' + c.l,
      productId: p.id, name: p.ar + ' (' + c.l + ')', nameEn: p.en + ' (' + c.le + ')',
      price: c.p || p.price, quantity: 1, imageUrl: p.img,
      selectedVariant: c.l, selectedVariantEn: c.le, selectedVariantOptions: [c.l],
      combinationId: c.id, combinationKey: c.k, sku: c.sku || p.sku, selectedAddons: [], isGift: false,
      comparePrice: c.cp || p.cmp || null
    };
  }
  function order() {
    if (!S.sel.length) { el.pick.scrollIntoView({ behavior: 'smooth' }); return; }
    var miss = S.sel.filter(function (it) { return !it.combo; });
    if (miss.length) {
      // products we could not read live fall back to their own page
      var broken = miss.filter(function (it) { return !it.p.vid || !(it.p.c || []).length; });
      if (broken.length && broken.length === S.sel.length) { location.href = STORE + '/products/' + broken[0].p.slug; return; }
      miss.forEach(function (it) { it._miss = true; });
      renderTray(); el.trayCard.scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
    }
    try {
      // hand the chosen pieces and sizes to the store, which puts them in the cart and opens checkout
      var tok = btoa(JSON.stringify(S.sel.map(function (it) { return [it.p.id, it.combo.k]; }))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      track('AddToCart', { content_ids: S.sel.map(function (it) { return it.p.id; }), content_type: 'product', value: total(), currency: 'SAR', num_items: S.sel.length });
      el.barBtn.textContent = '\u2713';
      var ov = h('div', { style: 'position:fixed;inset:0;z-index:2147483600;background:#0b1d51;color:#fff;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;text-align:center;padding:24px;font-family:inherit' }, [
        h('b', { style: 'font-size:22px;font-weight:900', text: AR ? '\u062c\u0627\u0631\u064a \u062a\u062d\u0648\u064a\u0644\u0643 \u0644\u0625\u062a\u0645\u0627\u0645 \u0627\u0644\u0637\u0644\u0628\u2026' : 'Taking you to checkout\u2026' }),
        h('span', { style: 'font-size:15px;opacity:.85', text: AR ? '\u0642\u0637\u0639\u0643 \u0648\u0645\u0642\u0627\u0633\u0627\u062a\u0643 \u0645\u062d\u0641\u0648\u0638\u0629\u060c \u062b\u0648\u0627\u0646\u064d \u0648\u062a\u0643\u0648\u0646 \u0641\u064a \u0635\u0641\u062d\u0629 \u0627\u0644\u062f\u0641\u0639' : 'Your pieces and sizes are saved. This takes a few seconds.' })]);
      document.body.appendChild(ov);
      window.addEventListener('pageshow', function (e) { if (e.persisted) { ov.remove(); renderBar(); } });
      setTimeout(function () { location.href = STORE + '/pages/try-on#rwto-order=' + tok; }, 250);
    } catch (e) { location.href = STORE + '/products/' + S.sel[0].p.slug; }
  }

  /* ---------- photo ---------- */
  function setPhoto(src) {
    return loadImage(src).then(function (im) {
      S.photo = { im: im, url: src }; S.views = {}; S.lookKey = ''; S.spin = null; S.mode = 'photo';
      el.upPh.textContent = ''; el.upPh.appendChild(h('img', { src: src, alt: T.you }));
      el.galBtn.textContent = T.change; el.rm.style.display = '';
      renderStage(); track('TryOnPhoto', {});
    });
  }
  function onFile(e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    setPhoto(URL.createObjectURL(f)).then(function () {
      el.pick.scrollIntoView({ behavior: 'smooth' });
      // keep a small copy on this device only, so the customer does not upload again next visit
      toBlob(S.photo.im, 640).then(function (b) { var fr = new FileReader(); fr.onload = function () { try { localStorage.setItem('rwto_photo', fr.result); } catch (e) {} }; fr.readAsDataURL(b); });
    });
    e.target.value = '';
  }

  /* ---------- try-on ---------- */
  function err(msg) { el.err.textContent = msg || ''; el.err.className = 'rwto-err' + (msg ? ' on' : ''); }
  function garmentBlob(id, isTop) {
    var it = find(id); if (!it) return Promise.resolve(null);
    return loadImage(cv(it.p.img, 640)).then(function (im) { return toBlob(im, 504, isTop ? [0, 0.17, 1, 1] : null); }).catch(function () { return null; });
  }
  function callTryOn(fd) {
    return fetch(API + '/tryon', { method: 'POST', body: fd }).then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j || {} }; }); });
  }
  function generate() {
    if (S.busy) return;
    if (!S.photo) { err(T.need_photo); el.upCard.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (!S.active.top && !S.active.bottom) { err(T.need_piece); el.pick.scrollIntoView({ behavior: 'smooth' }); return; }
    if (triesLeft() <= 0) { err(T.e_limit); return; }
    err(''); S.busy = true; el.gen.setAttribute('disabled', ''); el.fab.className = 'rwto-fab';
    var key = lookKey(), want3d = false;
    var msgI = 0; el.scan.className = 'rwto-scan on'; el.scanTxt.textContent = T.working[0];
    var tick = setInterval(function () { msgI = Math.min(T.working.length - 1, msgI + 1); el.scanTxt.textContent = T.working[msgI]; }, 2200);
    Promise.all([toBlob(S.photo.im, 504), garmentBlob(S.active.top, true), garmentBlob(S.active.bottom, false), toBlob(S.photo.im, 504, [0.2, 0, 0.8, 0.3])]).then(function (b) {
      var fd = new FormData();
      fd.append('person', b[0], 'person.jpg');
      if (b[1]) fd.append('top', b[1], 'top.jpg');
      if (b[2]) fd.append('bottom', b[2], 'bottom.jpg');
      if (b[3]) fd.append('face', b[3], 'face.jpg');
      fd.append('view', 'front'); if (SPIN_ON) fd.append('want3d', '1');
      return callTryOn(fd);
    }).then(function (o) {
      if (o.j.image) {
        S.views = { front: 'data:image/jpeg;base64,' + o.j.image }; S.lookKey = key; S.spin = null; S.mode = 'photo';
        S.no3d = !SPIN_ON || o.j.auto3d === false; S.spinFail = false; want3d = !S.no3d;
        setTriesLeft(typeof o.j.remaining === 'number' ? o.j.remaining : Math.max(0, triesLeft() - 1));
        track('TryOnGenerated', { view: 'front' });
      } else if (o.j.error === 'daily_limit') { setTriesLeft(0); err(T.e_limit); }
      else if (o.j.error === 'free_quota_reached') err(T.e_quota);
      else err(T.e_fail);
    }).catch(function () { err(T.e_fail); }).then(function () {
      clearInterval(tick); S.busy = false; el.scan.className = 'rwto-scan'; el.gen.removeAttribute('disabled'); renderStage();
      if (want3d) generateSpin(); // the 3D spin builds itself in the background while the photo is already on screen
    });
  }

  /* 360 spin: eight angle frames made from the finished front image, then a free drag-to-rotate viewer */
  var ANGLES = ['a0', 'a45', 'a90', 'a135', 'a180', 'a225', 'a270', 'a315'];
  function generateSpin() {
    if (!SPIN_ON) return;
    if (!S.views.front || S.spinKey === S.lookKey) return;
    if (S.spin) { S.mode = 'spin'; S.auto = true; renderStage(); return; }
    err(''); S.spinFail = false;
    var key = S.spinKey = S.lookKey, done = 0, frames = [], quota = false;
    function pill() { if (key === S.lookKey) { el.deg.className = 'rwto-deg load'; el.deg.textContent = T.spinning.replace('{n}', String(done)); } }
    pill(); renderStage();
    loadImage(S.views.front).then(function (im) { return toBlob(im, 504); }).then(function (pb) {
      return Promise.all(ANGLES.map(function (v, i) {
        var fd = new FormData(); fd.append('person', pb, 'person.jpg'); fd.append('view', v);
        return callTryOn(fd).then(function (o) {
          if (o.j.image) frames[i] = 'data:image/jpeg;base64,' + o.j.image;
          else if (o.j.error === 'free_quota_reached') quota = true;
        }).catch(function () {}).then(function () { done++; pill(); });
      }));
    }).catch(function () {}).then(function () {
      if (S.spinKey === key) S.spinKey = null;
      if (key !== S.lookKey) { renderStage(); return; } // the customer already moved on to another look
      el.deg.className = 'rwto-deg';
      if (frames.filter(Boolean).length >= 6) {
        for (var i = 0; i < 8; i++) if (!frames[i]) frames[i] = frames[(i + 7) % 8] || frames[(i + 1) % 8];
        S.spin = frames; S.mode = 'spin'; S.rot = 0; S.tilt = 0; S.auto = true;
        track('TryOnSpin', {});
      } else { S.spinFail = !quota; S.no3d = quota; }
      renderStage();
    });
  }

  /* a short cross-dissolve around the midpoint: two different frames never sit half-mixed on screen */
  function smooth(x) { x = Math.max(0, Math.min(1, (x - 0.4) / 0.2)); return x * x * (3 - 2 * x); }
  function drawSpin() {
    if (!S.spin) return;
    var a = ((S.rot % 360) + 360) % 360, i = Math.floor(a / 45) % 8, f = (a - i * 45) / 45;
    if (el.imgA._i !== i) { el.imgA.src = S.spin[i]; el.imgA._i = i; }
    var j = (i + 1) % 8;
    if (el.imgB._i !== j) { el.imgB.src = S.spin[j]; el.imgB._i = j; }
    el.imgB.style.opacity = String(smooth(f));
    el.face.style.transform = 'translateX(-50%) rotateX(' + S.tilt.toFixed(1) + 'deg)';
    el.deg.textContent = Math.round(a) + '°';
  }
  function renderStage() {
    var fresh = S.lookKey === lookKey() && !!S.views.front, spin = fresh && S.mode === 'spin' && !!S.spin;
    el.stage.className = 'rwto-stage' + (spin ? ' spin' : '');
    var spinBusy = !!S.spinKey && S.spinKey === S.lookKey;
    if (!spinBusy) el.deg.className = 'rwto-deg';
    el.imgA.style.display = el.imgB.style.display = el.ph.style.display = 'none';
    if (spin) {
      el.imgA.style.display = el.imgB.style.display = ''; el.imgA._i = el.imgB._i = -1; drawSpin();
    } else {
      el.face.style.transform = 'translateX(-50%)';
      var src = (fresh && S.views.front) || (S.photo && S.photo.url);
      if (src) { el.imgA.style.display = ''; el.imgA._i = -1; el.imgA.src = src; el.imgB.style.opacity = '0'; }
      else el.ph.style.display = '';
    }
    el.viewBtns.style.display = fresh && S.spin ? '' : 'none';
    el.viewBtns.children[0].className = spin ? '' : 'on'; el.viewBtns.children[1].className = spin ? 'on' : '';
    el.spinBtn.className = 'rwto-spinbtn' + (fresh && !S.spin && S.spinFail && !spinBusy ? ' on' : '');
    el.save.className = 'rwto-save' + (fresh ? ' on' : '');
    el.gen.textContent = S.views.front && !fresh ? T.regen : T.gen;
    el.gen.style.display = fresh ? 'none' : '';
    el.left.textContent = T.left.replace('{n}', String(triesLeft()));
    el.dragHint.textContent = spin ? T.drag : '';
    el.buy.className = 'rwto-buy' + (fresh && S.sel.length ? ' on' : '');
    el.fab.className = 'rwto-fab' + (!fresh && !S.busy && (S.active.top || S.active.bottom) ? ' on' : '');
  }
  function bindDrag() {
    var down = false, lx = 0, ly = 0, vel = 0, last = 0, autoT = 0, wasAuto = false;
    function spinning() { return el.stage.className.indexOf('spin') > -1; }
    el.stage.addEventListener('pointerdown', function (e) {
      if (!spinning()) return;
      down = true; S.auto = false; lx = e.clientX; ly = e.clientY; vel = 0;
      try { el.stage.setPointerCapture(e.pointerId); } catch (x) {}
    });
    el.stage.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - lx, dy = e.clientY - ly, k = 300 / Math.max(240, el.stage.clientWidth);
      S.rot += dx * k; vel = dx * k;
      S.tilt = Math.max(-14, Math.min(14, S.tilt - dy * 0.12));
      lx = e.clientX; ly = e.clientY; drawSpin();
    });
    function up() { down = false; }
    el.stage.addEventListener('pointerup', up); el.stage.addEventListener('pointercancel', up);
    function frame(t) {
      var dt = last ? Math.min(50, t - last) : 16; last = t;
      if (S.auto && !wasAuto) autoT = Math.round(S.rot / 45) * 900;
      wasAuto = S.auto;
      if (spinning() && !down) {
        if (S.auto) {
          // show-off turn: hold each angle briefly, then glide to the next one
          autoT += dt; var st = Math.floor(autoT / 900), p = Math.max(0, (autoT % 900 - 550) / 350);
          S.rot = (st + p * p * (3 - 2 * p)) * 45; drawSpin();
        } else if (Math.abs(vel) > 0.05) { vel = Math.max(-14, Math.min(14, vel)); S.rot += vel; vel *= 0.9; S.tilt *= 0.95; drawSpin(); }
        else {
          // settle on the nearest real angle
          var target = Math.round(S.rot / 45) * 45;
          if (Math.abs(target - S.rot) > 0.2 || Math.abs(S.tilt) > 0.2) { S.rot += (target - S.rot) * 0.18; S.tilt *= 0.9; drawSpin(); }
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- build ---------- */
  function build(root) {
    var style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
    var fileCam = h('input', { type: 'file', accept: 'image/*', capture: 'environment', style: 'display:none', onchange: onFile });
    var fileGal = h('input', { type: 'file', accept: 'image/*', style: 'display:none', onchange: onFile });
    el.upPh = h('div', { class: 'rwto-ph' }, ['🧍']);
    el.galBtn = h('button', { type: 'button', class: 'rwto-b alt', text: T.gal, onclick: function () { fileGal.click(); } });
    el.upCard = h('div', { class: 'rwto-card' }, [
      h('h2', { class: 'rwto-h' }, [h('i', { text: '1' }), T.up_t]), h('p', { class: 'rwto-sub', text: T.up_s }),
      h('div', { class: 'rwto-up' }, [el.upPh, h('div', null, [
        h('div', { class: 'rwto-btns' }, [h('button', { type: 'button', class: 'rwto-b', text: T.cam, onclick: function () { fileCam.click(); } }), el.galBtn]),
        h('button', { type: 'button', class: 'rwto-link', text: T.model, onclick: function () { setPhoto(cv(SAMPLE_MODEL, 828)).then(function () { el.pick.scrollIntoView({ behavior: 'smooth' }); }); } }),
        el.rm = h('button', { type: 'button', class: 'rwto-mini', style: 'display:none;margin-inline-start:12px', text: T.rm, onclick: function () {
          try { localStorage.removeItem('rwto_photo'); } catch (e) {}
          S.photo = null; S.views = {}; S.lookKey = ''; S.spin = null; S.mode = 'photo';
          el.upPh.textContent = '🧍'; el.galBtn.textContent = T.gal; el.rm.style.display = 'none'; renderStage();
        } }),
        h('p', { class: 'rwto-priv', text: T.priv })
      ])]), fileCam, fileGal
    ]);
    el.seg = h('div', { class: 'rwto-seg' }); el.chips = h('div', { class: 'rwto-chips' }); el.prods = h('div', { class: 'rwto-prods' });
    el.pick = h('div', { class: 'rwto-card' }, [h('h2', { class: 'rwto-h' }, [h('i', { text: '2' }), T.pick_t]), h('p', { class: 'rwto-sub', text: T.pick_s }), el.seg, el.chips, el.prods]);

    el.imgA = h('img', { alt: '', draggable: 'false' }); el.imgB = h('img', { alt: '', draggable: 'false', style: 'opacity:0' });
    el.ph = h('div', { class: 'ph', text: '🧍' }); el.face = h('div', { class: 'rwto-face' }, [el.imgA, el.imgB, el.ph]); el.deg = h('span', { class: 'rwto-deg', text: '0°' });
    el.scanTxt = h('span'); el.scan = h('div', { class: 'rwto-scan' }, [el.scanTxt]);
    el.stage = h('div', { class: 'rwto-stage' }, [h('div', { class: 'rwto-floor' }), el.face, el.deg, el.scan]);
    el.viewBtns = h('div', { class: 'rwto-views' }, [
      h('button', { type: 'button', text: T.tab_photo, onclick: function () { S.mode = 'photo'; renderStage(); } }),
      h('button', { type: 'button', text: T.tab_3d, onclick: function () { S.mode = 'spin'; S.auto = true; renderStage(); } })]);
    el.spinBtn = h('button', { type: 'button', class: 'rwto-spinbtn', text: T.spin, onclick: generateSpin });
    el.gen = h('button', { type: 'button', class: 'rwto-gen', text: T.gen, onclick: function () { generate(); } });
    el.left = h('span'); el.dragHint = h('span'); el.err = h('div', { class: 'rwto-err' });
    el.buy = h('button', { type: 'button', class: 'rwto-buy', text: T.buy, onclick: order });
    el.save = h('button', { type: 'button', class: 'rwto-save', text: T.save, onclick: function () {
      var src = (S.mode === 'spin' && S.spin) ? S.spin[Math.round((((S.rot % 360) + 360) % 360) / 45) % 8] : S.views.front;
      if (!src) return;
      fetch(src).then(function (r) { return r.blob(); }).then(function (b) {
        var f = new File([b], 'riversworld-look.jpg', { type: 'image/jpeg' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] });
        var u = URL.createObjectURL(b), l = h('a', { href: u, download: 'riversworld-look.jpg' }); document.body.appendChild(l); l.click(); l.remove();
      }).catch(function () {});
      track('TryOnSave', {});
    } });
    el.fab = h('button', { type: 'button', class: 'rwto-fab', text: T.fab, onclick: function () { el.stage.scrollIntoView({ behavior: 'smooth', block: 'center' }); generate(); } });
    var stageCard = h('div', { class: 'rwto-card' }, [h('h2', { class: 'rwto-h' }, [h('i', { text: '3' }), T.st_t]), el.stage, el.viewBtns, el.gen, el.spinBtn, el.buy, el.save, el.err,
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
    el.app = app; el.bar = bar;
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

  function findRoot() {
    var root = document.querySelector('.rwto-mount');
    if (!root && window.__RWTO_FORCE && document.body) { root = h('div', { class: 'rwto-mount', style: 'position:fixed;inset:0;overflow:auto;background:#f6f8fc;z-index:2147482000' }); document.body.appendChild(root); }
    return root;
  }
  var started = false;
  function start() {
    if (started) return true;
    var root = findRoot();
    if (!root) return false;
    started = true;
    function go(cats) {
      S.cats = (cats || []).filter(function (c) { return c && c.k; });
      build(root); track('TryOnView', {});
      var saved = null; try { saved = localStorage.getItem('rwto_photo'); } catch (e) {}
      if (saved && saved.indexOf('data:image/') === 0) setPhoto(saved).catch(function () {});
      // if the store re-renders the page after we mounted, put the app back where it belongs
      var n = 0, keep = setInterval(function () {
        if (++n > 40) { clearInterval(keep); return; }
        if (el.app && !document.body.contains(el.app)) { var m = document.querySelector('.rwto-mount'); if (m) { m.textContent = ''; m.appendChild(el.app); } }
        if (el.bar && !document.body.contains(el.bar)) document.body.appendChild(el.bar);
        if (el.fab && !document.body.contains(el.fab)) document.body.appendChild(el.fab);
      }, 500);
    }
    if (window.__RWTO_BOOT && window.__RWTO_BOOT.length) go(window.__RWTO_BOOT);
    else fetch(API + '/boot.json').then(function (r) { return r.json(); }).then(go).catch(function () { started = false; });
    return true;
  }
  // start the moment the page's placeholder exists, without waiting for the rest of the store page to finish loading
  if (!start()) {
    var tries = 0, wait = setInterval(function () { if (start() || ++tries > 300) clearInterval(wait); }, 50);
    document.addEventListener('DOMContentLoaded', start);
  }
})();
