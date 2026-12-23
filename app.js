/* ================= CONFIG – edit these ================= */
const CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbzLpm8HLK_t9N_sfWYcxXT6D2hc5FD0ExQ1jJc7R6vg481cWO9xNnI8VwO2xcVl08ShNA/exec',                       // paste your Apps Script Web app URL here (empty = demo mode)
  INSTAGRAM: 'f4ost.esports',
  WHATSAPP_CHANNEL: '',              // e.g. https://whatsapp.com/channel/xxxx
  YOUTUBE: 'https://www.youtube.com/@udiexe',
  FACEBOOK: '',
  UPI_ID: 'palakpuri@fam',                        // your business UPI ID for paid tournaments, e.g. f4ost@ybl
  UPI_NAME: 'F4OST ESPORTS',
  TURNSTILE_SITEKEY: ''              // optional bot check – Cloudflare Turnstile site key (see SETUP.md)
};
/* ======================================================== */

/* demo only: the first card opens 1 day 4 hours from now so the locked state and countdown can be seen */
const demoOpens = (() => { const d = new Date(Date.now() + 28 * 36e5), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; })();

const DEMO = {
  freeSlots: [
    { code: 'QX-K7M3P9', note: 'Winner 5th place, 26 Dec', status: 'unused', created: '2026-12-21 17:20' },
    { code: 'QX-H4W8T2', note: 'Rahul (5th, 19 Dec)', status: 'used', created: '2026-12-19 21:05', usedAt: '2026-12-20 10:12', tournamentId: 'livik-duo', team: 'Alpha Squad' },
    { code: 'QX-D2N6R5', note: 'Sneha (5th, 12 Dec)', status: 'cancelled', created: '2026-12-12 20:40' }
  ],
  tournaments: [{
    id: 'erangel-2612', name: 'Erangel Duo Showdown', map: 'Erangel', mode: 'Duo', perspective: 'TPP',
    date: '2026-12-26', time: '17:00', regOpens: demoOpens, regCloses: '2026-12-26 16:00', entryFee: 0, prizePool: 300,
    prizes: [120, 80, 60, 40], slots: 50, matches: 1, status: 'open', filled: 14,
    note: '5th place: free slot in next paid match', channel: 'https://whatsapp.com/channel/demo'
  }, {
    id: 'livik-1912', name: 'Livik Solo Showdown', map: 'Livik', mode: 'Solo', perspective: 'TPP',
    date: '2026-12-19', time: '18:00', regCloses: '2026-12-19 17:00', entryFee: 10, prizePool: 300,
    prizes: [120, 80, 60, 40], slots: 48, matches: 1, status: 'closed', filled: 48,
    note: '5th place: free slot in next paid match'
  }, {
    id: 'livik-duo', name: 'Livik Duo Showdown', map: 'Livik', mode: 'Duo', perspective: 'TPP',
    date: '2026-12-22', time: '18:00', regCloses: '2026-12-22 17:00', entryFee: 20, prizePool: 300,
    prizes: [120, 80, 60, 40], slots: 24, matches: 1, status: 'open', filled: 6,
    note: '5th place: free slot in next paid match', channel: 'https://whatsapp.com/channel/demo'
  }, {
    id: 'livik-solo', name: 'Livik Solo Showdown', map: 'Livik', mode: 'Solo', perspective: 'TPP',
    date: '2026-12-24', time: '18:00', regCloses: '2026-12-24 17:00', entryFee: 10, prizePool: 300,
    prizes: [120, 80, 60, 40], slots: 48, matches: 1, status: 'open', filled: 5,
    note: '5th place: free slot in next paid match', channel: 'https://whatsapp.com/channel/demo'
  }, {
    id: 'livik-1312', name: 'Livik Solo Showdown (Paid)', map: 'Livik', mode: 'Solo', perspective: 'TPP',
    date: '2026-12-13', time: '14:00', regCloses: '2026-12-13 13:00', entryFee: 20, prizePool: 400,
    prizes: [200, 120, 80], slots: 48, matches: 1, status: 'hidden', filled: 0,
    note: 'Most kills: 100 / 60 / 40 INR · Min 30 players, else full refund', channel: ''
  }],
  posts: [
    { type: 'player', name: 'ShadowX', roles: 'Assaulter, Fragger', level: 'Ace', timing: '8–11 PM', language: 'Hindi', device: 'iPhone 13 · 90 FPS', instagram: 'shadowx.bgmi', message: 'KD 3.2, looking for a serious squad for scrims and tournaments.' },
    { type: 'team', name: 'Team Vortex', roles: 'Need IGL', level: 'Crown+', timing: '9 PM onwards', language: 'Hindi, English', device: '', instagram: 'teamvortex', message: 'Need 1 calm IGL with good rotations. Daily scrims.' },
    { type: 'player', name: 'Ritu_Snipe', roles: 'Sniper, Support', level: 'Conqueror (S9)', timing: 'Evenings', language: 'English', device: 'OnePlus 11', instagram: 'ritu.snipes', message: 'Sniper with comms, open to any good team.' }
  ]
};
/* demo: finished matches with winners, for the Results page */
DEMO.tournaments.push(
  { id: 'erangel-1212', name: 'Erangel Solo Showdown', map: 'Erangel', mode: 'Solo', perspective: 'TPP', date: '2026-12-12', time: '17:00', regCloses: '2026-12-12 16:00', entryFee: 0, prizePool: 300, prizes: [120, 80, 60, 40], slots: 50, matches: 1, status: 'hidden', filled: 50, note: '' },
  { id: 'sanhok-2811', name: 'Sanhok Squad Cup', map: 'Sanhok', mode: 'Squad', perspective: 'TPP', date: '2026-11-28', time: '19:00', regCloses: '2026-11-28 18:00', entryFee: 40, prizePool: 600, prizes: [300, 180, 120, 0], slots: 20, matches: 1, status: 'hidden', filled: 20, note: '' });
