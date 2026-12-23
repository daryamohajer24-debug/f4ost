/* ================= F40ST admin panel (open the site at #admin) ================= */
(() => {
  const view = $('#adminView'), body = $('#mgBody'), msg = $('#mgMsg');
  const S = { key: '', data: null, tab: 'tournaments', sel: '', booted: false, stats: null, statsDays: 7, draft: {} };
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
    DEMO.ledger = [
      { row: 2, created: 'd1', date: '2026-12-02', type: 'spend', category: 'Tools', amount: 899, note: 'Domain and editing tools', tournamentId: '' },
      { row: 3, created: 'd2', date: '2026-12-12', type: 'spend', category: 'Prizes', amount: 300, note: 'Livik Duo 12 Dec prizes', tournamentId: '' },
      { row: 4, created: 'd3', date: '2026-12-15', type: 'spend', category: 'Ads', amount: 500, note: 'Instagram boost', tournamentId: '' },
      { row: 5, created: 'd4', date: '2026-12-19', type: 'spend', category: 'Prizes', amount: 400, note: 'Livik Duo 19 Dec prizes', tournamentId: '' },
      { row: 6, created: 'd5', date: '2026-12-20', type: 'income', category: 'Sponsor', amount: 500, note: 'Local gaming cafe', tournamentId: '' }
    ];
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
        results: (DEMO.results || []).slice(),
        ledger: (DEMO.ledger || []).slice().reverse(),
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
    if (op === 'resultSet') {
      const keep = ((DEMO.results || []).find(y => y.tournamentId === x.tournamentId && y.teamName === x.teamName && y.place !== 'MVP') || {}).finishes;
      const R = (DEMO.results = (DEMO.results || []).filter(y => !(y.tournamentId === x.tournamentId && y.place !== 'MVP' && (y.teamName === x.teamName || (x.place && y.place === Number(x.place))))));
      if (Number(x.place)) R.push({ tournamentId: x.tournamentId, place: Number(x.place), teamName: x.teamName, finishes: keep === undefined ? '' : keep, player: '' });
      return { ok: true };
    }
    if (op === 'resultsSave') {
      const R = (DEMO.results = (DEMO.results || []).filter(y => y.tournamentId !== x.tournamentId));
      (x.places || []).forEach(p => R.push({ tournamentId: x.tournamentId, place: Number(p.place), teamName: p.teamName, finishes: p.finishes === '' ? '' : Number(p.finishes), player: '' }));
      if (x.mvp && x.mvp.player) R.push({ tournamentId: x.tournamentId, place: 'MVP', teamName: x.mvp.teamName, player: x.mvp.player, finishes: x.mvp.finishes === '' ? '' : Number(x.mvp.finishes) });
      return { ok: true };
    }
    if (op === 'resultFinishes') {
      const r = (DEMO.results || []).find(y => y.tournamentId === x.tournamentId && y.teamName === x.teamName && y.place !== 'MVP');
      if (!r) return { ok: false, error: 'Mark the place first.' };
      r.finishes = x.finishes === '' ? '' : Number(x.finishes); return { ok: true };
    }
    if (op === 'mvpSet') {
      DEMO.results = (DEMO.results || []).filter(y => !(y.tournamentId === x.tournamentId && y.place === 'MVP'));
      if (x.player) DEMO.results.push({ tournamentId: x.tournamentId, place: 'MVP', teamName: x.teamName, player: x.player, finishes: x.finishes === '' ? '' : Number(x.finishes) });
      return { ok: true };
    }
    if (op === 'ledgerAdd') {
      const L = (DEMO.ledger = DEMO.ledger || []);
      if (!(Number(x.amount) > 0)) return { ok: false, error: 'Enter an amount above 0.' };
      L.push({ row: L.length + 2, created: 'demo' + Date.now(), date: x.date, type: x.type, category: x.category, amount: Number(x.amount), note: x.note || '', tournamentId: x.tournamentId || '' });
      return { ok: true };
    }
    if (op === 'ledgerDel') { DEMO.ledger = (DEMO.ledger || []).filter(e => e.created !== x.created); return { ok: true }; }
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
    body.innerHTML = S.tab === 'tournaments' ? viewTournaments(d) : S.tab === 'regs' ? viewRegs(d) : S.tab === 'insights' ? viewInsights() : S.tab === 'free' ? viewFree(d) : S.tab === 'money' ? viewMoney(d) : viewPosts(d);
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
          <button class="mini" data-act="posterT" data-id="${esc(t.id)}">Poster</button>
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
    const ordinal = ['', '1st', '2nd', '3rd', '4th', '5th'], allRes = (d.results || []).filter(y => y.tournamentId === t.id), res = allRes.filter(y => y.place !== 'MVP'), mvp = allRes.find(y => y.place === 'MVP');
    const dr = S.draft[t.id] || {}, dirty = !!S.draft[t.id];
    const placeOf = r => dr.place && r.teamName in dr.place ? dr.place[r.teamName] : (res.find(y => y.teamName === r.teamName) || {}).place || 0,
      finOf = r => { if (dr.fin && r.teamName in dr.fin) return dr.fin[r.teamName]; const f = (res.find(y => y.teamName === r.teamName) || {}).finishes; return f === undefined || f === null ? '' : f; };
    const plist = regs.filter(r => r.status === 'registered').flatMap(r => [1, 2, 3, 4].map(i => r['p' + i + 'Ign']).concat([r.subIgn]).filter(Boolean).map(ign => ({ team: r.teamName, ign })));
    const nPlaces = 5;
    const winners = res.slice().sort((p, q) => p.place - q.place);
    const mvpSelV = dr.mvpSel !== undefined ? dr.mvpSel : mvp ? mvp.teamName + '\u0001' + mvp.player : '', mvpFinV = dr.mvpFin !== undefined ? dr.mvpFin : mvp && mvp.finishes !== '' ? mvp.finishes : '';
    const mvpForm = `<select class="mini-sel" id="mvpSel" style="width:auto;max-width:100%;padding:6px 8px;font-size:14px"><option value="">No MVP</option>${plist.map(p => `<option value="${esc(p.team + '\u0001' + p.ign)}" ${mvpSelV === p.team + '\u0001' + p.ign ? 'selected' : ''}>${esc(p.ign)} (${esc(p.team)})</option>`).join('')}</select>
      <input type="number" id="mvpFin" min="0" max="99" inputmode="numeric" placeholder="Finishes" value="${mvpFinV}" style="width:90px;padding:6px 8px;font-size:14px;border:2px solid #141414;border-radius:8px">
      `;
    const winBox = r0 => (regs.some(r => r.status === 'registered')) ? `<div class="mg-card win"><div class="mg-row"><h4>Winners</h4><span class="mg-btns" style="margin:0">${winners.length ? `<button class="mini" data-act="winPoster" data-id="${esc(t.id)}">Winners poster</button>` : ''}${mvp ? `<button class="mini" data-act="mvpPoster" data-id="${esc(t.id)}">MVP poster</button>` : ''}${winners.length ? '<button class="mini" data-act="copyWin">Copy winners</button>' : ''}</span></div>
        ${winners.map(w => `<div class="win-row"><b>${ordinal[w.place]}</b><span>${esc(w.teamName)}</span>${(t.prizes || [])[w.place - 1] ? `<em>${rs(t.prizes[w.place - 1])}</em>` : w.place === 5 && /^5th place/i.test(t.note || '') ? '<em>free slot</em>' : ''}${w.finishes !== '' && w.finishes !== undefined ? `<small>${w.finishes} fin.</small>` : ''}</div>`).join('') || '<div class="mg-meta">Pick each team\'s result below, add finishes and the MVP, then press Save results.</div>'}
        <div class="mvp-box"><b>MVP</b>${mvpForm}</div>
        <div class="mg-btns" style="margin-top:10px;align-items:center"><button class="mini go" data-act="resSave" ${dirty ? '' : 'disabled'}>Save results</button><span class="mg-meta" id="resDirty" style="color:#B54800" ${dirty ? '' : 'hidden'}><b>Unsaved changes</b></span></div></div>` : '';
    const cards = regs.map(r => {
      const pl = placeOf(r), finIn = pl ? `<label class="sr res-lbl">Finishes <input type="number" min="0" max="99" inputmode="numeric" data-act="fin" data-team="${esc(r.teamName)}" value="${finOf(r)}" style="width:70px;padding:6px 8px;font-size:14px;border:2px solid #141414;border-radius:8px"></label>` : '', resSel = r.status === 'registered' ? `<label class="sr res-lbl">Result <select class="mini-sel" data-act="place" data-team="${esc(r.teamName)}" style="width:auto;padding:6px 8px;font-size:14px">
          <option value="0">Not placed</option>${ordinal.slice(1, nPlaces + 1).map((o, i) => `<option value="${i + 1}" ${pl === i + 1 ? 'selected' : ''}>${o} place</option>`).join('')}</select></label>` : '';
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
        <div class="mg-row"><h4>#${r.slot} ${esc(r.teamName)}</h4><span>${(() => { const size = t.mode === 'Solo' ? 1 : t.mode === 'Duo' ? 2 : 4, n = [1, 2, 3, 4].filter(i => r['p' + i + 'Ign']).length; return n < size ? `<span class="st pending" title="Fewer players than the mode needs">${n}/${size} players</span> ` : ''; })()}${pl ? `<span class="st registered">${ordinal[pl]} place</span> ` : ''}<span class="st ${esc(r.status)}">${esc(r.status)}</span></span></div>
        ${r.status === 'expired' ? '<div class="mg-meta" style="color:#B54800"><b>Not verified within the hold time – slot released.</b></div>' : ''}
        <div class="mg-meta">
          ${t.mode === 'Solo' ? '' : `<span>Captain <b>${esc(r.captainName)}</b></span>`}
          <span>WhatsApp <b class="mono">${esc(r.captainWhatsApp)}</b> <button class="mini" style="padding:2px 8px" data-act="copy" data-text="${esc(r.captainWhatsApp)}">Copy</button></span>
          ${r.captainInstagram ? `<span>IG <b>@${esc(r.captainInstagram)}</b></span>` : ''}
          ${r.utr ? `<span>UTR <b class="mono">${esc(r.utr)}</b></span>` : ''}
        </div>
        <div class="pl">${players}</div>
        <div class="mg-btns">${btns}${resSel}${finIn}</div>
      </div>`;
    }).join('');
    return `<div class="mg-bar">
        <select class="mg-sel" data-act="selT" aria-label="Tournament">${d.tournaments.map(x => `<option value="${esc(x.id)}" ${x.id === t.id ? 'selected' : ''}>${esc(x.name)} – ${fmtDay(toDate(x.date, x.time))}</option>`).join('')}</select>
        <div class="mg-btns">
          <button class="mini" data-act="copyAll">Copy all match data</button>
          <button class="mini" data-act="copySlots">Copy slot list</button>
        </div>
      </div>
      <div class="stats" style="margin-bottom:16px">
        <div class="stat"><b>${n('registered')}</b>Confirmed</div>
        <div class="stat"><b>${n('pending')}</b>Pending payment</div>
        <div class="stat"><b>${t.slots - n('registered') - n('pending')}</b>Slots left</div>
        <div class="stat"><b>${gone}</b>Rejected / expired</div>
      </div>
      ${winBox()}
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

  function listRows(rows, total, fmt) {
    if (!rows.length) return '<div class="empty">Nothing yet.</div>';
    const max = Math.max(1, ...rows.map(r => r[1]));
    return `<div class="ins-list">${rows.map(r => `<div class="ins-row"><span class="nm">${esc(r[2] || r[0])}</span>
      <span class="tr"><i style="width:${Math.max(3, Math.round(r[1] * 100 / max))}%"></i></span>
      <span class="n">${fmt ? fmt(r[1]) : r[1]}<small>${total ? share(r[1], total) : ''}</small></span></div>`).join('')}</div>`;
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

  /* ---------- money: earnings and investments ---------- */
  const MONEY_CATS = { spend: ['Prizes', 'Ads', 'Tools', 'Other'], income: ['Sponsor', 'Other'] };
  const rs = n => (n < 0 ? '-' : '') + '₹' + Math.abs(Math.round(n * 100) / 100).toLocaleString('en-IN');
  function moneyCalc(d) {
    const led = d.ledger || [];
    const per = d.tournaments.map(t => {
      const paid = d.registrations.filter(r => r.tournamentId === t.id && r.status === 'registered' && !String(r.utr || '').startsWith('FREE-'));
      const pending = d.registrations.filter(r => r.tournamentId === t.id && r.status === 'pending').length;
      const mine = led.filter(x => x.tournamentId === t.id);
      const fees = (t.entryFee || 0) * paid.length;
      const spent = mine.filter(x => x.type === 'spend').reduce((a, x) => a + x.amount, 0), prizes = mine.filter(x => x.type === 'spend' && x.category === 'Prizes').reduce((a, x) => a + x.amount, 0);
      const extra = mine.filter(x => x.type === 'income').reduce((a, x) => a + x.amount, 0);
      /* prizes marked in Registrations -> Result count by themselves, unless you already added a Prizes entry for this match */
      const fromRes = (d.results || []).filter(y => y.tournamentId === t.id && y.place !== 'MVP').reduce((a, y) => a + ((t.prizes || [])[y.place - 1] || 0), 0), auto = prizes ? 0 : fromRes;
      return { t, fees, paidN: paid.length, pending, spent: spent + auto, prizes: prizes + auto, auto, extra, net: fees + extra - spent - auto };
    });
    const feeTotal = per.reduce((a, p) => a + p.fees, 0);
    const incomeOther = led.filter(x => x.type === 'income').reduce((a, x) => a + x.amount, 0);
    const autoTotal = per.reduce((a, p) => a + p.auto, 0), spentTotal = led.filter(x => x.type === 'spend').reduce((a, x) => a + x.amount, 0) + autoTotal;
    const byCat = MONEY_CATS.spend.map(c => [c, led.filter(x => x.type === 'spend' && x.category === c).reduce((a, x) => a + x.amount, 0) + (c === 'Prizes' ? autoTotal : 0), c]).filter(x => x[1] > 0);
    return { led, per, feeTotal, incomeOther, earned: feeTotal + incomeOther, spentTotal, byCat, profit: feeTotal + incomeOther - spentTotal };
  }

  function viewMoney(d) {
    const m = moneyCalc(d), today = new Date().toISOString().slice(0, 10), dr = S.moneyDraft || {}, type = dr.type || 'spend';
    const kpi = (label, val, sub, cls) => `<div class="kpi ${cls || ''}"><span>${label}</span><b>${val}</b><small>${sub || '&nbsp;'}</small></div>`;
    const loss = m.profit < 0;
    const matches = m.per.filter(p => p.fees || p.spent || p.extra || p.auto || (p.t.prizePool && toDate(p.t.date, p.t.time) < new Date()));
    const maxAbs = Math.max(1, ...matches.map(p => Math.abs(p.net)));
    const rows = matches.map(p => {
      const needPrize = p.t.prizePool && !p.prizes && toDate(p.t.date, p.t.time) < new Date();
      return `<div class="mn-row">
        <div class="mn-top"><span class="nm"><b>${esc(p.t.name)}</b><small>${fmtDay(toDate(p.t.date, p.t.time))} · ${p.t.entryFee ? rs(p.t.entryFee) + ' entry' : 'Free entry'}</small></span>
          <span class="mn-net ${p.net < 0 ? 'neg' : 'pos'}">${rs(p.net)}</span></div>
        <div class="mn-bar"><i class="${p.net < 0 ? 'neg' : 'pos'}" style="width:${Math.max(3, Math.round(Math.abs(p.net) * 100 / maxAbs))}%"></i></div>
        <div class="mn-sub"><span>Fees ${rs(p.fees)} (${p.paidN} paid${p.pending ? ', ' + p.pending + ' pending' : ''})</span><span>Spent ${rs(p.spent)}${p.prizes ? ' (prizes ' + rs(p.prizes) + (p.auto ? ', from results' : '') + ')' : ''}</span>${p.extra ? `<span>Other income ${rs(p.extra)}</span>` : ''}
          ${needPrize ? `<button class="mini" data-act="mPay" data-id="${esc(p.t.id)}" data-amt="${p.t.prizePool}">Add prizes ${rs(p.t.prizePool)}</button>` : ''}</div>
      </div>`;
    }).join('');
    const tn = id => (d.tournaments.find(t => t.id === id) || {}).name || '';
    const log = m.led.length ? m.led.map(x => `<div class="mn-log">
        <div><b>${esc(x.category)}</b>${x.note ? ' · ' + esc(x.note) : ''}<small>${esc(x.date)}${x.tournamentId ? ' · ' + esc(tn(x.tournamentId)) : ''}</small></div>
        <b class="mn-amt ${x.type === 'spend' ? 'neg' : 'pos'}">${x.type === 'spend' ? '-' : '+'}${rs(x.amount)}</b>
        <button class="mini no" data-act="mDel" data-row="${x.row}" data-created="${esc(x.created)}" data-confirm aria-label="Delete entry">Delete</button></div>`).join('') : '<p class="fs-sub">Nothing added yet.</p>';
    const card = (title, sub, inner) => `<section class="ins-card"><header><h4>${title}</h4>${sub ? `<small>${sub}</small>` : ''}</header>${inner}</section>`;
    return `<div class="mg-bar"><h3>MONEY</h3></div>
      <div class="kpis">
        ${kpi('Earned', rs(m.earned), `Entry fees ${rs(m.feeTotal)}${m.incomeOther ? ' · other ' + rs(m.incomeOther) : ''}`)}
        ${kpi('Invested', rs(m.spentTotal), 'everything you spent')}
        ${kpi(loss ? 'Loss so far' : 'Profit', rs(Math.abs(m.profit)), loss ? 'earn ' + rs(-m.profit) + ' more to break even' : 'after all spending', loss ? 'neg' : 'pos')}
        ${kpi('Recovered', m.spentTotal ? Math.min(999, Math.round(m.earned * 100 / m.spentTotal)) + '%' : '–', 'of what you invested')}
      </div>
      ${card('Add an entry', '', `<div class="mn-form">
        <div class="ins-seg" role="group" aria-label="Type"><button type="button" class="${type === 'spend' ? 'on' : ''}" data-act="mType" data-type="spend">I spent money</button><button type="button" class="${type === 'income' ? 'on' : ''}" data-act="mType" data-type="income">I earned extra</button></div>
        <div class="mn-fields">
          <label>Category<select id="mCat">${MONEY_CATS[type].map(c => `<option ${dr.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
          <label>Amount (₹)<input id="mAmt" type="number" inputmode="decimal" min="1" step="1" value="${esc(dr.amount || '')}" placeholder="0"></label>
          <label>Date<input id="mDate" type="date" value="${today}"></label>
          <label>Match (optional)<select id="mT"><option value="">Not linked</option>${d.tournaments.map(t => `<option value="${esc(t.id)}" ${dr.tournamentId === t.id ? 'selected' : ''}>${esc(t.name)} – ${fmtDay(toDate(t.date, t.time))}</option>`).join('')}</select></label>
          <label class="wide">Note (optional)<input id="mNote" maxlength="80" placeholder="e.g. Instagram boost, sponsor name"></label>
        </div>
        <button class="btn grad sm" data-act="mAdd">Add entry</button>
        <p class="fs-sub">Entry fees are counted by themselves from confirmed paid teams (free slot teams add nothing). Add only what you spent or extra money you got.</p>
      </div>`)}
      ${m.byCat.length ? card('Where the money went', '', listRows(m.byCat.map(x => [x[0], Math.round(x[1]), x[2]]), 0, rs)) : ''}
      ${rows ? card('Match by match', 'earned minus spent', `<div class="mn">${rows}</div>`) : ''}
      ${card('All entries', m.led.length + ' total', `<div class="mn-logs">${log}</div>`)}`;
  }

  function viewInsights() {
    const t = S.stats;
    const head = `<div class="mg-bar"><h3>INSIGHTS</h3><div class="mg-btns">
        <div class="ins-seg" role="group" aria-label="Period">${[[1, 'Today'], [7, '7 days'], [30, '30 days']].map(([v, l]) => `<button type="button" class="${v === S.statsDays ? 'on' : ''}" data-act="insDays" data-days="${v}">${l}</button>`).join('')}</div>
        <button class="mini" data-act="insRefresh">Refresh</button></div></div>`;
    if (!t) return head + '<div class="empty">Loading…</div>';
    if (!t.hasData) return head + `<div class="empty">No visits recorded for this period yet.<br>Tracking starts once <b>track.js</b> is on the site and the new script version is deployed. Your own visits are not counted.</div>`;
    const f = t.funnel, v = t.visits, regs = f.reg_ok || 0;
    const bars = t.days === 1 ? t.hours.map((n, h) => [String(h), n, h + ':00']) : t.daily.map(d => [d[0].slice(5), d[1], d[0]]);
    const max = Math.max(1, ...bars.map(x => x[1])), few = bars.length <= 10;
    const step = bars.length > 24 ? 5 : bars.length > 10 ? 3 : 1;
    const chart = `<div class="ins-chart" role="img" aria-label="Visits chart">${bars.map((x, i) => `<div class="ins-col" title="${esc(x[2])}: ${x[1]} visits">
        ${few || x[1] === max ? `<b>${x[1]}</b>` : ''}<i style="height:${Math.max(2, Math.round(x[1] * 100 / max * 0.78))}%"></i><span>${i % step === 0 ? esc(x[0]) : ''}</span></div>`).join('')}</div>`;
    const devNames = { p: 'Phone', t: 'Tablet', d: 'Computer' };
    const card = (title, sub, inner) => `<section class="ins-card"><header><h4>${title}</h4>${sub ? `<small>${sub}</small>` : ''}</header>${inner}</section>`;
    const kpi = (label, val, sub) => `<div class="kpi"><span>${label}</span><b>${val}</b><small>${sub || '&nbsp;'}</small></div>`;
    // the journey: tournaments page -> tapped Register -> filled the form -> registered
    const steps = [['Visited', v], ['Looked at tournaments', f['view:tournaments'] || 0], ['Tapped Register', f.reg_open || 0], ['Started the form', f.reg_start || 0], ['Registered', regs]];
    const journey = `<div class="jr">${steps.map(([l, n], i) => `<div class="jr-row"><span class="jr-l">${l}</span><span class="jr-t"><i style="width:${Math.max(3, Math.round(n * 100 / Math.max(1, v)))}%"></i></span><span class="jr-n">${n}<small>${i ? share(n, v) : ''}</small></span></div>`).join('')}</div>`;
    const taps = FUNNEL.filter(([k]) => !['view:tournaments', 'reg_open', 'reg_start', 'reg_ok'].includes(k) && f[k] > 0).map(([k, l]) => [k, f[k], l]);
    return head + `
      ${t.demo ? '<p class="note">Demo numbers, for preview only.</p>' : ''}
      <div class="kpis">
        ${kpi('Visits', v, `${t.visitors} people`)}
        ${kpi('New visitors', t.newVisitors, share(t.newVisitors, t.visitors) + ' of visitors')}
        ${kpi('Time on site', mmss(t.avgSecs), 'average per visit')}
        ${kpi('Registrations', regs, share(regs, v) + ' of visits')}
      </div>
      ${card('Visits', t.days === 1 ? 'by hour' : 'per day', chart)}
      <div class="ins-grid">
        ${card('Where they come from', '', listRows(t.sources, v))}
        ${card('Devices', '', listRows(['p', 't', 'd'].map(k => [k, t.devices[k] || 0, devNames[k]]).filter(x => x[1]), v))}
      </div>
      ${card('From visit to registration', 'share of all visits', journey)}
      ${t.tours.length ? card('By tournament', '', `<div class="tt">${t.tours.map(x => `<div class="tt-row"><span class="nm">${esc(((S.data && S.data.tournaments || []).find(q => q.id === x[0]) || {}).name || x[0])}</span><span class="n">${x[1]}<small>tapped Register</small></span><span class="n">${x[2]}<small>registered</small></span></div>`).join('')}</div>`) : ''}
      ${taps.length || t.actions.length ? `<div class="ins-grid">
        ${taps.length ? card('Other activity', 'share of visits', listRows(taps, v)) : ''}
        ${t.actions.length ? card('Other taps', '', listRows(t.actions, 0)) : ''}</div>` : ''}
      <details class="ins-tip"><summary>See which place each visit comes from</summary>
        <p>Use tagged links so each place shows by name: <span class="mono">?s=ig_bio</span> in your Instagram bio, <span class="mono">?s=wa_channel</span> in the channel, <span class="mono">?s=yt</span> on YouTube. Example: ${esc(location.origin + location.pathname)}?s=ig_bio</p></details>`;
  }


  /* ---------- Find Team post editor (same fields and look as the public post form) ---------- */
  /* one-click poster */
  const posterDlg = document.getElementById('posterDlg'), posterBox = document.getElementById('posterBox');
  let posterCv = null, posterT = null, posterKind = '';
  async function openPoster(t, kind) {
    if (!t) return;
    try { await loadPoster(); } catch (e) { return flash('Could not load the poster tool. Try again.', true); }
    posterT = t; posterKind = kind; posterCv = null; posterBox.innerHTML = '<p class="sr" style="margin:0">Drawing the poster…</p>'; posterDlg.showModal();
    try {
      const po = { logo: window.QX_POSTER_Q, helmet: window.QX_POSTER_HELMET };
      const D = S.data || {}, rs0 = (D.results || []).filter(y => y.tournamentId === t.id), ign = r => [1, 2, 3, 4].map(i => r['p' + i + 'Ign']).filter(Boolean);
      if (kind === 'winners') posterCv = await QXPoster.renderWinners(t, rs0.filter(y => y.place !== 'MVP').map(y => ({ ...y, players: ign((D.registrations || []).find(r => r.tournamentId === t.id && r.teamName === y.teamName) || {}) })), po);
      else if (/^team:/.test(kind)) { const pn = Number(kind.split(':')[1]), y = rs0.find(z => z.place === pn) || {}; posterCv = await QXPoster.renderTeam(t, { ...y, players: ign((D.registrations || []).find(r => r.tournamentId === t.id && r.teamName === y.teamName) || {}) }, po); }
      else if (kind === 'mvp') posterCv = await QXPoster.renderMvp(t, rs0.find(y => y.place === 'MVP') || {}, po);
      else posterCv = await QXPoster.render(t, po);
      posterCv.className = 'poster-cv'; posterBox.innerHTML = ''; posterBox.appendChild(posterCv);
      document.getElementById('posterShare').hidden = !(navigator.canShare && navigator.share);
    } catch (e) { posterBox.innerHTML = '<p class="sr" style="margin:0">Could not draw the poster.</p>'; }
  }
  const posterBlob = () => new Promise(res => posterCv.toBlob(res, 'image/png'));
  document.getElementById('posterSave').addEventListener('click', async () => {
    if (!posterCv) return;
    try {
      const blob = await posterBlob(), url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = QXPoster.fileName(posterT, posterKind); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (e) { flash('Download did not start. Long-press the poster to save it.', true); }
  });
  document.getElementById('posterShare').addEventListener('click', async () => {
    try { const f = new File([await posterBlob()], QXPoster.fileName(posterT, posterKind), { type: 'image/png' }); if (navigator.canShare({ files: [f] })) await navigator.share({ files: [f] }); } catch (e) {}
  });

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
  body.addEventListener('input', e => {              // finishes typed on a team card: keep it as a draft (no save, no reload)
    const el = e.target;
    const t = S.data.tournaments.find(x => x.id === S.sel) || S.data.tournaments[0], d = (S.draft[t.id] = S.draft[t.id] || {});
    if (el.id === 'mvpFin') d.mvpFin = el.value;
    else if (el.dataset.act === 'fin') (d.fin = d.fin || {})[el.dataset.team] = el.value;
    else return;
    markDirty();
  });
  function markDirty() {
    const b = body.querySelector('[data-act="resSave"]'), l = $('#resDirty');
    if (b) b.disabled = false; if (l) l.hidden = false;
  }
  body.addEventListener('change', async e => {
    const el = e.target;
    if (el.dataset.act === 'selT') { S.sel = el.value; render(); }
    if (el.dataset.act === 'insDays') { S.statsDays = Number(el.value) || 7; loadStats(); }
    if (el.dataset.act === 'place') {                // nothing is sent yet: the choice is kept on this page until "Save results"
      const t = S.data.tournaments.find(x => x.id === S.sel) || S.data.tournaments[0], d = (S.draft[t.id] = S.draft[t.id] || {});
      d.place = d.place || {}; d.fin = d.fin || {};
      const v = Number(el.value), saved = (S.data.results || []).filter(y => y.tournamentId === t.id && y.place !== 'MVP');
      const cur = tm => tm in d.place ? d.place[tm] : (saved.find(y => y.teamName === tm) || {}).place || 0;
      const teams = S.data.registrations.filter(r => r.tournamentId === t.id && r.status === 'registered').map(r => r.teamName);
      if (v) teams.forEach(tm => { if (tm !== el.dataset.team && cur(tm) === v) { d.place[tm] = 0; delete d.fin[tm]; } });   // a place belongs to one team
      d.place[el.dataset.team] = v;
      if (!v) delete d.fin[el.dataset.team];
      render();
    }
    if (el.id === 'mvpSel' || el.id === 'mvpFin') {
      const t = S.data.tournaments.find(x => x.id === S.sel) || S.data.tournaments[0], d = (S.draft[t.id] = S.draft[t.id] || {});
      d.mvpSel = $('#mvpSel').value; d.mvpFin = $('#mvpFin').value; markDirty();     // no re-draw here: it would swallow the click on "Save results"
    }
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
    if (a === 'mType') { S.moneyDraft = { ...(S.moneyDraft || {}), type: b.dataset.type, category: '' }; return render(); }
    if (a === 'mPay') { S.moneyDraft = { type: 'spend', category: 'Prizes', tournamentId: b.dataset.id, amount: b.dataset.amt }; render(); return $('#mAmt').scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    if (a === 'mAdd') {
      const dr = S.moneyDraft || {}, type = dr.type || 'spend';
      const body = { type, category: $('#mCat').value, amount: $('#mAmt').value, date: $('#mDate').value, tournamentId: $('#mT').value, note: $('#mNote').value };
      if (!(Number(body.amount) > 0)) return flash('Enter an amount above 0.', true);
      return act(b, 'ledgerAdd', body, 'Entry added.').then(() => { S.moneyDraft = { type }; render(); });
    }
    if (a === 'mDel') return act(b, 'ledgerDel', { row: Number(b.dataset.row), created: b.dataset.created }, 'Entry deleted.');
    if (a === 'insDays') { S.statsDays = Number(b.dataset.days) || 7; return loadStats(); }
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
    if (a === 'posterT') return openPoster(d.tournaments.find(t => t.id === b.dataset.id));
    if (a === 'winPoster') return openPoster(d.tournaments.find(t => t.id === b.dataset.id), 'winners');
    if (a === 'teamPoster') return openPoster(d.tournaments.find(t => t.id === b.dataset.id), 'team:' + b.dataset.place);
    if (a === 'mvpPoster') return openPoster(d.tournaments.find(t => t.id === b.dataset.id), 'mvp');
    if (a === 'resSave') {
      const t = d.tournaments.find(x => x.id === S.sel) || d.tournaments[0], dr = S.draft[t.id];
      if (!dr) return;
      const saved = (d.results || []).filter(y => y.tournamentId === t.id && y.place !== 'MVP');
      const places = [];
      d.registrations.filter(r => r.tournamentId === t.id && r.status === 'registered').forEach(r => {
        const sv = saved.find(y => y.teamName === r.teamName) || {};
        const pl = dr.place && r.teamName in dr.place ? dr.place[r.teamName] : sv.place || 0;
        if (!pl) return;
        const f = dr.fin && r.teamName in dr.fin ? dr.fin[r.teamName] : sv.finishes === undefined ? '' : sv.finishes;
        places.push({ teamName: r.teamName, place: pl, finishes: f === null ? '' : f });
      });
      const mv = (d.results || []).find(y => y.tournamentId === t.id && y.place === 'MVP');
      const sel = ($('#mvpSel') ? $('#mvpSel').value : mv ? mv.teamName + '\u0001' + mv.player : '').split('\u0001');
      const keep = dr; delete S.draft[t.id];
      const ok = await act(b, 'resultsSave', { tournamentId: t.id, places, mvp: { teamName: sel[0] || '', player: sel[1] || '', finishes: $('#mvpFin') ? $('#mvpFin').value : '' } }, 'Results saved.');
      if (!ok) { S.draft[t.id] = keep; }
      return;
    }
    if (a === 'editT') return openEditor(d.tournaments.find(t => t.id === b.dataset.id));
    if (a === 'openRegs') { S.sel = b.dataset.id; S.tab = 'regs'; return render(); }
    if (a === 'copy') return copy(b.dataset.text, b);
    const t = d.tournaments.find(x => x.id === S.sel) || d.tournaments[0];
    if (a === 'copyAll') {                          // the whole match as plain text: match details + every team with all its data
      const regs = d.registrations.filter(r => r.tournamentId === t.id && r.status !== 'rejected' && r.status !== 'expired').sort((x, y) => x.slot - y.slot);
      if (!regs.length) return flash('No teams yet.', true);
      const solo = t.mode === 'Solo', ok = regs.filter(r => r.status === 'registered').length, pend = regs.length - ok;
      const head = [`${t.name.toUpperCase()}`, `${t.map} · ${t.mode} ${t.perspective} · ${fmtDay(toDate(t.date, t.time))}, ${fmtTime(toDate(t.date, t.time))}`,
        `Entry: ${t.entryFee ? '₹' + t.entryFee : 'Free'} · Prize pool: ₹${t.prizePool} · Slots: ${t.slots}`, `Confirmed: ${ok}${pend ? ' · Pending payment: ' + pend : ''}`];
      const body = regs.map(r => {
        const pl = [1, 2, 3, 4].filter(i => r['p' + i + 'Ign']).map(i => `${solo ? 'Player' : 'P' + i}: ${r['p' + i + 'Ign']} (${r['p' + i + 'Uid']})`);
        if (r.subIgn) pl.push(`Sub: ${r.subIgn} (${r.subUid})`);
        return [`#${r.slot} ${r.teamName}${r.status === 'pending' ? ' [PENDING]' : ''}`,
          solo ? '' : `Captain: ${r.captainName}`, `WhatsApp: +91${r.captainWhatsApp}`, r.captainInstagram ? `Instagram: @${r.captainInstagram}` : '',
          ...pl, r.utr ? `Payment: ${r.utr}` : ''].filter(Boolean).join('\n');
      });
      return copy(head.join('\n') + '\n\n' + body.join('\n\n'), b);
    }
    if (a === 'copyWin') {
      const w = (d.results || []).filter(y => y.tournamentId === t.id && y.place !== 'MVP').sort((p, q) => p.place - q.place), o = ['', '1st', '2nd', '3rd', '4th', '5th'];
      return copy(`${t.name.toUpperCase()} - WINNERS\n\n` + w.map(y => `${o[y.place]}: ${y.teamName}${(t.prizes || [])[y.place - 1] ? ' - ₹' + t.prizes[y.place - 1] : y.place === 5 && /^5th place/i.test(t.note || '') ? ' - free slot in next paid match' : ''}`).join('\n'), b);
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
      if (r.ok) { if (r.data) { S.data = r.data; render(); } else await refresh(); unbusy(); flash(okText); return true; }
      else { unbusy(); flash(r.error || 'Something went wrong.', true); if (r.auth) showLogin(r.error); el.disabled = false; return false; }
    } catch (e) { unbusy(); flash('Network error. Try again.', true); el.disabled = false; return false; }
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
