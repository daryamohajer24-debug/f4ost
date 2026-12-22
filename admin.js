/* ================= Quoltix admin panel (open the site at #admin) ================= */
(() => {
  const view = $('#adminView'), body = $('#mgBody'), msg = $('#mgMsg');
  const S = { key: '', data: null, tab: 'tournaments', sel: '', booted: false, stats: null, statsDays: 7 };
  const MAPS_STATUS = ['open', 'closed', 'completed', 'hidden'];

  /* ---------- demo data (only when API_URL is empty) ---------- */
  if (DEMO_MODE) {
    const teams = ['Alpha Squad', 'Night Owls', 'Red Vipers', 'Storm Riders', 'Ghost Unit', 'Iron Wolves', 'Blaze Gang',
      'Silent Kills', 'Rush Mode', 'Zero Gravity', 'Dark Knights', 'Thunder Five', 'Lone Wolves'];
    const mk = (tid, i, status, utr) => ({
      tournamentId: tid, slot: i + 1, teamName: teams[i] + ' (example)', captainName: 'Captain ' + (i + 1),
      captainWhatsApp: '98' + String(10000000 + i * 734521).slice(0, 8), captainInstagram: teams[i].toLowerCase().replace(/ /g, '.'),
      p1Ign: 'Cap' + i, p1Uid: '51' + (1000000 + i * 37), p2Ign: 'Ace' + i, p2Uid: '52' + (1000000 + i * 41),
      p3Ign: 'Snipe' + i, p3Uid: '53' + (1000000 + i * 43), p4Ign: 'Rush' + i, p4Uid: '54' + (1000000 + i * 47),
      subIgn: '', subUid: '', utr: utr || '', status, timestamp: '2026-12-01 1' + (i % 10) + ':2' + i % 6
    });
    const solo = (tid, i, status, utr) => ({ ...mk(tid, i, status, utr), teamName: 'Player' + (i + 1) + '_ex', captainName: 'Player' + (i + 1) + '_ex',
      p1Ign: 'Player' + (i + 1) + '_ex', p2Ign: '', p2Uid: '', p3Ign: '', p3Uid: '', p4Ign: '', p4Uid: '' });
    const duo = (i, status) => ({ ...mk('livik-duo', i, status, ''), p3Ign: '', p3Uid: '', p4Ign: '', p4Uid: '' });
    DEMO.registrations = [0, 1, 2, 3, 4, 5].map(i => duo(i, 'registered'))
      .concat([0, 1, 2, 3, 4].map(i => solo('livik-solo', i, 'registered', '')));
    DEMO.allPosts = DEMO.posts.map((p, i) => ({ ...p, id: 'demo' + i, approved: true, timestamp: '2026-11-30 2' + i + ':10' }))
      .concat([{ id: 'demo9', type: 'player', name: 'Zed_OP', roles: 'IGL', level: 'Crown', timing: '7–10 PM', language: 'Hindi',
        device: 'Poco F5', instagram: 'zed.op', message: 'Calm IGL, 2 years scrims experience. Looking for a regular squad.', approved: false, timestamp: '2026-12-01 16:40' }]);
    DEMO.allTournaments = DEMO.tournaments;
  }

  /* sample numbers so Insights can be previewed in demo mode */
  function demoStats(days) {
    const f = Math.max(1, days), dates = [];
    for (let i = f - 1; i >= 0; i--) dates.push(new Date(Date.now() - i * 864e5).toISOString().slice(0, 10));
    const daily = dates.map((d, i) => { const v = 30 + ((i * 37) % 41); return [d, v, Math.round(v * 0.8)]; });
    const visits = daily.reduce((a, x) => a + x[1], 0);
    const hours = Array.from({ length: 24 }, (_, h) => Math.round(visits / f * ([0, 1, 2, 3, 4, 5].includes(h) ? 0.01 : h > 17 && h < 23 ? 0.14 : 0.05)));
    const pc = x => Math.round(visits * x);
    return { ok: true, days, visits, visitors: pc(0.8), newVisitors: pc(0.55), avgSecs: 74, daily, hours, hasData: true, demo: true,
      sources: [['instagram', pc(0.42)], ['ig_bio', pc(0.2)], ['whatsapp', pc(0.18)], ['direct', pc(0.12)], ['youtube', pc(0.05)], ['google', pc(0.03)]],
      referrers: [['l.instagram.com', pc(0.5)], ['wa.me', pc(0.2)], ['youtube.com', pc(0.06)]],
      devices: { p: pc(0.86), t: pc(0.03), d: pc(0.11) },
      funnel: { 'view:tournaments': pc(0.82), 'view:find': pc(0.31), 'view:rules': pc(0.18), reg_open: pc(0.24), reg_start: pc(0.17), reg_try: pc(0.11), reg_ok: pc(0.08),
        reg_err: pc(0.05), post_open: pc(0.06), post_ok: pc(0.02), chan_open: pc(0.05), chan_ok: pc(0.03), chan_join: pc(0.04), find_dm: pc(0.05), upi_copy: pc(0.01) },
      actions: [['social:instagram', pc(0.06)], ['find_tab:player', pc(0.05)], ['social:youtube', pc(0.02)], ['find_more', pc(0.03)]],
      tours: [['livik-duo', pc(0.15), pc(0.05)], ['livik-solo', pc(0.09), pc(0.03)]] };
  }

  async function call(op, extra = {}) {
    if (DEMO_MODE) {
      await new Promise(r => setTimeout(r, 900));
      const r = demoCall(op, extra);
      if (r.ok && !['login', 'data', 'stats'].includes(op)) r.data = demoCall('data');
      return r;
    }
    const r = await fetch(CONFIG.API_URL, { method: 'POST', body: JSON.stringify({ action: 'admin', key: S.key, op, ...extra }) });
    return r.json();
  }

  function demoCall(op, x) {
    if (S.key !== 'demo' && op !== 'login') return { ok: false, auth: true, error: 'Wrong password.' };
    if (op === 'login') return x.key === 'demo' ? { ok: true } : { ok: false, auth: true, error: 'Wrong password. In demo mode the password is: demo' };
    if (op === 'data') {
      DEMO.allTournaments.forEach(t => t.filled = DEMO.registrations.filter(r => r.tournamentId === t.id && r.status !== 'rejected' && r.status !== 'expired').length);
      return { ok: true, tournaments: DEMO.allTournaments.slice().sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)),
        registrations: DEMO.registrations.map((r, i) => ({ ...r, row: i + 2 })),
        posts: DEMO.allPosts.map((p, i) => ({ ...p, row: i + 2 })).reverse(),
        freeSlots: (DEMO.freeSlots || []).slice().reverse() };
    }
    if (op === 'saveTournament') {
      const t = x.t, p = [t.prize1, t.prize2, t.prize3, t.prize4, t.prize5].map(v => Math.max(0, Number(v) || 0));
      const rec = { ...t, entryFee: Number(t.entryFee) || 0, prizes: p, prizePool: p[0] + p[1] + p[2] + p[3] + p[4], slots: Number(t.slots), matches: Number(t.matches) || 1 };
      const i = DEMO.allTournaments.findIndex(a => a.id === t.id);
      if (i >= 0) DEMO.allTournaments[i] = { ...DEMO.allTournaments[i], ...rec };
      else { rec.id = t.map.toLowerCase() + '-' + t.date.slice(8, 10) + t.date.slice(5, 7) + '-' + Date.now() % 1000; rec.filled = 0; DEMO.allTournaments.push(rec); }
      return { ok: true };
    }
    if (op === 'slotCreate') {
      const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let code = 'QX-'; for (let i = 0; i < 6; i++) code += A[Math.floor(Math.random() * A.length)];
      (DEMO.freeSlots = DEMO.freeSlots || []).push({ code, note: String(x.note || '').slice(0, 40), status: 'unused', created: 'just now' });
      return { ok: true, code };
    }
    if (op === 'slotCancel') { const f = (DEMO.freeSlots || []).find(a => a.code === x.code && a.status === 'unused'); if (!f) return { ok: false, error: 'Only an unused code can be cancelled.' }; f.status = 'cancelled'; return { ok: true }; }
    if (op === 'regStatus') { DEMO.registrations[x.row - 2].status = x.status; return { ok: true }; }
    if (op === 'postApprove') { DEMO.allPosts[x.row - 2].approved = x.approved; return { ok: true }; }
    if (op === 'postDelete') { DEMO.allPosts.splice(x.row - 2, 1); return { ok: true }; }
    if (op === 'postSave') { Object.assign(DEMO.allPosts[x.row - 2], x.p, { instagram: String(x.p.instagram || '').replace(/^@/, '') }); return { ok: true }; }
    if (op === 'stats') return demoStats(x.days || 7);
    return { ok: false, error: 'Unknown' };
  }

  /* ---------- routing ---------- */
  function route() {
    const on = location.hash === '#admin';
    document.body.classList.toggle('admin-mode', on);
    view.hidden = !on;
    if (on) boot();
    else if (S.booted) { loadTournaments(); loadPosts(); }
  }
  window.addEventListener('hashchange', route);

  function boot() {
    S.booted = true;
    $('#mgHint').textContent = DEMO_MODE ? 'Demo mode: example data, nothing is saved. Password: demo' : '';
    try { S.key = sessionStorage.getItem('qx_admin') || ''; } catch (e) { S.key = ''; }
    if (S.key) refresh(true); else showLogin();
  }

  function showLogin(err = '') {
    $('#mgLogin').hidden = false; $('#mgPanel').hidden = true; $('#mgLogout').hidden = true;
    $('#mgLoginErr').textContent = err;
  }

  $('#mgLogin').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = e.target.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Checking…';
    const key = $('#mgPass').value;
    try {
      S.key = key;
      busy('Logging in…');
      const r = await call('login', { key });
      unbusy();
      if (!r.ok) { S.key = ''; showLogin(r.error); }
      else { try { sessionStorage.setItem('qx_admin', key); } catch (e) {} $('#mgPass').value = ''; await refresh(true); }
    } catch (err) { unbusy(); showLogin('Network error. Check your internet.'); }
    btn.disabled = false; btn.textContent = 'Log in';
  });

  $('#mgLogout').addEventListener('click', () => {
    S.key = ''; S.data = null; S.stats = null; try { sessionStorage.removeItem('qx_admin'); } catch (e) {}
    showLogin();
  });

  async function refresh(show) {
    if (show) busy('Loading data…');
    try {
      const r = await call('data');
      if (show) unbusy();
      if (!r.ok) { if (r.auth) { S.key = ''; try { sessionStorage.removeItem('qx_admin'); } catch (e) {} } showLogin(r.error); return; }
      S.data = r;
      $('#mgLogin').hidden = true; $('#mgPanel').hidden = false; $('#mgLogout').hidden = false;
      if (!S.sel || !r.tournaments.some(t => t.id === S.sel)) S.sel = r.tournaments[0]?.id || '';
      render();
    } catch (e) { unbusy(); flash('Could not load data. Check your internet and refresh.', true); }
  }

  function flash(text, bad = false) {
    msg.textContent = text; msg.classList.toggle('bad', bad);
    clearTimeout(flash.t); flash.t = setTimeout(() => msg.textContent = '', 4000);
  }

  /* ---------- tabs ---------- */
  document.querySelectorAll('.mg-tab').forEach(b => b.addEventListener('click', () => { S.tab = b.dataset.tab; render(); if (S.tab === 'insights' && !S.stats) loadStats(); }));

  function render() {
    const d = S.data;
    document.querySelectorAll('.mg-tab').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
    const pend = d.registrations.filter(r => r.status === 'pending').length;
    const unapproved = d.posts.filter(p => !p.approved).length;
    $('#cntPending').textContent = pend || '';
    $('#cntPosts').textContent = unapproved || '';
    body.innerHTML = S.tab === 'tournaments' ? viewTournaments(d) : S.tab === 'regs' ? viewRegs(d) : S.tab === 'insights' ? viewInsights() : S.tab === 'free' ? viewFree(d) : viewPosts(d);
  }

  /* ---------- tournaments ---------- */
  function viewTournaments(d) {
    const cards = d.tournaments.map(t => {
      const start = toDate(t.date, t.time);
      const pend = d.registrations.filter(r => r.tournamentId === t.id && r.status === 'pending').length;
      return `<div class="mg-card">
        <div class="mg-row"><h4>${esc(t.name)}</h4><span class="st ${esc(t.status)}">${esc(t.status)}</span></div>
        <div class="mg-meta">
          <span><b>${fmtDay(start)}</b> · ${fmtTime(start)}</span><span>${esc(t.map)} · ${esc(t.mode)} ${esc(t.perspective)}</span>
          <span>Entry <b>${t.entryFee ? inr(t.entryFee) : 'Free'}</b></span><span>Prize <b>${inr(t.prizePool)}</b></span>
          <span>Teams <b>${t.filled} / ${t.slots}</b>${pend ? ` · <b style="color:#B54800">${pend} pending</b>` : ''}</span>
        </div>
        <div class="mg-btns">
          <button class="mini" data-act="editT" data-id="${esc(t.id)}">Edit</button>
          <button class="mini" data-act="openRegs" data-id="${esc(t.id)}">Registrations →</button>
          <label class="sr" style="flex-direction:row;align-items:center;gap:6px">Status
            <select class="mini-sel" data-act="statusT" data-id="${esc(t.id)}" style="width:auto;padding:6px 8px;font-size:14px">
              ${MAPS_STATUS.map(s => `<option ${s === t.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
        </div>
      </div>`;
    }).join('');
    return `<div class="mg-bar"><h3>TOURNAMENTS</h3><button class="btn grad sm" data-act="newT">+ New tournament</button></div>
      <div class="mg-list">${cards || '<div class="empty">No tournaments yet. Create your first one.</div>'}</div>`;
  }

  const tDlg = $('#tDlg'), tForm = $('#tForm');
  function openEditor(t) {
    tForm.reset(); $('#tErr').textContent = '';
    $('#tDlgTitle').textContent = t ? 'Edit tournament' : 'New tournament';
    const today = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
    const v = t ? { ...t, matchCount: t.matches, prize1: t.prizes[0], prize2: t.prizes[1], prize3: t.prizes[2], prize4: t.prizes[3], prize5: t.prizes[4], cDate: (t.regCloses || '').slice(0, 10), cTime: (t.regCloses || '').slice(11, 16), oDate: (t.regOpens || '').slice(0, 10), oTime: (t.regOpens || '').slice(11, 16) }
      : { id: '', name: '', map: 'Livik', mode: 'Squad', perspective: 'TPP', date: today, time: '17:00', cDate: today, cTime: '15:00',
          slots: 13, matchCount: 1, entryFee: 0, prize1: 150, prize2: 100, prize3: 50, prize4: 0, prize5: 0, note: '', channel: '', status: 'open' };
    ['id', 'name', 'map', 'mode', 'perspective', 'date', 'time', 'oDate', 'oTime', 'cDate', 'cTime', 'slots', 'matchCount', 'entryFee', 'prize1', 'prize2', 'prize3', 'prize4', 'prize5', 'note', 'channel', 'status']
      .forEach(k => { if (tForm.elements[k]) tForm.elements[k].value = v[k] ?? ''; });
    updatePool();
    tDlg.showModal();
  }
  function updatePool() {
    const s = ['prize1', 'prize2', 'prize3', 'prize4', 'prize5'].reduce((a, k) => a + (Number(tForm.elements[k].value) || 0), 0);
    $('#tfPool').textContent = inr(s);
  }
  tForm.addEventListener('input', e => { if (/^prize/.test(e.target.name)) updatePool(); });
  tForm.addEventListener('submit', async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(tForm));
    if (!f.name.trim()) return $('#tErr').textContent = 'Enter a tournament name.';
    if (!f.date || !f.time) return $('#tErr').textContent = 'Choose the match date and time.';
    if (!f.cDate || !f.cTime) return $('#tErr').textContent = 'Choose when registration closes.';
    if (!!f.oDate !== !!f.oTime) return $('#tErr').textContent = 'Fill both the opening date and time, or leave both empty.';
    if (f.oDate && toDate(f.oDate, f.oTime) >= toDate(f.cDate, f.cTime)) return $('#tErr').textContent = 'Registration must open before it closes.';
    if (toDate(f.cDate, f.cTime) > toDate(f.date, f.time)) return $('#tErr').textContent = 'Registration must close before the match starts.';
    if ((Number(f.slots) || 0) < 2) return $('#tErr').textContent = 'Slots must be at least 2.';
    f.regCloses = f.cDate + ' ' + f.cTime; f.regOpens = f.oDate ? f.oDate + ' ' + f.oTime : ''; f.matches = f.matchCount; delete f.cDate; delete f.cTime; delete f.oDate; delete f.oTime; delete f.matchCount;
    const btn = tForm.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Saving…';
    busy(f.id ? 'Updating tournament…' : 'Creating tournament…');
    try {
      const r = await call('saveTournament', { t: f });
      if (r.ok) { if (r.data) { S.data = r.data; render(); } else await refresh(); unbusy(); tDlg.close(); flash(f.id ? 'Tournament updated.' : 'Tournament created. It is now on the website.'); }
      else { unbusy(); $('#tErr').textContent = r.error; }
    } catch (err) { unbusy(); $('#tErr').textContent = 'Network error. Try again.'; }
    btn.disabled = false; btn.textContent = 'Save tournament';
  });

  /* ---------- registrations ---------- */
  const off = r => r.status === 'rejected' || r.status === 'expired' ? 1 : 0;
  function viewRegs(d) {
    if (!d.tournaments.length) return '<div class="empty">Create a tournament first.</div>';
    const t = d.tournaments.find(x => x.id === S.sel) || d.tournaments[0];
    const regs = d.registrations.filter(r => r.tournamentId === t.id)
      .sort((a, b) => off(a) - off(b) || a.slot - b.slot);
    const n = s => regs.filter(r => r.status === s).length;
    const gone = n('rejected') + n('expired');
    const cards = regs.map(r => {
      const players = [1, 2, 3, 4].filter(i => r['p' + i + 'Ign']).map(i => `<span>${t.mode === 'Solo' ? 'Player' : 'P' + i}: <b>${esc(r['p' + i + 'Ign'])}</b> <span class="mono">${esc(r['p' + i + 'Uid'])}</span></span>`)
        .concat(r.subIgn ? [`<span>Sub: <b>${esc(r.subIgn)}</b> <span class="mono">${esc(r.subUid)}</span></span>`] : []).join('');
      const btns = r.status === 'pending'
        ? `<button class="mini go" data-act="reg" data-st="registered" data-row="${r.row}">✓ Confirm payment</button><button class="mini no" data-act="reg" data-st="rejected" data-row="${r.row}" data-confirm>Reject</button>`
        : r.status === 'registered'
          ? `<button class="mini no" data-act="reg" data-st="rejected" data-row="${r.row}" data-confirm>Reject / remove</button>`
          : r.utr
            ? `<button class="mini go" data-act="reg" data-st="registered" data-row="${r.row}">✓ Payment found – confirm</button>`
            : `<button class="mini" data-act="reg" data-st="registered" data-row="${r.row}">Restore</button>`;
      return `<div class="mg-card">
        <div class="mg-row"><h4>#${r.slot} ${esc(r.teamName)}</h4><span class="st ${esc(r.status)}">${esc(r.status)}</span></div>
        ${r.status === 'expired' ? '<div class="mg-meta" style="color:#B54800"><b>Not verified within the hold time – slot released.</b></div>' : ''}
        <div class="mg-meta">
          ${t.mode === 'Solo' ? '' : `<span>Captain <b>${esc(r.captainName)}</b></span>`}
          <span>WhatsApp <b class="mono">${esc(r.captainWhatsApp)}</b> <button class="mini" style="padding:2px 8px" data-act="copy" data-text="${esc(r.captainWhatsApp)}">Copy</button></span>
          ${r.captainInstagram ? `<span>IG <b>@${esc(r.captainInstagram)}</b></span>` : ''}
          ${r.utr ? `<span>UTR <b class="mono">${esc(r.utr)}</b></span>` : ''}
        </div>
        <div class="pl">${players}</div>
        <div class="mg-btns">${btns}</div>
      </div>`;
    }).join('');
    return `<div class="mg-bar">
        <select class="mg-sel" data-act="selT" aria-label="Tournament">${d.tournaments.map(x => `<option value="${esc(x.id)}" ${x.id === t.id ? 'selected' : ''}>${esc(x.name)} – ${fmtDay(toDate(x.date, x.time))}</option>`).join('')}</select>
        <div class="mg-btns">
          <button class="mini" data-act="copyWA">Copy WhatsApp numbers</button>
          <button class="mini" data-act="copySlots">Copy slot list</button>
        </div>
      </div>
      <div class="stats" style="margin-bottom:16px">
        <div class="stat"><b>${n('registered')}</b>Confirmed</div>
        <div class="stat"><b>${n('pending')}</b>Pending payment</div>
        <div class="stat"><b>${t.slots - n('registered') - n('pending')}</b>Slots left</div>
        <div class="stat"><b>${gone}</b>Rejected / expired</div>
      </div>
      <div class="mg-list">${cards || '<div class="empty">No registrations yet.</div>'}</div>`;
  }

  /* ---------- posts ---------- */
  function viewPosts(d) {
    const card = p => `<div class="mg-card">
      <div class="mg-row"><h4>${esc(p.name)}</h4><span class="st ${p.approved ? 'open' : 'pending'}">${p.approved ? 'live' : 'waiting'}</span></div>
      <div class="mg-meta"><span><b>${p.type === 'team' ? 'Team needs player' : 'Player looking for team'}</b></span>
        ${p.roles ? `<span>${esc(p.roles)}</span>` : ''}${p.level ? `<span>${esc(p.level)}</span>` : ''}
        <span>IG <b>@${esc(p.instagram)}</b></span><span>${esc(p.timestamp || '')}</span></div>
      ${p.message ? `<p style="font-size:14px;color:var(--sub)">${esc(p.message)}</p>` : ''}
      ${/\d{10}/.test(String(p.message || '').replace(/[\s\-.]/g, '')) ? '<div class="mg-meta" style="color:#B54800"><b>This message may contain a phone number. Edit it before approving.</b></div>' : ''}
      <div class="mg-btns">
        <button class="mini" data-act="editP" data-row="${p.row}" data-id="${esc(p.id)}">Edit</button>
        ${p.approved
          ? `<button class="mini" data-act="post" data-ap="0" data-row="${p.row}" data-id="${esc(p.id)}">Hide from site</button>`
          : `<button class="mini go" data-act="post" data-ap="1" data-row="${p.row}" data-id="${esc(p.id)}">✓ Approve</button>`}
        <button class="mini no" data-act="delPost" data-row="${p.row}" data-id="${esc(p.id)}" data-confirm>Delete</button>
      </div></div>`;
    const wait = d.posts.filter(p => !p.approved), live = d.posts.filter(p => p.approved);
    return `<div class="fs-sub">WAITING FOR APPROVAL (${wait.length})</div>
      <div class="mg-list">${wait.map(card).join('') || '<div class="empty">Nothing to approve.</div>'}</div>
      <div class="fs-sub">LIVE ON SITE (${live.length})</div>
      <div class="mg-list">${live.map(card).join('') || '<div class="empty">No live posts.</div>'}</div>`;
  }

  /* ---------- insights (visit tracking) ---------- */
  const FUNNEL = [['view:tournaments', 'Looked at Tournaments'], ['view:find', 'Looked at Find Team'], ['view:rules', 'Reached the Rules'],
    ['reg_open', 'Tapped Register'], ['reg_start', 'Started filling the form'], ['reg_try', 'Pressed Submit'], ['reg_ok', 'Registered successfully'],
    ['reg_err', 'Saw a form error'], ['upi_copy', 'Copied the UPI ID'], ['chan_open', 'Opened "Get the match channel link"'], ['chan_ok', 'Got the channel link'],
    ['chan_join', 'Tapped "Join the match channel"'], ['post_open', 'Opened the Find Team post form'], ['post_ok', 'Sent a Find Team post'], ['find_dm', 'Tapped DM on a Find Team card']];
  const mmss = n => n >= 60 ? Math.floor(n / 60) + 'm ' + (n % 60) + 's' : n + 's';
  const share = (n, t) => t ? Math.round(n * 100 / t) + '%' : '0%';

  async function loadStats() {
    busy('Loading insights…');
    try {
      const r = await call('stats', { days: S.statsDays });
      unbusy();
      if (r.ok) { S.stats = r; render(); }
      else { flash(r.error || 'Could not load insights.', true); if (r.auth) showLogin(r.error); }
    } catch (e) { unbusy(); flash('Network error. Try again.', true); }
  }

  function listRows(rows, total) {
    if (!rows.length) return '<div class="empty">Nothing yet.</div>';
    const max = Math.max(1, ...rows.map(r => r[1]));
    return `<div class="ins-list">${rows.map(r => `<div class="ins-row"><span class="nm">${esc(r[2] || r[0])}</span>
      <span class="tr"><i style="width:${Math.max(3, Math.round(r[1] * 100 / max))}%"></i></span>
      <span class="n">${r[1]}<small>${total ? share(r[1], total) : ''}</small></span></div>`).join('')}</div>`;
  }

  /* ---------- free slot codes ---------- */
  function viewFree(d) {
    const list = d.freeSlots || [], unused = list.filter(x => x.status === 'unused').length;
    const tn = id => (d.tournaments.find(t => t.id === id) || {}).name || '';
    const badge = s => s === 'unused' ? '<span class="st registered">UNUSED</span>' : s === 'used' ? '<span class="st">USED</span>' : '<span class="st rejected">CANCELLED</span>';
    return `<div class="mg-bar"><h3>FREE SLOTS</h3></div>
      <div class="mg-card">
        <p class="fs-sub">Give a winner a one-time code. They type it in the register form of any paid match instead of paying. It works once.</p>
        <div class="fs-new"><input id="fsNote" maxlength="40" placeholder="Who is it for? e.g. Rahul" aria-label="Note">
          <button class="btn grad sm" data-act="slotNew">Create code</button></div>
        ${S.lastCode ? `<div class="fs-code"><span>New code</span><b class="mono">${esc(S.lastCode)}</b><button class="mini" data-act="copy" data-text="${esc(S.lastCode)}">Copy</button><small>Send it to the winner in a DM. Do not post it in a group.</small></div>` : ''}
      </div>
      <p class="fs-sub" style="margin:14px 4px 8px">${unused} unused · ${list.length} total</p>
      ${list.length ? list.map(x => `<div class="mg-card fs-row">
        <div><b class="mono">${esc(x.code)}</b> ${badge(x.status)}
          <div class="fs-sub">${esc(x.note || 'No note')} · made ${esc(x.created || '')}</div>
          ${x.status === 'used' ? `<div class="fs-sub">Used by <b>${esc(x.team || '')}</b>${x.tournamentId ? ' in ' + esc(tn(x.tournamentId)) : ''} · ${esc(x.usedAt || '')}</div>` : ''}</div>
        <div class="fs-act">${x.status === 'unused' ? `<button class="mini" data-act="copy" data-text="${esc(x.code)}">Copy</button><button class="mini no" data-act="slotCancel" data-code="${esc(x.code)}" data-confirm>Cancel</button>` : ''}</div>
      </div>`).join('') : '<div class="mg-card fs-sub">No codes yet.</div>'}`;
  }

  function viewInsights() {
    const t = S.stats;
    const head = `<div class="mg-bar"><h3>INSIGHTS</h3><div class="mg-btns">
        <select class="mg-sel" data-act="insDays" aria-label="Period" style="max-width:170px">
          ${[[1, 'Today'], [7, 'Last 7 days'], [30, 'Last 30 days']].map(([v, l]) => `<option value="${v}" ${v === S.statsDays ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <button class="mini" data-act="insRefresh">Refresh</button></div></div>`;
    if (!t) return head + '<div class="empty">Loading…</div>';
    if (!t.hasData) return head + `<div class="empty">No visits recorded for this period yet.<br>Tracking starts once <b>track.js</b> is on the site and the new script version is deployed. Your own visits are not counted.</div>`;
    const f = t.funnel, v = t.visits;
    const bars = t.days === 1 ? t.hours.map((n, h) => [String(h), n, h + ':00']) : t.daily.map(d => [d[0].slice(5), d[1], d[0]]);
    const max = Math.max(1, ...bars.map(b => b[1])), few = bars.length <= 10;
    const step = bars.length > 24 ? 5 : bars.length > 10 ? 3 : 1;
    const chart = `<div class="ins-chart" role="img" aria-label="Visits chart">${bars.map((b, i) => `<div class="ins-col" title="${esc(b[2])}: ${b[1]} visits">
        ${few || b[1] === max ? `<b>${b[1]}</b>` : ''}<i style="height:${Math.max(2, Math.round(b[1] * 100 / max * 0.78))}%"></i><span>${i % step === 0 ? esc(b[0]) : ''}</span></div>`).join('')}</div>`;
    const funnel = FUNNEL.filter(([k]) => f[k] > 0 || ['reg_open', 'reg_ok'].includes(k)).map(([k, l]) => [k, f[k] || 0, l]);
    const devNames = { p: 'Phone', t: 'Tablet', d: 'Computer' };
    return head + `
      ${t.demo ? '<p class="note">Demo numbers, for preview only.</p>' : ''}
      <div class="stats" style="margin-bottom:6px">
        <div class="stat"><b>${v}</b>Visits</div>
        <div class="stat"><b>${t.visitors}</b>Visitors</div>
        <div class="stat"><b>${t.newVisitors}</b>New visitors</div>
        <div class="stat"><b>${mmss(t.avgSecs)}</b>Avg time on site</div>
        <div class="stat"><b>${f.reg_ok || 0}</b>Registrations</div>
      </div>
      <div class="fs-sub">VISITS ${t.days === 1 ? 'BY HOUR' : 'PER DAY'}</div>${chart}
      <div class="fs-sub">WHERE THEY COME FROM</div>${listRows(t.sources, v)}
      <p class="note">Tip: use tagged links so each place shows by name, e.g. <span class="mono">?s=ig_bio</span> in your Instagram bio, <span class="mono">?s=wa_channel</span> in the channel, <span class="mono">?s=yt</span> on YouTube. Example: ${esc(location.origin + location.pathname)}?s=ig_bio</p>
      <div class="fs-sub">WHAT VISITORS DO <small style="font:600 13px Inter;color:var(--sub)">(share of visits)</small></div>${listRows(funnel.map(x => [x[0], x[1], x[2]]), v)}
      ${t.tours.length ? `<div class="fs-sub">BY TOURNAMENT</div><div class="ins-list">${t.tours.map(x => `<div class="ins-row" style="grid-template-columns:minmax(0,1.6fr) auto auto"><span class="nm">${esc(x[0])}</span><span class="n">${x[1]}<small>tapped Register</small></span><span class="n">${x[2]}<small>registered</small></span></div>`).join('')}</div>` : ''}
      ${t.actions.length ? `<div class="fs-sub">OTHER TAPS</div>${listRows(t.actions, 0)}` : ''}
      <div class="fs-sub">DEVICES</div>${listRows(['p', 't', 'd'].map(k => [k, t.devices[k] || 0, devNames[k]]).filter(x => x[1]), v)}`;
  }

  /* ---------- Find Team post editor (same fields and look as the public post form) ---------- */
  const pDlg = $('#pDlg'), pForm = $('#pForm');
  const ROLES = ['IGL', 'Assaulter', 'Fragger', 'Support', 'Sniper', 'Scout'];
  const LANGS = ['Hindi', 'English', 'Tamil', 'Telugu', 'Bengali', 'Marathi', 'Kannada', 'Malayalam', 'Punjabi', 'Gujarati'];
  const TIERS = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Crown', 'Ace', 'Ace Master', 'Ace Dominator', 'Conqueror'];
  const TIMES = ['Morning (6 AM–12 PM)', 'Afternoon (12–5 PM)', 'Evening (5–9 PM)', 'Night (9 PM–12 AM)', 'Late night (after 12 AM)', 'Anytime'];
  const csv = v => String(v || '').split(',').map(x => x.trim()).filter(Boolean);
  // a saved value that is not in the standard list is kept (shown as an extra option) so editing never loses it
  const picks = (name, list, cur) => list.concat(cur.filter(c => !list.includes(c)))
    .map(x => `<label><input type="checkbox" name="${name}" value="${esc(x)}" ${cur.includes(x) ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('');
  const options = (ph, list, cur) => `<option value="">${ph}</option>` + list.concat(cur && !list.includes(cur) ? [cur] : [])
    .map(x => `<option ${x === cur ? 'selected' : ''}>${esc(x)}</option>`).join('');
  const syncNameLbl = () => { $('#pfNameLbl').textContent = pForm.elements.type.value === 'team' ? 'Team name' : 'Your IGN'; };

  function openPostEditor(p) {
    if (!p) return;
    pForm.reset(); $('#pErr').textContent = '';
    pForm.elements.row.value = p.row; pForm.elements.id.value = p.id;
    pForm.elements.type.value = p.type === 'team' ? 'team' : 'player';
    pForm.elements.name.value = p.name || '';
    pForm.elements.instagram.value = String(p.instagram || '').replace(/^@/, '');
    pForm.elements.device.value = p.device || '';
    pForm.elements.message.value = p.message || '';
    $('#pfRoles').innerHTML = picks('role', ROLES, csv(p.roles));
    $('#pfLangs').innerHTML = picks('lang', LANGS, csv(p.language));
    $('#pfLevel').innerHTML = options('Select tier', TIERS, p.level || '');
    $('#pfTiming').innerHTML = options('Select timing', TIMES, p.timing || '');
    syncNameLbl();
    pDlg.showModal();
  }
  pForm.addEventListener('change', e => {
    if (e.target.name === 'type') syncNameLbl();
    if (e.target.name === 'lang' && pForm.querySelectorAll('input[name=lang]:checked').length > 3) { e.target.checked = false; $('#pErr').textContent = 'Pick up to 3 languages.'; }
    else if (e.target.name === 'lang') $('#pErr').textContent = '';
  });
  pForm.addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(pForm), f = Object.fromEntries(fd);
    f.roles = fd.getAll('role').join(', '); f.language = fd.getAll('lang').join(', '); delete f.role; delete f.lang;
    if (f.name.trim().length < 2) return $('#pErr').textContent = 'Enter an IGN / team name.';
    if (!/^[A-Za-z0-9._]{1,30}$/.test(f.instagram.trim().replace(/^@/, ''))) return $('#pErr').textContent = 'Enter a valid Instagram ID.';
    const row = Number(f.row), id = f.id; delete f.row; delete f.id;
    const btn = pForm.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Saving…';
    busy('Saving post…');
    try {
      const r = await call('postSave', { row, id, p: f });
      if (r.ok) { if (r.data) { S.data = r.data; render(); } else await refresh(); unbusy(); pDlg.close(); flash('Post updated.'); }
      else { unbusy(); $('#pErr').textContent = r.error || 'Something went wrong.'; if (r.auth) { pDlg.close(); showLogin(r.error); } }
    } catch (err) { unbusy(); $('#pErr').textContent = 'Network error. Try again.'; }
    btn.disabled = false; btn.textContent = 'Save post';
  });

  /* ---------- actions ---------- */
  body.addEventListener('change', async e => {
    const el = e.target;
    if (el.dataset.act === 'selT') { S.sel = el.value; render(); }
    if (el.dataset.act === 'insDays') { S.statsDays = Number(el.value) || 7; loadStats(); }
    if (el.dataset.act === 'statusT') {
      const t = S.data.tournaments.find(x => x.id === el.dataset.id);
      await act(el, 'saveTournament', { t: { ...t, prize1: t.prizes[0], prize2: t.prizes[1], prize3: t.prizes[2], prize4: t.prizes[3], prize5: t.prizes[4], status: el.value } }, 'Status changed to ' + el.value + '.');
    }
  });

  body.addEventListener('click', async e => {
    const b = e.target.closest('[data-act]');
    if (!b || b.tagName === 'SELECT') return;
    if (b.hasAttribute('data-confirm') && !b.classList.contains('arm')) {
      const txt = b.textContent; b.classList.add('arm'); b.textContent = 'Tap again to confirm';
      setTimeout(() => { if (b.isConnected) { b.classList.remove('arm'); b.textContent = txt; } }, 3000);
      return;
    }
    const a = b.dataset.act, d = S.data;
    if (a === 'newT') return openEditor(null);
    if (a === 'insRefresh') return loadStats();
    if (a === 'slotNew') {
      const note = ($('#fsNote').value || '').trim();
      b.disabled = true; busy('Creating…');
      return call('slotCreate', { note }).then(r => {
        unbusy(); b.disabled = false;
        if (!r.ok) return flash(r.error || 'Something went wrong.', true);
        S.lastCode = r.code; if (r.data) { S.data = r.data; render(); } else refresh().then(render);
        flash('Code created.');
      }).catch(() => { unbusy(); b.disabled = false; flash('Network error. Try again.', true); });
    }
    if (a === 'slotCancel') return act(b, 'slotCancel', { code: b.dataset.code }, 'Code cancelled.');
    if (a === 'editP') return openPostEditor(d.posts.find(x => x.row === Number(b.dataset.row)));
    if (a === 'editT') return openEditor(d.tournaments.find(t => t.id === b.dataset.id));
    if (a === 'openRegs') { S.sel = b.dataset.id; S.tab = 'regs'; return render(); }
    if (a === 'copy') return copy(b.dataset.text, b);
    const t = d.tournaments.find(x => x.id === S.sel) || d.tournaments[0];
    if (a === 'copyWA') {
      const nums = d.registrations.filter(r => r.tournamentId === t.id && r.status === 'registered').map(r => '+91' + r.captainWhatsApp);
      return nums.length ? copy(nums.join('\n'), b) : flash('No confirmed teams yet.', true);
    }
    if (a === 'copySlots') {
      const list = d.registrations.filter(r => r.tournamentId === t.id && r.status === 'registered').sort((x, y) => x.slot - y.slot)
        .map(r => `#${r.slot} ${r.teamName}`);
      return list.length ? copy(`${t.name.toUpperCase()} – SLOT LIST\n\n${list.join('\n')}`, b) : flash('No confirmed teams yet.', true);
    }
    if (a === 'reg') {
      const r = d.registrations.find(x => x.row === Number(b.dataset.row));
      const label = { registered: 'Confirmed ' + r.teamName + '.', rejected: 'Removed ' + r.teamName + '. Slot is free again.', pending: 'Moved back to pending.' }[b.dataset.st];
      return act(b, 'regStatus', { row: r.row, tournamentId: r.tournamentId, teamName: r.teamName, status: b.dataset.st }, label);
    }
    if (a === 'post') return act(b, 'postApprove', { row: Number(b.dataset.row), id: b.dataset.id, approved: b.dataset.ap === '1' }, b.dataset.ap === '1' ? 'Post approved. It is live on the site.' : 'Post hidden from the site.');
    if (a === 'delPost') return act(b, 'postDelete', { row: Number(b.dataset.row), id: b.dataset.id }, 'Post deleted.');
  });

  async function act(el, op, extra, okText) {
    el.disabled = true;
    busy('Saving…');
    try {
      const r = await call(op, extra);
      if (r.ok) { if (r.data) { S.data = r.data; render(); } else await refresh(); unbusy(); flash(okText); }
      else { unbusy(); flash(r.error || 'Something went wrong.', true); if (r.auth) showLogin(r.error); el.disabled = false; }
    } catch (e) { unbusy(); flash('Network error. Try again.', true); el.disabled = false; }
  }

  async function copy(text, btn) {
    const old = btn.textContent;
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {}
      ta.remove(); btn.textContent = ok ? 'Copied' : 'Copy failed';
    }
    setTimeout(() => btn.textContent = old, 1500);
  }

  route();
})();