DEMO.results = [
  ['livik-1912', 1, 'Red Vipers', 6], ['livik-1912', 2, 'Alpha Squad', 4], ['livik-1912', 3, 'Night Owls', 3], ['livik-1912', 4, 'Zero Mercy', 1], ['livik-1912', 5, 'Ghost Rider', 0],
  ['erangel-1212', 1, 'Storm Breakers', 9], ['erangel-1212', 2, 'Delta Force', 5], ['erangel-1212', 3, 'Lone Wolf', 4],
  ['sanhok-2811', 1, 'Eternal Wrath', 11], ['sanhok-2811', 2, 'Team Zyrox', 7], ['sanhok-2811', 3, 'Unbeatable', 2]
].map(r => ({ tournamentId: r[0], place: r[1], teamName: r[2], finishes: r[3], player: '' }))
  .concat([{ tournamentId: 'livik-1912', place: 'MVP', teamName: 'Red Vipers', player: 'ViperKing', finishes: 6 }, { tournamentId: 'sanhok-2811', place: 'MVP', teamName: 'Eternal Wrath', player: 'rohanOKAYY', finishes: 8 }]);
function demoPlayers(tid, team, mode) {          // demo only: real IGNs of the team if registered, else made-up ones
  const r = (DEMO.registrations || []).find(x => x.tournamentId === tid && x.teamName === team);
  if (r) return [1, 2, 3, 4].map(i => r['p' + i + 'Ign']).filter(Boolean);
  const n = String(team).split(' ')[0].replace(/[^A-Za-z0-9]/g, '').slice(0, 8);
  return (mode === 'Solo' ? ['Ace' + n] : mode === 'Duo' ? ['Ace' + n, 'Nox' + n] : ['Ace' + n, 'Nox' + n, 'Zed' + n, 'Kai' + n]);
}
function demoResults() {
  return DEMO.tournaments.filter(t => DEMO.results.some(y => y.tournamentId === t.id && y.place !== 'MVP')).map(t => {
    const mine = DEMO.results.filter(y => y.tournamentId === t.id), mv = mine.find(y => y.place === 'MVP');
    return { id: t.id, name: t.name, map: t.map, mode: t.mode, date: t.date, time: t.time, entryFee: t.entryFee, prizes: t.prizes, note: t.note,
      winners: mine.filter(y => y.place !== 'MVP').map(y => ({ place: y.place, teamName: y.teamName, players: demoPlayers(t.id, y.teamName, t.mode), finishes: y.finishes })).sort((p, q) => p.place - q.place),
      mvp: mv ? { player: mv.player, teamName: mv.teamName, finishes: mv.finishes } : null };
  }).sort((p, q) => (q.date + q.time).localeCompare(p.date + p.time));
}

const DEMO_MODE = !CONFIG.API_URL;
if (DEMO_MODE) ['Nova','Blitz','Raven','Zeno','Aryan','Kira'].forEach((n, i) => DEMO.posts.push({ type: i % 2 ? 'team' : 'player', name: n + '_ex', roles: 'Assaulter', level: 'Diamond', timing: 'Anytime', language: 'Hindi', device: '', instagram: n.toLowerCase() + '.ex', message: 'Example post (demo only).' }));

/* ---------- helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = n => Number(n || 0).toLocaleString('en-IN') + ' INR';
const toDate = (d, t) => { const [y, m, day] = d.split('-').map(Number); const [h, mi] = (t || '23:59').split(':').map(Number); return new Date(y, m - 1, day, h, mi); };
const fmtDay = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }).toUpperCase();
const fmtWeek = d => d.toLocaleDateString('en-IN', { weekday: 'long' }).toUpperCase();
const fmtTime = d => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();

async function api(action, body) {
  if (DEMO_MODE) {
    await new Promise(r => setTimeout(r, body ? 1600 : 700));
    if (action === 'tournaments') return { ok: true, tournaments: DEMO.tournaments.filter(t => t.status !== 'hidden') };
    if (action.startsWith('results')) {
      const all = demoResults(), ym = (action.split('ym=')[1] || '');
      return { ok: true, periods: [...new Set(all.map(t => t.date.slice(0, 7)))].sort().reverse(), results: ym ? all.filter(t => t.date.slice(0, 7) === ym) : [] };
    }
    if (action === 'latest') return { ok: true, results: demoResults().slice(0, 2) };
    if (action === 'posts') return { ok: true, posts: DEMO.allPosts ? DEMO.allPosts.filter(p => p.approved) : DEMO.posts };
    if (body?.action === 'channel') return /^\d{6,}$/.test(body.uid || '') ? { ok: true, channel: 'https://whatsapp.com/channel/demo', channels: [{ name: 'Livik Duo Showdown', date: '2026-12-22', time: '18:00', url: 'https://whatsapp.com/channel/demo' }, { name: 'Livik Solo Showdown', date: '2026-12-24', time: '18:00', url: 'https://whatsapp.com/channel/demo2' }] } : { ok: false, error: 'No confirmed registration found for this WhatsApp number and UID. If you paid, your payment may still be pending verification.' };
    if (body?.action === 'register' && body.freeCode) {                       // demo: free slot code instead of paying
      const code = String(body.freeCode).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^QX/, 'QX-');
      const fs = (DEMO.freeSlots || []).find(x => x.code === code && x.status === 'unused');
      if (!fs) return { ok: false, error: 'This free slot code is not valid or has already been used.' };
      const t = DEMO.tournaments.find(x => x.id === body.tournamentId); t.filled++;
      Object.assign(fs, { status: 'used', usedAt: 'just now', team: body.teamName, tournamentId: t.id });
      if (DEMO.registrations) DEMO.registrations.push({ ...body, utr: 'FREE-' + code, slot: t.filled, status: 'registered', timestamp: 'just now' });
      return { ok: true, slot: t.filled, pending: false, free: true, channel: 'https://whatsapp.com/channel/demo' };
    }
    if (body?.action === 'register') { const t = DEMO.tournaments.find(x => x.id === body.tournamentId); t.filled++; if (DEMO.registrations) DEMO.registrations.push({ ...body, slot: t.filled, status: t.entryFee > 0 ? 'pending' : 'registered', timestamp: 'just now' }); return { ok: true, slot: t.filled, pending: t.entryFee > 0, channel: t.entryFee > 0 ? '' : 'https://whatsapp.com/channel/demo' }; }
    return { ok: true };
  }
  const res = body
    ? await fetch(CONFIG.API_URL, { method: 'POST', body: JSON.stringify(body) }) // text/plain → no CORS preflight
    : await fetch(CONFIG.API_URL + '?action=' + action);
  return res.json();
}

/* saved copy on this phone (skipped in demo so example data never sticks) */
function store(k, v) {
  if (DEMO_MODE) return null;
  try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; }
}

