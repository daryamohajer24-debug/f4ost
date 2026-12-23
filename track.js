/* ================= Quoltix visit tracking =================
   - Loads AFTER the page is ready (defer) and makes NO request while the page loads.
   - Collects everything in memory and sends ONE tiny message (about 1 KB) when the visitor leaves.
   - Anonymous: no cookies, no IP address, no phone numbers, no names. Only a random id kept on the phone.
   - Results go to the "Analytics" tab of your own Google Sheet and show in Admin -> Insights.
   - Your own visits are skipped: after you open #admin once in a browser, that browser is never counted.
*/
(() => {
  'use strict';
  const API = (typeof CONFIG !== 'undefined' && CONFIG.API_URL) || '';
  if (!API) return;                                              // demo mode: nothing to send to

  const ls = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const q = new URLSearchParams(location.search);
  if (q.get('notrack')) ls.set('qx_off', '1');                   // open the site with ?notrack=1 to switch tracking off in a browser
  if (location.hash === '#admin') ls.set('qx_off', '1');
  window.addEventListener('hashchange', () => { if (location.hash === '#admin') { ls.set('qx_off', '1'); off = true; } });
  let off = ls.get('qx_off') === '1' || navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  if (off) return;

  const rnd = () => (Math.random().toString(36) + '00000000').slice(2, 10);
  let vid = ls.get('qx_vid'), isNew = 0;
  if (!/^v[a-z0-9]{8,20}$/.test(vid || '')) { vid = 'v' + rnd() + rnd().slice(0, 4); ls.set('qx_vid', vid); isNew = 1; }
  const sid = 's' + rnd() + rnd().slice(0, 4);

  /* ---- where did the visitor come from? ---- */
  const ua = navigator.userAgent || '';
  const clean = (s, n) => String(s || '').toLowerCase().replace(/[^a-z0-9_.\-]/g, '').slice(0, n);
  let refHost = '';
  try { refHost = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch (e) {}
  if (refHost === location.hostname) refHost = '';
  const tagged = clean(q.get('s') || q.get('src') || q.get('utm_source'), 30);      // e.g. ?s=ig_bio
  const guess = () => {
    if (/instagram/i.test(refHost) || (!refHost && /Instagram/i.test(ua))) return 'instagram';
    if (/whatsapp|wa\.me/i.test(refHost) || /WhatsApp/i.test(ua)) return 'whatsapp';
    if (/facebook|fb\.com|fb\.me/i.test(refHost) || (!refHost && /FBAN|FBAV/i.test(ua))) return 'facebook';
    if (/youtube|youtu\.be/i.test(refHost)) return 'youtube';
    if (/google\./i.test(refHost)) return 'google';
    if (refHost) return refHost.slice(0, 30);
    return 'direct';
  };
  const src = tagged || clean(guess(), 30) || 'direct';
  const w = innerWidth || screen.width || 0;
  const dev = w < 600 ? 'p' : w < 1024 ? 't' : 'd';             // phone / tablet / desktop

  /* ---- what are they doing? (collected in memory only) ---- */
  let ev = [], seenView = {}, sent = 0;
  const add = (name, arg) => {
    if (off || ev.length >= 40) return;
    name = String(name).replace(/[^a-z_]/g, '').slice(0, 20);
    arg = arg == null ? '' : String(arg).replace(/[^A-Za-z0-9_.\-]/g, '').slice(0, 30);
    ev.push(arg ? name + ':' + arg : name);
    if (ev.length >= 25) flush();                               // safety: never hold too much
  };
  const $q = s => document.querySelector(s);
  const onClick = (sel, fn) => document.addEventListener('click', e => { const el = e.target.closest(sel); if (el) fn(el, e); }, true);

  onClick('[data-reg]', el => add('reg_open', el.dataset.reg));
  onClick('#openPost', () => add('post_open'));
  onClick('#openChan', () => add('chan_open'));
  onClick('#regChan, #chLink', () => add('chan_join'));
  onClick('#copyUpi', () => add('upi_copy'));
  onClick('.tab', el => add('find_tab', el.dataset.f));
  onClick('#pMoreBtn', () => add('find_more'));
  onClick('.pcard .ig', () => add('find_dm'));
  onClick('#socials a', el => add('social', clean(el.textContent, 20)));
  onClick('.top nav a, .hero-cta a', el => add('nav', clean((el.getAttribute('href') || '').replace('#', ''), 20)));

  const regForm = $q('#regForm');
  if (regForm) {
    regForm.addEventListener('focusin', () => { if (!regForm.dataset.qxs) { regForm.dataset.qxs = 1; add('reg_start', regForm.tournamentId && regForm.tournamentId.value); } });
    regForm.addEventListener('submit', () => add('reg_try'));
    $q('#regDlg') && $q('#regDlg').addEventListener('close', () => { delete regForm.dataset.qxs; });
  }
  const watch = (sel, opts, fn) => {                             // react when the page itself shows a result
    const el = $q(sel); if (!el) return;
    new MutationObserver(() => fn(el)).observe(el, opts);
  };
  const shown = { attributes: true, attributeFilter: ['hidden'] };
  const texted = { childList: true, characterData: true, subtree: true };
  watch('#regDone', shown, el => { if (!el.hidden) add('reg_ok', regForm && regForm.tournamentId && regForm.tournamentId.value); });
  watch('#postDone', shown, el => { if (!el.hidden) add('post_ok'); });
  watch('#chDone', shown, el => { if (!el.hidden) add('chan_ok'); });
  const errWatch = (sel, name) => { let last = ''; watch(sel, texted, el => { const t = el.textContent.trim(); if (t && t !== last) add(name); last = t; }); };
  errWatch('#regErr', 'reg_err');
  errWatch('#postErr', 'post_err');

  if ('IntersectionObserver' in window) {                        // which sections did they actually look at?
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !seenView[e.target.id]) { seenView[e.target.id] = 1; add('view', e.target.id); io.unobserve(e.target); }
    }), { threshold: 0.25 });
    ['tournaments', 'find', 'rules'].forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* ---- time on the page (only while visible) ---- */
  let shownAt = document.visibilityState === 'visible' ? Date.now() : 0, active = 0, lastSentActive = 0;
  const tick = () => { if (shownAt) { active += Date.now() - shownAt; shownAt = 0; } };

  /* ---- send once, when the visitor leaves ---- */
  function flush() {
    if (off || location.hash === '#admin') return;
    tick(); if (document.visibilityState === 'visible') shownAt = Date.now();
    if (sent && !ev.length && active - lastSentActive < 5000) return;   // nothing new to report
    lastSentActive = active;
    const body = JSON.stringify({ action: 'hit', sid, vid, nv: isNew, src, ref: clean(refHost, 60), dev, w: Math.round(w / 50) * 50, secs: Math.min(7200, Math.round(active / 1000)), ev });
    ev = []; sent++;
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(API, new Blob([body], { type: 'text/plain;charset=UTF-8' }))) return;
    } catch (e) {}
    try { fetch(API, { method: 'POST', body, keepalive: true, mode: 'no-cors' }).catch(() => {}); } catch (e) {}
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
    else shownAt = Date.now();
  });
  addEventListener('pagehide', flush);
})();
