/* F40ST – Results page. Loaded only when someone opens #results.
   One month at a time (year + month are always chosen, default = this month), plus a Paid / Free filter. */
(function () {
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const now = new Date(), F = { year: String(now.getFullYear()), month: String(now.getMonth() + 1), type: '' };
  let periods = null, month = null, loading = false;     // periods: months that have results; month: the matches of the chosen month
  const pad = n => String(n).padStart(2, '0');

  async function open() {
    if (periods) return draw();
    await load();
  }

  async function load() {
    if (loading) return; loading = true;
    $('#rList').innerHTML = '<div class="r-load" role="status" aria-label="Loading results"><span class="spin"></span></div>';
    try {
      const r = await api('results&ym=' + F.year + '-' + pad(F.month));
      periods = r.periods || []; month = r.results || [];
    } catch (e) { loading = false; periods = null; $('#rList').innerHTML = '<div class="empty">Could not load results. Please refresh.</div>'; return; }
    loading = false; draw();
  }

  function filters() {
    const cy = String(now.getFullYear()), cm = now.getMonth() + 1;
    const years = [...new Set(periods.map(p => p.slice(0, 4)).concat([cy]))].sort().reverse();
    let months = periods.filter(p => p.slice(0, 4) === F.year).map(p => Number(p.slice(5)));
    if (F.year === cy && !months.includes(cm)) months.push(cm);
    months = [...new Set(months)].sort((a, b) => a - b);
    if (!months.includes(Number(F.month))) months.push(Number(F.month)), months.sort((a, b) => a - b);
    const sel = (id, label, opts, val) => `<label class="r-f"><span>${label}</span><select id="${id}">${opts.map(o => `<option value="${o[0]}" ${String(o[0]) === String(val) ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label>`;
    $('#rFilters').innerHTML = sel('rfYear', 'Year', years.map(y => [y, y]), F.year)
      + sel('rfMonth', 'Month', months.map(m => [m, MONTHS[m - 1]]), F.month)
      + sel('rfType', 'Type', [['', 'Paid and free'], ['paid', 'Paid'], ['free', 'Free']], F.type);
  }

  function draw() {
    filters();
    const list = (month || []).filter(t => !F.type || (F.type === 'paid') === (t.entryFee > 0));
    $('#rCount').textContent = list.length + (list.length === 1 ? ' match' : ' matches') + ' in ' + MONTHS[F.month - 1] + ' ' + F.year;
    if (!list.length) { $('#rList').innerHTML = '<div class="empty">No results for ' + MONTHS[F.month - 1] + ' ' + F.year + (F.type ? ' with this filter' : '') + '.</div>'; return; }
    $('#rList').innerHTML = list.map(resultCardHtml).join('');
  }

  document.addEventListener('change', e => {
    const id = e.target.id;
    if (!periods || !/^rf(Year|Month|Type)$/.test(id || '')) return;
    if (id === 'rfType') { F.type = e.target.value; return draw(); }
    if (id === 'rfYear') {                                   // new year: pick its newest month that has results (or this month)
      F.year = e.target.value;
      const ms = periods.filter(p => p.slice(0, 4) === F.year).map(p => Number(p.slice(5)));
      F.month = String(ms.length ? Math.max(...ms) : (F.year === String(now.getFullYear()) ? now.getMonth() + 1 : 1));
    } else F.month = e.target.value;
    load();
  });

  window.QXResults = { open };
})();