/* ---------- tournaments ---------- */
let tournaments = [];

async function loadTournaments() {
  const box = $('#tList');
  const saved = store('qx_t');
  if (saved && !tournaments.length) { tournaments = saved; renderTournaments(); } // instant: last copy on this phone
  try {
    const r = await api('tournaments');
    tournaments = r.tournaments || [];
    store('qx_t', tournaments);
    renderTournaments();
  } catch (e) {
    if (!saved) box.innerHTML = '<div class="empty">Couldn\'t load tournaments. Please refresh.</div>';
  }
}

function renderTournaments() {
  const box = $('#tList');
  if (!tournaments.length) {
    box.innerHTML = `<div class="empty">No tournaments right now. Follow <a href="https://instagram.com/${esc(CONFIG.INSTAGRAM)}" target="_blank" rel="noopener">@${esc(CONFIG.INSTAGRAM)}</a> for the next one.</div>`;
    return;
  }
  const isOpenT = t => { const c = t.regCloses ? toDate(...t.regCloses.split(' ')) : toDate(t.date, t.time); return t.status === 'open' && t.filled < t.slots && new Date() < c; };   // also true while registration is still locked (opens later)
  const sorted = tournaments.map((t, i) => ({ t, i })).sort((a, b) => (isOpenT(b.t) - isOpenT(a.t)) || (a.i - b.i)).map(x => x.t);   // open ones first, full/closed below
  box.innerHTML = sorted.map(t => {
    const start = toDate(t.date, t.time);
    const closes = t.regCloses ? toDate(...t.regCloses.split(' ')) : start;
    const full = t.filled >= t.slots;
    const opensAt = t.regOpens ? toDate(...t.regOpens.split(' ')) : null;
    const live = t.status === 'open' && !full && new Date() < closes;      // not closed or full
    const locked = live && opensAt && new Date() < opensAt;                 // registration opens later
    const open = live && !locked;
    const pct = Math.min(100, Math.round((t.filled / (t.slots || 1)) * 100));
    const label = open ? 'REGISTRATION OPEN' : locked ? 'OPENS SOON' : full ? 'SLOTS FULL' : 'REGISTRATION CLOSED';
    const bonus = /^5th place/i.test(t.note || '') ? t.note.replace(/^5th place:?\s*/i, '') : '';   // note starting with "5th place" shows inside the prize card
    const place = ['WINNER', '2ND PLACE', '3RD PLACE', '4TH PLACE', '5TH PLACE'];
    return `
    <article class="tcard">
      <div class="t-main">
        <span class="t-status ${open ? '' : locked ? 'soon' : 'closed'}">${label}</span>
        <h3>${esc(t.name).toUpperCase()}</h3>
        <div class="t-sub">${esc(t.map)} · ${esc(t.mode)} ${esc(t.perspective)} · ${t.matches} match${t.matches > 1 ? 'es' : ''}</div>
        <div class="t-prize">
          <div class="k">PRIZE POOL</div>
          <div class="amt">${inr(t.prizePool)}</div>
          <div class="splits">${t.prizes.map((p, i) => p ? `<div class="split"><div class="k">${place[i]}</div><b>${inr(p)}</b></div>` : '').join('')}</div>
          ${bonus ? `<div class="bonus"><b>5TH PLACE:</b> ${esc(bonus).toUpperCase()}</div>` : ''}
        </div>
      </div>
      <div class="t-side">
        <div class="facts">
          <div class="fact"><div class="k">DATE</div><b>${fmtDay(start)}</b><small>${fmtWeek(start)}</small></div>
          <div class="fact"><div class="k">TIME</div><b>${fmtTime(start)}</b><small>IST</small></div>
          <div class="fact"><div class="k">ENTRY</div><b>${t.entryFee ? inr(t.entryFee) : 'FREE'}</b><small>${t.entryFee ? (isSolo(t) ? 'per player' : 'per team') : 'no fee'}</small></div>
          <div class="fact"><div class="k">MAP</div><b>${esc(t.map).toUpperCase()}</b><small>${esc(t.mode)} ${esc(t.perspective)}</small></div>
        </div>
        <div class="slots">
          <div class="row"><span>Slots filled</span><span>${t.filled} / ${t.slots}</span></div>
          <div class="bar"><i style="width:${pct}%"></i></div>
        </div>
        ${open ? `<div class="countdown" data-closes="${closes.getTime()}">Registration closes in <b>…</b></div>` : ''}
        ${locked ? `<div class="t-opens">Registration opens on <b>${fmtDay(opensAt)}, ${fmtTime(opensAt)} IST</b></div>` : ''}
        ${t.note && !bonus ? `<div class="t-note">ℹ️ ${esc(t.note)}</div>` : ''}
        ${locked ? `<button class="btn full lockbtn" disabled data-opens="${opensAt.getTime()}">Opens in <b>…</b></button>`
          : `<button class="btn grad full" data-reg="${esc(t.id)}" ${open ? '' : 'disabled'}>${open ? (isSolo(t) ? 'Register Now' : isDuo(t) ? 'Register Duo' : 'Register Squad') : label}</button>`}
      </div>
    </article>`;
  }).join('');
  tickCountdowns();
}

function tickCountdowns() {
  document.querySelectorAll('.lockbtn').forEach(el => {            // locked cards: count down to the opening time
    const ms = Number(el.dataset.opens) - Date.now();
    if (ms <= 0) { renderTournaments(); return; }                  // time reached: redraw, the card turns open
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
    el.querySelector('b').textContent = (d ? d + 'd ' : '') + h + 'h ' + m + 'm' + (d ? '' : ' ' + s + 's');
  });
  document.querySelectorAll('.countdown').forEach(el => {
    const ms = Number(el.dataset.closes) - Date.now();
    if (ms <= 0) { el.innerHTML = '<b>Registration closed</b>'; return; }
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
    el.querySelector('b').textContent = (d ? d + 'd ' : '') + h + 'h ' + m + 'm';
  });
}
setInterval(tickCountdowns, 1000);

const isSolo = t => String(t.mode).toLowerCase() === 'solo';
const isDuo = t => String(t.mode).toLowerCase() === 'duo';
let curSolo = false, curDuo = false;

/* ---------- register ---------- */
const regDlg = $('#regDlg'), regForm = $('#regForm');

document.addEventListener('click', e => {
  const b = e.target.closest('[data-reg]');
  if (!b) return;
  const t = tournaments.find(x => x.id === b.dataset.reg);
  if (t.regOpens && new Date() < toDate(...t.regOpens.split(' '))) return;   // locked: not open yet
  regForm.reset();
  regForm.hidden = false; $('#regDone').hidden = true; $('#regErr').textContent = '';
  regForm.tournamentId.value = t.id;
  $('#regTitle').textContent = t.name;
  curSolo = isSolo(t);
  curDuo = isDuo(t);
  regForm.classList.toggle('solo', curSolo);
  regForm.classList.toggle('duo', curDuo);
  $('#regKicker').textContent = curSolo ? 'REGISTER – SOLO' : curDuo ? 'REGISTER DUO' : 'REGISTER SQUAD';
  $('#waLbl').textContent = curSolo ? 'Your WhatsApp' : 'Captain WhatsApp';
  $('#igLbl').textContent = curSolo ? 'Your Instagram' : 'Captain Instagram';
  $('#ignHead').textContent = curSolo ? 'Your IGN (in-game name)' : 'IGN';
  currentFee = t.entryFee || 0;
  $('#payBox').hidden = !currentFee;
  if (currentFee) showPayment(t);
  regDlg.showModal();
});

regForm.addEventListener('submit', async e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(regForm));
  f.agree = regForm.agree.checked;
  if (curSolo) {                       // solo: one player, no team
    f.teamName = (f.p1Ign || '').trim(); f.captainName = f.teamName;
    f.p2Ign = f.p3Ign = f.p4Ign = f.p2Uid = f.p3Uid = f.p4Uid = f.subIgn = f.subUid = '';
  }
  if (curDuo) f.p3Ign = f.p4Ign = f.p3Uid = f.p4Uid = f.subIgn = f.subUid = '';   // duo: two players
  const useCode = !!currentFee && looksLikeCode(f.utr);
  if (useCode) { f.freeCode = f.utr; f.utr = ''; } else delete f.freeCode;
  const err = validateReg(f) || (useCode
    ? (/^(QX)?[A-Z0-9]{6}$/.test((f.freeCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '')) ? null : { msg: 'Enter your free slot code (looks like QX-ABC234).', field: 'utr' })
    : currentFee && !/^\d{12}$/.test((f.utr || '').trim()) ? { msg: 'Enter the 12-digit UPI Transaction ID (UTR) after paying.', field: 'utr' } : null);
  regForm.querySelectorAll('input.bad').forEach(i => i.classList.remove('bad'));
  if (err) { showErr('#regErr', err.msg); err.field && regForm[err.field]?.classList.add('bad'); return; }
  await submit(regForm, '#regErr', { action: 'register', ...f }, r => {
    $('#regDoneMsg').innerHTML = r.pending
      ? `<b>${esc(f.teamName)}</b> – slot <b>#${r.slot}</b> is reserved for <b>${r.holdHours || 3} hours</b>. <span class="pending">Payment is pending verification</span>. Once we match your UTR, come back here and tap <b>Already registered? Get the match channel link</b> (in Tournaments) to join the match channel.`
      : `<b>${esc(f.teamName)}</b> is registered${r.free ? ' with your free slot code' : ''}${r.slot ? ` – your slot number is <b>#${r.slot}</b>` : ''}. Join the match channel below – the Room ID is posted there before the match.`;
    regForm.hidden = true; $('#regDone').hidden = false;
    loadTournaments();
    const ch = $('#regChan');
    ch.hidden = !safeChan(r.channel); if (!ch.hidden) ch.href = r.channel;
  }, curSolo ? 'Registering you…' : 'Registering your team…');
});

let currentFee = 0;
const looksLikeCode = v => /[A-Za-z]/.test(String(v || ''));          // a UTR is only digits; a free slot code has letters (QX-…)
function showPayment(t) {
  const upi = CONFIG.UPI_ID || 'yourname@bank';
  $('#payAmt').textContent = inr(t.entryFee) + (isSolo(t) ? ' / player' : ' / team');
  $('#upiId').textContent = upi + (CONFIG.UPI_ID ? '' : ' (example)');
  const link = `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(CONFIG.UPI_NAME)}&am=${t.entryFee}&cu=INR&tn=${encodeURIComponent(t.name + ' entry')}`;
  const box = $('#qr'); box.innerHTML = '';
  if (window.QRCode) new QRCode(box, { text: link, width: 160, height: 160, correctLevel: QRCode.CorrectLevel.M });
  else box.textContent = 'QR unavailable – pay to the UPI ID';
}
$('#copyUpi').addEventListener('click', async () => {
  const b = $('#copyUpi');
  try { await navigator.clipboard.writeText(CONFIG.UPI_ID || 'yourname@bank'); b.textContent = 'Copied'; }
  catch (e) { const r = document.createRange(); r.selectNodeContents($('#upiId')); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = 'Selected'; }
  setTimeout(() => b.textContent = 'Copy', 1500);
});

function validateReg(f) {
  if (curSolo) {
    if (f.p1Ign.trim().length < 2) return { msg: 'Enter your in-game name (IGN).', field: 'p1Ign' };
    if (!/^\d{6,15}$/.test(f.p1Uid.trim())) return { msg: 'Enter your UID (numbers only).', field: 'p1Uid' };
    const wa = f.captainWhatsApp.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (!/^[6-9]\d{9}$/.test(wa)) return { msg: 'Enter a valid 10-digit WhatsApp number.', field: 'captainWhatsApp' };
    const ig = f.captainInstagram.trim().replace(/^@/, '');
    if (!/^[A-Za-z0-9._]{1,30}$/.test(ig)) return { msg: ig ? 'Instagram ID looks wrong.' : 'Enter your Instagram ID.', field: 'captainInstagram' };
    if (!f.agree) return { msg: 'Please accept the rules.' };
    return null;
  }
  if (f.teamName.trim().length < 2) return { msg: 'Enter a team name.', field: 'teamName' };
  if (!f.captainName.trim()) return { msg: 'Enter the captain name.', field: 'captainName' };
  const wa = f.captainWhatsApp.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
  if (!/^[6-9]\d{9}$/.test(wa)) return { msg: 'Enter a valid 10-digit WhatsApp number.', field: 'captainWhatsApp' };
  const ig = f.captainInstagram.trim().replace(/^@/, '');
  if (!/^[A-Za-z0-9._]{1,30}$/.test(ig)) return { msg: ig ? 'Instagram ID looks wrong.' : 'Enter the captain\'s Instagram ID.', field: 'captainInstagram' };
  const uids = [];
  for (let i = 1; i <= (curDuo ? 2 : 4); i++) {
    if (!f[`p${i}Ign`].trim()) return { msg: `Enter Player ${i}'s IGN.`, field: `p${i}Ign` };
    if (!/^\d{6,15}$/.test(f[`p${i}Uid`].trim())) return { msg: `Enter Player ${i}'s UID (numbers only).`, field: `p${i}Uid` };
    uids.push(f[`p${i}Uid`].trim());
  }
  if (f.subIgn.trim() || f.subUid.trim()) {
    if (!f.subIgn.trim()) return { msg: "Enter the substitute's IGN or clear the UID.", field: 'subIgn' };
    if (!/^\d{6,15}$/.test(f.subUid.trim())) return { msg: "Enter the substitute's UID or clear the IGN.", field: 'subUid' };
    uids.push(f.subUid.trim());
  }
  if (new Set(uids).size !== uids.length) return { msg: 'Each player must have a different UID.' };
  if (!f.agree) return { msg: 'Please accept the rules.' };
  return null;
}

/* ---------- find team ---------- */
let posts = [], filter = 'all', shown = 6;
const PAGE = 6;   // posts shown at first, and added per tap of Show more

async function loadPosts() {
  const saved = store('qx_p');
  if (saved && !posts.length) { posts = saved; renderPosts(); }
  try { const r = await api('posts'); posts = r.posts || []; store('qx_p', posts); renderPosts(); }
  catch (e) { if (!saved) $('#pList').innerHTML = '<div class="empty">Couldn\'t load posts. Please refresh.</div>'; }
}

function renderPosts() {
  const list = posts.filter(p => filter === 'all' || p.type === filter);
  if (!list.length) { $('#pList').innerHTML = '<div class="empty">No posts yet. Be the first to post!</div>'; $('#pMore').hidden = true; return; }
  const left = list.length - shown;
  $('#pMore').hidden = left <= 0;
  if (left > 0) $('#pMoreBtn').textContent = 'Show more (' + left + ' more)';
  $('#pList').innerHTML = list.slice(0, shown).map(p => {
    const roles = String(p.roles || '').split(',').map(s => s.trim()).filter(Boolean);
    const meta = [['Tier', p.level], ['Timing', p.timing], ['Language', p.language], ['Device', p.device]].filter(m => m[1]);
    const ig = String(p.instagram || '').replace(/^@/, '');
    return `
    <article class="pcard">
      <span class="ptype ${p.type === 'team' ? 'team' : ''}">${p.type === 'team' ? 'TEAM NEEDS PLAYER' : 'PLAYER LOOKING FOR TEAM'}</span>
      <h4>${esc(p.name)}</h4>
      ${roles.length ? `<div class="chips">${roles.map(r => `<span class="chip">${esc(r)}</span>`).join('')}</div>` : ''}
      ${meta.length ? `<dl class="meta">${meta.map(m => `<dt>${m[0]}</dt><dd>${esc(m[1])}</dd>`).join('')}</dl>` : ''}
      ${p.message ? `<p>${esc(p.message)}</p>` : ''}
      ${/^[A-Za-z0-9._]{1,30}$/.test(ig) ? `<a class="ig" href="https://instagram.com/${ig}" target="_blank" rel="noopener nofollow">DM @${esc(ig)} →</a>` : ''}
    </article>`;
  }).join('');
}

document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === t));
  filter = t.dataset.f; shown = PAGE; renderPosts();
}));
$('#pMoreBtn').addEventListener('click', () => { shown += PAGE; renderPosts(); });

const postDlg = $('#postDlg'), postForm = $('#postForm');
$('#openPost').addEventListener('click', () => {
  postForm.reset(); postForm.hidden = false; $('#postDone').hidden = true; $('#postErr').textContent = '';
  $('#nameLbl').textContent = 'Your IGN';
  postDlg.showModal();
});
postForm.addEventListener('change', e => {
  if (e.target.name === 'type') $('#nameLbl').textContent = e.target.value === 'team' ? 'Team name' : 'Your IGN';
});
postForm.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(postForm);
  const f = Object.fromEntries(fd);
  f.roles = fd.getAll('role').join(', '); f.language = fd.getAll('lang').join(', ');
  delete f.role; delete f.lang;
  postForm.querySelectorAll('input.bad').forEach(i => i.classList.remove('bad'));
  if (f.name.trim().length < 2) { showErr('#postErr', 'Enter your IGN / team name.'); postForm.name.classList.add('bad'); return; }
  if (!/^[A-Za-z0-9._]{1,30}$/.test(f.instagram.trim().replace(/^@/, ''))) { showErr('#postErr', 'Enter a valid Instagram ID.'); postForm.instagram.classList.add('bad'); return; }
  await submit(postForm, '#postErr', { action: 'post', ...f }, () => { postForm.hidden = true; $('#postDone').hidden = false; }, 'Sending your post…');
});

// language: max 3 picks
postForm.addEventListener('change', e => {
  if (e.target.name !== 'lang') return;
  const on = postForm.querySelectorAll('input[name=lang]:checked');
  if (on.length > 3) { e.target.checked = false; showErr('#postErr', 'Pick up to 3 languages.'); } else showErr('#postErr', '');
});

/* ---------- shared ---------- */
function showErr(sel, msg) { $(sel).textContent = msg; }

/* ---------- loader: blocks the screen so nobody taps twice ---------- */
const busyDlg = document.createElement('dialog');
busyDlg.id = 'busy';
busyDlg.innerHTML = '<div class="busy-box"><span class="spin"></span><b id="busyT">Please wait…</b><small id="busyS">Don\'t close this page or press again.</small></div>';
document.body.appendChild(busyDlg);
busyDlg.addEventListener('cancel', e => e.preventDefault()); // Esc can't close it
let busySlow;
function busy(text) {
  $('#busyT').textContent = text; $('#busyS').textContent = 'Don\'t close this page or press again.';
  if (!busyDlg.open) busyDlg.showModal();
  clearTimeout(busySlow);
  busySlow = setTimeout(() => $('#busyS').textContent = 'Still working… this can take up to 10 seconds. Please wait.', 5000);
}
function unbusy() { clearTimeout(busySlow); if (busyDlg.open) busyDlg.close(); }
const newReq = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

async function submit(form, errSel, body, onOk, text = 'Submitting…') {
  if (form.dataset.sending) return;                 // ignore extra taps
  form.dataset.sending = 1;
  form.dataset.req = form.dataset.req || newReq(); // same id on retry → server never saves twice
  body.reqId = form.dataset.req;
  const ts = form.querySelector('.cf-ts');
  if (ts && ts.dataset.wid && window.turnstile) {
    body.cfToken = turnstile.getResponse(ts.dataset.wid) || '';
    if (!body.cfToken) { delete form.dataset.sending; return showErr(errSel, 'Please complete the "Verify you are human" check first.'); }
  }
  const btn = form.querySelector('[type=submit]'), txt = btn.textContent;
  btn.disabled = true; btn.textContent = 'Submitting…'; showErr(errSel, '');
  busy(text);
  try {
    const r = await api(null, body);
    unbusy();
    if (r.ok) { delete form.dataset.req; onOk(r); } else showErr(errSel, r.error || 'Something went wrong.');
  } catch (e) {
    unbusy();
    showErr(errSel, 'Network problem. Check your internet and press again – you will not be registered twice.');
  }
  delete form.dataset.sending;
  if (ts && ts.dataset.wid && window.turnstile) turnstile.reset(ts.dataset.wid); // each check works once
  btn.disabled = false; btn.textContent = txt;
}

// phone menu (hamburger)
const menuBtn = $('#menuBtn'), mainNav = $('#mainNav');
const setMenu = on => { mainNav.classList.toggle('open', on); menuBtn.setAttribute('aria-expanded', on ? 'true' : 'false'); menuBtn.setAttribute('aria-label', on ? 'Close menu' : 'Open menu'); };
menuBtn.addEventListener('click', e => { e.stopPropagation(); setMenu(!mainNav.classList.contains('open')); });
mainNav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', e => { if (!e.target.closest('.top')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
window.addEventListener('resize', () => { if (innerWidth > 640) setMenu(false); });

const safeChan = u => /^https:\/\/(www\.)?whatsapp\.com\/|^https:\/\/chat\.whatsapp\.com\//.test(String(u || ''));
const chDlg = $('#chDlg'), chForm = $('#chForm');
$('#openChan').addEventListener('click', () => { chForm.reset(); chForm.hidden = false; $('#chDone').hidden = true; showErr('#chErr', ''); chDlg.showModal(); });
chForm.addEventListener('submit', async e => {
  e.preventDefault();
  if (chForm.dataset.sending) return;
  const f = Object.fromEntries(new FormData(chForm));
  const wa = f.captainWhatsApp.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
  if (!/^[6-9]\d{9}$/.test(wa)) return showErr('#chErr', 'Enter the 10-digit WhatsApp number you registered with.');
  if (!/^\d{6,15}$/.test(f.uid.trim())) return showErr('#chErr', 'Enter a player UID (numbers only).');
  chForm.dataset.sending = 1; showErr('#chErr', ''); busy('Checking…');
  try {
    const r = await api(null, { action: 'channel', captainWhatsApp: wa, uid: f.uid.trim() });
    unbusy();
    const list = (r.channels && r.channels.length ? r.channels : [{ name: r.tournament, url: r.channel }]).filter(c => safeChan(c.url));
    if (r.ok && list.length) {
      $('#chLinks').innerHTML = list.map(c => {                      // one button per registered match (e.g. 22 Dec and 24 Dec)
        const when = c.date ? ' · ' + fmtDay(toDate(c.date, c.time || '00:00')) : '';
        return `<a class="btn grad full" target="_blank" rel="noopener" href="${esc(c.url)}">${list.length > 1 ? 'Join ' + esc(String(c.name || 'match').replace(/\s*showdown$/i, '')) + esc(when) : 'Join the match channel'}</a>`;
      }).join('');
      chForm.hidden = true; $('#chDone').hidden = false;
    }
    else showErr('#chErr', r.error || 'Something went wrong.');
  } catch (err) { unbusy(); showErr('#chErr', 'Network problem. Check your internet and try again.'); }
  delete chForm.dataset.sending;
});

document.querySelectorAll('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
});

function renderSocials() {
  const s = [['Instagram', CONFIG.INSTAGRAM && 'https://instagram.com/' + CONFIG.INSTAGRAM], ['WhatsApp Channel', CONFIG.WHATSAPP_CHANNEL],
    ['YouTube', CONFIG.YOUTUBE], ['Facebook', CONFIG.FACEBOOK]].filter(x => x[1]);
  $('#socials').innerHTML = s.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join('');
}

renderSocials();

/* ---------- optional Cloudflare Turnstile bot check ---------- */
if (CONFIG.TURNSTILE_SITEKEY && !DEMO_MODE) {
  window.qxTs = () => document.querySelectorAll('.cf-ts').forEach(el => {
    el.dataset.wid = turnstile.render(el, { sitekey: CONFIG.TURNSTILE_SITEKEY, theme: 'light', size: 'flexible' });
  });
  const sc = document.createElement('script');
  sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=qxTs';
  sc.async = true; document.head.appendChild(sc);
}
loadTournaments();
loadPosts();

/* ---------- animations: reveal on scroll ---------- */
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('qx-anim');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { const t = e.target; t.classList.add('in'); io.unobserve(t);
      setTimeout(() => { t.classList.remove('rv', 'in'); t.style.removeProperty('--d'); }, 1300); }
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  const SEL = '.sec-head, .tcard, .pcard, .rule, .mg-card, .foot .wrap > *';
  const tag = root => root.querySelectorAll(SEL).forEach(el => {
    if (el.dataset.rv) return; el.dataset.rv = 1;
    const sib = [...el.parentElement.children].filter(c => c.matches(SEL));
    el.style.setProperty('--d', Math.min(sib.indexOf(el), 6) * 0.08 + 's');
    el.classList.add('rv'); io.observe(el);
  });
  tag(document);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && tag(n.parentElement || document))))
    .observe(document.body, { childList: true, subtree: true });
  const top = document.querySelector('.top');
  const onScroll = () => top && top.classList.toggle('scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();


/* ---------- results page (#results): results.js and the data load only when someone opens it ---------- */
let resWas = false;
function routeResults() {
  const on = location.hash === '#results', view = $('#resultsView');
  if (!view) return;
  document.body.classList.toggle('res-mode', on);
  view.hidden = !on;
  if (on) {
    resWas = true; window.scrollTo(0, 0);
    if (window.QXResults) return window.QXResults.open();
    const s = document.createElement('script'); s.src = 'results.js';
    s.onload = () => window.QXResults && window.QXResults.open();
    s.onerror = () => { $('#rList').innerHTML = '<div class="empty">Could not load results. Please refresh.</div>'; };
    document.head.appendChild(s);
  } else if (resWas) {
    resWas = false;
    requestAnimationFrame(() => { try { const el = location.hash.length > 1 && document.querySelector(location.hash); if (el) el.scrollIntoView(); else window.scrollTo(0, 0); } catch (e) {} });
  }
}
window.addEventListener('hashchange', routeResults);
setTimeout(routeResults, 0);


/* ---------- policy pages (#terms, #privacy, #refunds) ---------- */
const LEGAL = { terms: 'Terms & Conditions', privacy: 'Privacy Policy', refunds: 'Refund Policy' };
let lgWas = false, lgTitle = document.title;
function routeLegal() {
  const key = location.hash.slice(1), on = Object.prototype.hasOwnProperty.call(LEGAL, key), view = $('#legalView');
  if (!view) return;
  document.body.classList.toggle('legal-mode', on);
  view.hidden = !on;
  if (on) {
    lgWas = true; window.scrollTo(0, 0);
    Object.keys(LEGAL).forEach(k => { $('#lg-' + k).hidden = k !== key; });
    view.querySelectorAll('[data-lg]').forEach(x => x.classList.toggle('on', x.dataset.lg === key));
    const ig = String(CONFIG.INSTAGRAM || '').replace(/^@/, ''), mail = CONFIG.CONTACT_EMAIL || '';
    view.querySelectorAll('.lg-ig').forEach(x => { if (ig) { x.href = 'https://instagram.com/' + ig; x.textContent = '@' + ig; } });
    view.querySelectorAll('.lg-mail').forEach(x => { x.hidden = !mail; });
    view.querySelectorAll('.lg-mail-a').forEach(x => { x.href = 'mailto:' + mail; x.textContent = mail; });
    document.title = LEGAL[key] + ' – F40ST ESPORTS';
  } else if (lgWas) {
    lgWas = false; document.title = lgTitle;
    requestAnimationFrame(() => { try { const el = location.hash.length > 1 && document.querySelector(location.hash); if (el) el.scrollIntoView(); else if (location.hash !== '#results') window.scrollTo(0, 0); } catch (e) {} });
  }
}
window.addEventListener('hashchange', routeLegal);
setTimeout(routeLegal, 0);


/* ---------- result card (home "latest result" + Results page): same look as the result posters ---------- */
const RC = {};
function resultCardHtml(t) {
  const ORD = ['', '1ST', '2ND', '3RD', '4TH', '5TH'], MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const d = toDate(t.date, t.time), when = d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear();
  const fin = n => n === '' || n === null || n === undefined ? '' : n + (Number(n) === 1 ? ' finish' : ' finishes');
  const rows = (t.winners || []).map(w => {
    const prize = (t.prizes || [])[w.place - 1], free = !prize && w.place === 5 && /^5th place/i.test(t.note || '');
    return `<div class="rc-row p${w.place}"><i>${ORD[w.place] || w.place + 'TH'}</i><span><b>${esc(w.teamName)}</b>${(w.players || []).length ? `<small class="pl">${(w.players || []).map(esc).join(' / ')}</small>` : ''}${fin(w.finishes) ? `<small>${fin(w.finishes)}</small>` : ''}</span>${prize ? `<em>\u20B9${prize}</em>` : free ? '<em class="fs">FREE SLOT<small>NEXT PAID MATCH</small></em>' : ''}<button type="button" class="rc-rs" data-share="${esc(t.id)}" data-kind="team:${w.place}" aria-label="Share this team's poster" title="Share poster"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 002 2h10a2 2 0 002-2v-5"/></svg></button></div>`;
  }).join('');
  RC[t.id] = t;
  const m = t.mvp ? `<div class="rc-row pm"><i>MVP</i><span><b>${esc(t.mvp.player)}</b><small>${esc(t.mvp.teamName)}</small></span>${fin(t.mvp.finishes) ? `<em class="mv">${t.mvp.finishes}<small>${Number(t.mvp.finishes) === 1 ? 'FINISH' : 'FINISHES'}</small></em>` : ''}<button type=\"button\" class=\"rc-rs\" data-share=\"${esc(t.id)}\" data-kind=\"mvp\" aria-label=\"Share the MVP poster\" title=\"Share poster\"><svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 002 2h10a2 2 0 002-2v-5\"/></svg></button></div>` : '';
  return `<article class="rc"><header><b>${esc(t.name)}</b><small>${fmtDay(d)} \u00B7 ${esc(t.mode)} \u00B7 <span class="r-chip ${t.entryFee > 0 ? 'paid' : 'free'}">${t.entryFee > 0 ? 'PAID' : 'FREE'}</span></small></header><div class="rc-list">${rows}${m}</div></article>`;
}

/* the 2 newest matches only: one small request, after the page has settled */
async function loadLatest() {
  try {
    const list = ((await api('latest')).results || []).slice(0, 2);
    if (!list.length) return;
    $('#latestBox').innerHTML = list.map(resultCardHtml).join(''); $('#latest').hidden = false;
  } catch (e) {}
}
(window.requestIdleCallback ? window.requestIdleCallback(loadLatest, { timeout: 3000 }) : setTimeout(loadLatest, 2000));


/* ---------- poster tool: loaded only when someone taps Share (or the admin opens a poster) ---------- */
let posterLoad = null;
function loadPoster() {
  if (window.QXPoster) return Promise.resolve();
  return posterLoad || (posterLoad = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'poster.js'; s.onload = res; s.onerror = () => { posterLoad = null; rej(new Error('poster')); }; document.head.appendChild(s);
  }));
}
const shareDlg = $('#shareDlg'), shareBox = $('#shareBox');
let shareCv = null, shareName = '';
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-share]');
  if (!b || !shareDlg) return;
  const t = RC[b.dataset.share], kind = b.dataset.kind;
  if (!t) return;
  shareCv = null; shareName = ''; $('#shareGo').hidden = true; $('#shareSave').disabled = true;
  shareBox.innerHTML = '<p class="sr" style="margin:0">Making the poster…</p>'; shareDlg.showModal();
  try {
    await loadPoster();
    const po = { logo: window.QX_POSTER_Q, helmet: window.QX_POSTER_HELMET };
    shareCv = kind === 'mvp' ? await QXPoster.renderMvp(t, t.mvp, po) : /^team:/.test(kind) ? await QXPoster.renderTeam(t, t.winners.find(w => w.place === Number(kind.split(':')[1])) || {}, po) : await QXPoster.renderWinners(t, t.winners, po);
    shareName = QXPoster.fileName(t, kind);
    shareCv.className = 'poster-cv'; shareBox.innerHTML = ''; shareBox.appendChild(shareCv);
    $('#shareSave').disabled = false; $('#shareGo').hidden = !(navigator.canShare && navigator.share);
  } catch (err) { shareBox.innerHTML = '<p class="sr" style="margin:0">Could not make the poster. Please try again.</p>'; }
});
const shareBlob = () => new Promise(res => shareCv.toBlob(res, 'image/png'));
$('#shareSave') && $('#shareSave').addEventListener('click', async () => {
  if (!shareCv) return;
  try { const url = URL.createObjectURL(await shareBlob()), a = document.createElement('a'); a.href = url; a.download = shareName; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); } catch (err) {}
});
$('#shareGo') && $('#shareGo').addEventListener('click', async () => {
  try { const f = new File([await shareBlob()], shareName, { type: 'image/png' }); if (navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: 'F40ST ESPORTS result' }); } catch (err) {}
});
