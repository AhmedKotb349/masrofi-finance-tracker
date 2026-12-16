/* ---------- pages: dashboard · transactions · budgets · goals ---------- */
const PAGES = {};
const MAP = { m: null };
const ph = (k, sub, right = '') => `<div class="ph d-flex flex-wrap align-items-end gap-2 justify-content-between"><div><h1>${t(k)}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="d-flex gap-2 flex-wrap no-print">${right}</div></div>`;
const catChip = c => `<span class="cat-ch"><i style="background:${c.color}"></i>${esc(cname(c))}</span>`;
const catIc = c => `<span class="tr-ic" style="background:${c.color}"><i class="fa-solid ${c.icon}"></i></span>`;
const addBtn = (act, k) => `<button class="btn btn-primary" data-act="${act}"><i class="fa-solid fa-plus"></i> ${t(k)}</button>`;
const refresh = () => route();
const rateAge = () => { const r = S.rates; return r ? `${t('rDate')}: ${dfmt(r.pd, { dateStyle: 'medium', timeStyle: 'short' })} · ${t('rChecked')}: ${dfmt(r.t, { timeStyle: 'short', dateStyle: 'medium' })}` : t('rOffline'); };

/* ===== dashboard ===== */
PAGES.dash = {
  r() {
    const td = today(), m = monthOf(td), inc = monthTot(m, 'i'), exp = monthTot(m, 'e'), rate = inc > 0 ? Math.round((inc - exp) / inc * 100) : 0, h = new Date().getHours();
    const greet = h < 12 ? t('gm') : h < 18 ? t('ga') : t('ge'), cur = S.pref.cur;
    if (!S.tx.length && !S.bills.length) return ph('nav_dash', t('dashSub'), addBtn('txNew', 'addTx')) + `<div class="glass card-g empty"><i class="fa-solid fa-wallet"></i><h2 class="h5 justify-content-center">${greet}، ${esc(S.profile.name)}</h2><p>${t('emptyDash')}</p><div class="d-flex gap-2 justify-content-center flex-wrap"><button class="btn btn-primary" data-act="txNew">${t('addTx')}</button><button class="btn btn-outline-secondary" data-act="demo">${t('loadDemo')}</button></div></div>`;
    const due = S.bills.map(b => ({ b, d: diffDays(b.next, td) })).filter(x => x.d <= 7).sort((a, b) => a.d - b.d);
    const over = Object.keys(S.budgets).map(id => ({ id, p: spentCat(m, id) / S.budgets[id] })).filter(x => x.p >= .8).sort((a, b) => b.p - a.p);
    const bud = Object.keys(S.budgets).map(id => ({ id, lim: S.budgets[id], sp: spentCat(m, id) })).sort((a, b) => b.sp / b.lim - a.sp / a.lim).slice(0, 4);
    const dn = new Date(), dim = new Date(dn.getFullYear(), dn.getMonth() + 1, 0).getDate(), dl = dim - dn.getDate() + 1, bIds = Object.keys(S.budgets), pool = bIds.length ? sum(bIds, i => S.budgets[i]) - sum(bIds, i => spentCat(m, i)) : inc - exp, safe = Math.max(0, pool / dl);
    const wk = [...Array(7)].map((_, i) => { const d = addDays(td, i - 6); return { d, v: sum(S.tx.filter(x => x.type === 'e' && x.date === d), txBase) }; }), wmx = Math.max(1, ...wk.map(x => x.v));
    const rec = S.tx.slice().sort((a, b) => b.date.localeCompare(a.date) || 0).slice(0, 6), R_ = R();
    return `<div class="ph d-flex flex-wrap align-items-end gap-2 justify-content-between"><div><h1>${greet}، ${esc(S.profile.name)}</h1><p>${t('dashSub')}</p></div><div class="d-flex gap-2">${addBtn('txNew', 'addTx')}<a class="btn btn-outline-secondary" href="#/reports"><i class="fa-solid fa-chart-column"></i> ${t('nav_reports')}</a></div></div>
    <div class="row g-3 mb-3"><div class="col-6 col-lg-3"><div class="kpi k1"><i class="fa-solid fa-wallet"></i><small>${t('balance')}</small><b><span class="num" data-odo="${balance()}">0</span> <em>${cur}</em></b></div></div>
    <div class="col-6 col-lg-3"><div class="kpi k2"><i class="fa-solid fa-circle-arrow-down"></i><small>${t('incM')}</small><b class="in"><span data-odo="${inc}">0</span> <em>${cur}</em></b></div></div>
    <div class="col-6 col-lg-3"><div class="kpi k3"><i class="fa-solid fa-circle-arrow-up"></i><small>${t('expM')}</small><b class="out"><span data-odo="${exp}">0</span> <em>${cur}</em></b></div></div>
    <div class="col-6 col-lg-3"><div class="kpi k4"><i class="fa-solid fa-piggy-bank"></i><small>${t('saveRate')}</small><b>${rate}<em>%</em></b></div></div></div>
    <div class="row g-3 mb-3"><div class="col-lg-7"><div class="glass card-g"><h2><i class="fa-solid fa-circle-exclamation"></i> ${t('needAct')}</h2>
    ${due.length || over.length ? due.map(x => `<div class="d-flex align-items-center gap-2 py-2 border-bottom flex-wrap"><span class="pill ${x.d < 0 ? 'hi' : x.d <= 1 ? 'md' : 'lo'}">${x.d < 0 ? t('overdueBy').replace('{n}', -x.d) : x.d === 0 ? t('dueToday') : t('inDays').replace('{n}', x.d)}</span><b class="flex-grow-1">${esc(x.b.name)}</b><span class="num">${money(x.b.amt, x.b.cur)}</span><button class="btn btn-outline-secondary btn-sm" data-act="payBill" data-id="${x.b.id}">${t('markPaid')}</button></div>`).join('') + over.map(x => `<div class="d-flex align-items-center gap-2 py-2 border-bottom"><span class="pill ${x.p >= 1 ? 'hi' : 'md'}">${Math.round(x.p * 100)}%</span><b class="flex-grow-1">${esc(cname(cat(x.id)))}</b><a class="btn btn-outline-secondary btn-sm" href="#/budgets">${t('open')}</a></div>`).join('') : `<div class="empty"><i class="fa-solid fa-circle-check"></i>${t('allClear')}</div>`}</div></div>
    <div class="col-lg-5"><div class="hero"><small>${t('last6')}</small><div class="big">${nf(inc - exp)} <small>${cur}</small></div><small>${t('netM')}</small><div style="height:200px;margin-top:8px"><canvas id="cDash" aria-label="${t('last6')}" role="img"></canvas></div></div></div></div>
    <div class="row g-3 mb-3"><div class="col-md-5"><div class="glass card-g safe"><h2><i class="fa-solid fa-shield-halved"></i> ${t('safeToday')}</h2><div class="display-6 fw-bold num" style="direction:ltr;text-align:start"><span data-odo="${safe}">0</span> <small class="fs-6 text-secondary">${cur}</small></div><small class="text-secondary">${t('safeNote')} · ${dl} ${AR() ? 'يوم' : 'days'}</small></div></div><div class="col-md-7"><div class="glass card-g"><h2><i class="fa-solid fa-chart-column"></i> ${t('last7')}</h2><div class="mini">${wk.map(x => `<div class="${x.d === td ? 't' : ''}"><i style="height:${Math.max(4, x.v / wmx * 90)}px" title="${money(x.v)}"></i>${new Intl.DateTimeFormat(LOC(), { weekday: 'short' }).format(new Date(x.d + 'T00:00:00'))}</div>`).join('')}</div></div></div></div>
    <div class="row g-3 mb-3"><div class="col-lg-4"><div class="glass card-g"><h2><i class="fa-solid fa-chart-pie"></i> ${t('nav_budgets')}</h2>${bud.length ? bud.map(x => { const p = x.sp / x.lim; return `<div class="mb-3"><div class="dotted"><span>${esc(cname(cat(x.id)))}</span><span class="num small">${money(x.sp)} / ${money(x.lim)}</span></div><div class="prog ${p >= 1 ? 'b' : p >= .8 ? 'w' : ''}"><i style="width:${Math.min(100, p * 100)}%"></i></div></div>`; }).join('') : `<div class="empty">${t('noBud')}</div>`}</div></div>
    <div class="col-lg-4"><div class="glass card-g"><h2><i class="fa-solid fa-bullseye"></i> ${t('nav_goals')}</h2>${S.goals.length ? S.goals.slice(0, 3).map(g => { const p = Math.min(100, g.saved / g.target * 100); return `<div class="mb-3"><div class="dotted"><span><i class="fa-solid ${g.icon || 'fa-bullseye'}"></i> ${esc(g.name)}</span><b class="num">${Math.round(p)}%</b></div><div class="prog ok"><i style="width:${p}%"></i></div></div>`; }).join('') : `<div class="empty">${t('noGoals')}</div>`}</div></div>
    <div class="col-lg-4"><div class="glass card-g"><h2><i class="fa-solid fa-money-bill-transfer"></i> ${t('nav_currency')}</h2>${['USD', 'EUR', 'GBP', 'SAR'].filter(c => c !== cur).slice(0, 4).map(c => `<div class="dotted mb-2"><span>1 ${c}</span><b class="num">${nf(conv(1, c, cur), 2)} ${cur}</b></div>`).join('')}<small class="text-secondary d-block mt-2">${rateAge()}</small></div></div></div>
    <div class="glass card-g"><h2><i class="fa-solid fa-clock-rotate-left"></i> ${t('recent')}</h2>${rec.map(x => { const c = cat(x.cat); return `<div class="d-flex align-items-center gap-3 py-2 border-bottom">${catIc(c)}<div class="flex-grow-1"><b>${esc(x.note || cname(c))}</b><div class="small text-secondary">${dfmt(x.date)} · ${esc(cname(c))}</div></div><span class="${x.type === 'i' ? 'in' : 'out'} num">${x.type === 'i' ? '+' : '−'}${money(x.amt, x.cur)}</span></div>`; }).join('')}<div class="mt-2"><a href="#/transactions">${t('seeAll')}</a></div></div>`;
  },
  a() {
    $$('[data-odo]').forEach(e => odo(e, +e.dataset.odo));
    const ms = []; for (let i = 5; i >= 0; i--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); ms.push(iso(d).slice(0, 7)); }
    chart('cDash', { type: 'bar', data: { labels: ms.map(mshort), datasets: [{ label: t('income'), data: ms.map(m => Math.round(monthTot(m, 'i'))), backgroundColor: 'rgba(255,255,255,.92)', borderRadius: 6 }, { label: t('expense'), data: ms.map(m => Math.round(monthTot(m, 'e'))), backgroundColor: '#FFC857', borderRadius: 6 }] }, options: { maintainAspectRatio: false, plugins: { legend: { labels: { color: '#fff', boxWidth: 10 } } }, scales: { x: { ticks: { color: '#fff' }, grid: { display: false } }, y: { ticks: { color: 'rgba(255,255,255,.8)' }, grid: { color: 'rgba(255,255,255,.15)' } } } } });
  }
};
Object.assign(ACT, {
  txNew: () => txForm(), demo: async () => { if (await ask(t('loadDemo'), t('demoAsk'))) { seedDemo(); toast('success', t('demoOk')); refresh(); } },
  payBill: a => { const b = S.bills.find(x => x.id === a.dataset.id); if (!b) return; addTx({ type: 'e', amt: b.amt, cur: b.cur, cat: b.cat, date: today(), note: b.name }); b.next = addFreq(b.next, b.freq); save(); toast('success', t('paidOk')); refresh(); }
});

/* ===== transactions ===== */
const TF = { ty: 'all', cat: 'all', from: '', to: '', q: '' };
const txFiltered = () => S.tx.filter(x => (TF.ty === 'all' || x.type === TF.ty) && (TF.cat === 'all' || x.cat === TF.cat) && (!TF.from || x.date >= TF.from) && (!TF.to || x.date <= TF.to) && (!TF.q || (x.note + ' ' + cname(cat(x.cat))).toLowerCase().includes(TF.q.toLowerCase()))).sort((a, b) => b.date.localeCompare(a.date));
function exportTx() { exportCSV('masrofi-transactions.csv', [[t('date'), t('type'), t('category'), t('note'), t('amount'), t('currency'), S.pref.cur].concat([]), ...txFiltered().map(x => [x.date, x.type === 'i' ? t('income') : t('expense'), cname(cat(x.cat)), x.note, x.amt, x.cur, Math.round(txBase(x) * 100) / 100])]); }
PAGES.transactions = {
  r() {
    const L_ = txFiltered(), i = sum(L_.filter(x => x.type === 'i'), txBase), e = sum(L_.filter(x => x.type === 'e'), txBase);
    return ph('nav_transactions', `${L_.length} ${t('entries')}`, addBtn('txNew', 'addTx') + `<button class="btn btn-outline-secondary" data-act="txCsv"><i class="fa-solid fa-download"></i> CSV</button>`) +
      `<div class="glass card-g mb-3 no-print"><div class="row g-2"><div class="col-6 col-md-2"><label class="form-label">${t('type')}</label><select class="form-select" data-tf="ty"><option value="all">${t('fAll')}</option><option value="i" ${TF.ty === 'i' ? 'selected' : ''}>${t('income')}</option><option value="e" ${TF.ty === 'e' ? 'selected' : ''}>${t('expense')}</option></select></div>
      <div class="col-6 col-md-3"><label class="form-label">${t('category')}</label><select class="form-select" data-tf="cat"><option value="all">${t('fAll')}</option>${allCats().map(c => `<option value="${c.id}" ${TF.cat === c.id ? 'selected' : ''}>${esc(cname(c))}</option>`).join('')}</select></div>
      <div class="col-6 col-md-2"><label class="form-label">${t('from')}</label><input type="date" class="form-control" data-tf="from" value="${TF.from}"></div><div class="col-6 col-md-2"><label class="form-label">${t('to')}</label><input type="date" class="form-control" data-tf="to" value="${TF.to}"></div>
      <div class="col-12 col-md-3"><label class="form-label">${t('search')}</label><input class="form-control" data-tf="q" value="${esc(TF.q)}" placeholder="${t('searchTx')}"></div></div>
      <div class="d-flex gap-3 flex-wrap mt-3"><span class="in num">+${money(i)}</span><span class="out num">−${money(e)}</span><b class="num">= ${money(i - e)}</b></div></div>
      <div class="glass card-g"><div class="table-responsive">${L_.length ? `<table class="table align-middle"><thead><tr><th>${t('date')}</th><th>${t('note')}</th><th>${t('category')}</th><th class="text-end">${t('amount')}</th><th></th></tr></thead><tbody>${L_.slice(0, 300).map(x => { const c = cat(x.cat); return `<tr><td class="text-nowrap">${dfmt(x.date)}</td><td><div class="d-flex align-items-center gap-2">${catIc(c)}<b>${esc(x.note || cname(c))}</b></div></td><td>${catChip(c)}</td><td class="text-end num text-nowrap ${x.type === 'i' ? 'in' : 'out'}">${x.type === 'i' ? '+' : '−'}${money(x.amt, x.cur)}${x.cur !== S.pref.cur ? `<div class="small text-secondary fw-normal">≈ ${money(txBase(x))}</div>` : ''}</td><td class="text-nowrap text-end"><button class="btn-i" style="width:34px;height:34px" data-act="txEdit" data-id="${x.id}" aria-label="${t('edit')}"><i class="fa-solid fa-pencil"></i></button> <button class="btn-i" style="width:34px;height:34px" data-act="txDel" data-id="${x.id}" aria-label="${t('del')}"><i class="fa-solid fa-trash"></i></button></td></tr>`; }).join('')}</tbody></table>` : `<div class="empty"><i class="fa-solid fa-inbox"></i>${t('noTx')}</div>`}</div></div>`;
  },
  a() { $$('[data-tf]').forEach(el => el.addEventListener(el.dataset.tf === 'q' ? 'input' : 'change', () => { TF[el.dataset.tf] = el.value; const p = el.selectionStart; route(); if (el.dataset.tf === 'q') { const n = $('[data-tf=q]'); n.focus(); n.setSelectionRange(p, p); } })); }
};
Object.assign(ACT, { txCsv: exportTx, txEdit: a => txForm(a.dataset.id), txDel: async a => { if (await ask(t('delAsk'), t('delTx'), true)) { S.tx = S.tx.filter(x => x.id !== a.dataset.id); save(); refresh(); } } });
function txForm(id) {
  const x = S.tx.find(k => k.id === id) || { type: 'e', amt: '', cur: S.pref.cur, cat: 'food', date: today(), note: '' };
  const grid = (ty, v) => { const cs = catsOf(ty); return cs.map((c, i) => `<label><input type="radio" name="cat" value="${c.id}" hidden ${(c.id === v || (!cs.some(k => k.id === v) && !i)) ? 'checked' : ''}><span><em style="background:${c.color}"><i class="fa-solid ${c.icon}"></i></em>${esc(cname(c))}</span></label>`).join(''); };
  modal(id ? t('editTx') : t('addTx'), `<div class="tsw mb-2"><label><input type="radio" name="type" value="e" hidden ${x.type === 'e' ? 'checked' : ''}><span class="e"><i class="fa-solid fa-arrow-up"></i> ${t('expense')}</span></label><label><input type="radio" name="type" value="i" hidden ${x.type === 'i' ? 'checked' : ''}><span class="i"><i class="fa-solid fa-arrow-down"></i> ${t('income')}</span></label></div>
    <div class="text-center mb-3"><input class="form-control amt-in" name="amt" type="number" step="0.01" min="0.01" inputmode="decimal" placeholder="0.00" required value="${x.amt}" aria-label="${t('amount')}"><select class="form-select form-select-sm d-inline-block w-auto" name="cur" aria-label="${t('currency')}">${curOpts(x.cur)}</select><div class="small text-secondary mt-1" id="cvHint">&nbsp;</div></div>
    <label class="form-label">${t('category')}</label><div class="cgrid mb-3" id="cg">${grid(x.type, x.cat)}</div>
    <div class="row g-2 align-items-end mb-3"><div class="col-6"><label class="form-label">${t('date')}</label><input class="form-control" name="date" type="date" required value="${x.date}"></div><div class="col-6 d-flex gap-1 flex-wrap"><button type="button" class="chip" data-d="0">${t('today')}</button><button type="button" class="chip" data-d="-1">${t('yesterday')}</button></div></div>
    <label class="form-label">${t('note')}</label><input class="form-control" name="note" maxlength="80" value="${esc(x.note)}">`, d => {
    const amt = parseFloat(d.amt); if (!(amt > 0)) { toast('warning', t('amtReq')); return false; } if (!d.date) { toast('warning', t('dateReq')); return false; }
    const cid = d.cat || (d.type === 'i' ? 'ioth' : 'oth');
    if (id) { Object.assign(x, { type: d.type, amt, cur: d.cur, cat: cid, date: d.date, note: d.note.trim() }); x.bc = S.pref.cur; x.bv = conv(amt, d.cur, S.pref.cur); } else addTx({ type: d.type, amt, cur: d.cur, cat: cid, date: d.date, note: d.note.trim() });
    save(); toast('success', t('saved')); refresh();
  }, null, 'fa-receipt');
  const f = $('#mf'), hint = () => { const a = parseFloat(f.amt.value), c = f.cur.value; $('#cvHint').textContent = a > 0 && c !== S.pref.cur ? `≈ ${money(conv(a, c, S.pref.cur))}` : '\u00a0'; };
  $$('[name=type]', f).forEach(r => r.onchange = () => { $('#cg').innerHTML = grid(f.type.value, ''); }); $$('[data-d]', f).forEach(b => b.onclick = () => { f.date.value = addDays(today(), +b.dataset.d); }); f.amt.oninput = hint; f.cur.onchange = hint; hint();
}

/* ===== budgets ===== */
PAGES.budgets = {
  r() {
    const m = monthOf(today()), ids = Object.keys(S.budgets), tl = sum(ids, i => S.budgets[i]), ts = sum(ids, i => spentCat(m, i));
    return ph('nav_budgets', mname(m), addBtn('budNew', 'addBud') + `<button class="btn btn-outline-secondary" data-act="budSuggest"><i class="fa-solid fa-wand-magic-sparkles"></i> ${t('suggest')}</button>`) +
      (ids.length ? `<div class="glass card-g mb-3"><div class="dotted"><span>${t('totalBud')}</span><b class="num">${money(ts)} / ${money(tl)}</b></div><div class="prog ${ts > tl ? 'b' : ts / tl >= .8 ? 'w' : ''}"><i style="width:${Math.min(100, ts / tl * 100)}%"></i></div></div><div class="row g-3">${ids.map(id => { const c = cat(id), lim = S.budgets[id], sp = spentCat(m, id), p = sp / lim; return `<div class="col-md-6 col-xl-4"><div class="glass card-g"><div class="d-flex align-items-center gap-2 mb-2"><div class="ring" style="--v:${Math.min(100, p * 100)};--c:${p >= 1 ? 'var(--bad)' : p >= .8 ? 'var(--warn)' : 'var(--p)'}"><b>${Math.round(p * 100)}%</b></div><div class="flex-grow-1">${catChip(c)}</div><button class="btn-i" style="width:34px;height:34px" data-act="budEdit" data-id="${id}" aria-label="${t('edit')}"><i class="fa-solid fa-pencil"></i></button></div><div class="dotted"><span class="num">${money(sp)}</span><span class="num small">${money(lim)}</span></div><div class="prog ${p >= 1 ? 'b' : p >= .8 ? 'w' : ''} my-2"><i style="width:${Math.min(100, p * 100)}%"></i></div><small class="${p >= 1 ? 'out' : 'text-secondary'}">${p >= 1 ? t('over') + ' ' + money(sp - lim) : t('left') + ' ' + money(lim - sp)} · ${Math.round(p * 100)}%</small></div></div>`; }).join('')}</div>` : `<div class="glass card-g empty"><i class="fa-solid fa-chart-pie"></i>${t('noBud')}</div>`);
  }
};
function budForm(id) {
  modal(id ? t('editBud') : t('addBud'), `<div class="mb-3"><label class="form-label">${t('category')}</label><select class="form-select" name="cat" ${id ? 'disabled' : ''}>${catsOf('e').map(c => `<option value="${c.id}" ${c.id === id ? 'selected' : ''}>${esc(cname(c))}</option>`).join('')}</select></div><div><label class="form-label">${t('monthLimit')} (${S.pref.cur})</label><input class="form-control" name="lim" type="number" min="1" step="1" required value="${id ? Math.round(S.budgets[id]) : ''}"></div>${id ? `<button type="button" class="btn btn-outline-danger mt-3" id="bdel">${t('del')}</button>` : ''}`, d => { const l = parseFloat(d.lim); if (!(l > 0)) { toast('warning', t('amtReq')); return false; } S.budgets[id || d.cat] = l; save(); refresh(); });
  const b = $('#bdel'); if (b) b.onclick = () => { delete S.budgets[id]; save(); mdl().hide(); refresh(); };
}
Object.assign(ACT, {
  budNew: () => budForm(), budEdit: a => budForm(a.dataset.id),
  budSuggest: async () => { const ms = [1, 2, 3].map(i => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); return iso(d).slice(0, 7); }), nb = {}; catsOf('e').forEach(c => { const v = ms.map(m => spentCat(m, c.id)).filter(v => v > 0); if (v.length) nb[c.id] = Math.ceil(sum(v, x => x) / v.length * 1.1 / 10) * 10; }); if (!Object.keys(nb).length) return toast('info', t('noHist')); if (await ask(t('suggest'), t('suggestAsk'))) { Object.assign(S.budgets, nb); save(); refresh(); } }
});

/* ===== goals ===== */
function goalEta(g) {
  if (g.saved >= g.target) return { k: 'done' };
  const since = Math.max(30, diffDays(today(), g.created || addDays(today(), -90))), pace = g.saved / since; if (pace <= 0) return { k: 'none' };
  const eta = addDays(today(), Math.ceil((g.target - g.saved) / pace)); return { k: g.deadline && eta > g.deadline ? 'late' : 'ok', eta };
}
PAGES.goals = {
  r() {
    return ph('nav_goals', t('goalsSub'), addBtn('goalNew', 'addGoal')) + (S.goals.length ? `<div class="row g-3">${S.goals.map(g => { const p = Math.min(100, g.saved / g.target * 100), e = goalEta(g); return `<div class="col-md-6 col-xl-4"><div class="glass card-g"><div class="d-flex align-items-center gap-2 mb-2"><div class="ring" style="--v:${p};--c:var(--ok)"><b>${Math.round(p)}%</b></div><div class="flex-grow-1"><b><i class="fa-solid ${g.icon || 'fa-bullseye'} text-primary"></i> ${esc(g.name)}</b></div><button class="btn-i" style="width:34px;height:34px" data-act="goalEdit" data-id="${g.id}" aria-label="${t('edit')}"><i class="fa-solid fa-pencil"></i></button></div><div class="dotted"><b class="num">${money(g.saved)}</b><span class="num small">${money(g.target)}</span></div><div class="prog ok my-2"><i style="width:${p}%"></i></div>
    <div class="d-flex flex-wrap gap-2 align-items-center"><span class="pill ${e.k === 'late' ? 'hi' : 'ok'}">${e.k === 'done' ? t('reached') : e.k === 'none' ? t('noPace') : (e.k === 'late' ? t('behind') : t('onTrack')) + ' · ' + dfmt(e.eta, { month: 'short', year: 'numeric' })}</span>${g.deadline ? `<small class="text-secondary">${t('deadline')}: ${dfmt(g.deadline)}</small>` : ''}</div><button class="btn btn-outline-secondary w-100 mt-3" data-act="goalAdd" data-id="${g.id}"><i class="fa-solid fa-circle-plus"></i> ${t('addFunds')}</button></div></div>`; }).join('')}</div>` : `<div class="glass card-g empty"><i class="fa-solid fa-bullseye"></i>${t('noGoals')}</div>`);
  }
};
const GICONS = ['fa-shield-halved', 'fa-house', 'fa-car', 'fa-plane', 'fa-laptop', 'fa-graduation-cap', 'fa-heart', 'fa-gift'];
function goalForm(id) {
  const g = S.goals.find(x => x.id === id) || { name: '', target: '', saved: 0, deadline: '', icon: GICONS[0] };
  modal(id ? t('editGoal') : t('addGoal'), `<div class="mb-3"><label class="form-label">${t('name')}</label><input class="form-control" name="name" required maxlength="40" value="${esc(g.name)}"></div><div class="row g-2 mb-3"><div class="col-6"><label class="form-label">${t('target')}</label><input class="form-control" type="number" min="1" name="target" required value="${g.target ? Math.round(g.target) : ''}"></div><div class="col-6"><label class="form-label">${t('saved')}</label><input class="form-control" type="number" min="0" name="saved" value="${Math.round(g.saved)}"></div></div><div class="mb-3"><label class="form-label">${t('deadline')}</label><input class="form-control" type="date" name="deadline" value="${g.deadline || ''}"></div><div class="sw pick">${GICONS.map(i => `<label><input type="radio" name="icon" value="${i}" hidden ${g.icon === i ? 'checked' : ''}><span class="btn-i"><i class="fa-solid ${i}"></i></span></label>`).join('')}</div>${id ? `<button type="button" class="btn btn-outline-danger mt-3" id="gdel">${t('del')}</button>` : ''}`, d => {
    const tg = parseFloat(d.target); if (!d.name.trim() || !(tg > 0)) { toast('warning', t('fillReq')); return false; }
    const o = { name: d.name.trim(), target: tg, saved: Math.max(0, parseFloat(d.saved) || 0), deadline: d.deadline, icon: d.icon || GICONS[0] }; if (id) Object.assign(g, o); else S.goals.push(Object.assign({ id: uid(), created: today() }, o)); save(); refresh();
  });
  const b = $('#gdel'); if (b) b.onclick = async () => { if (await ask(t('delAsk'), '', true)) { S.goals = S.goals.filter(x => x.id !== id); save(); mdl().hide(); refresh(); } };
}
Object.assign(ACT, {
  goalNew: () => goalForm(), goalEdit: a => goalForm(a.dataset.id),
  goalAdd: a => { const g = S.goals.find(x => x.id === a.dataset.id); modal(t('addFunds') + ' · ' + esc(g.name), `<label class="form-label">${t('amount')} (${S.pref.cur})</label><input class="form-control" name="amt" type="number" min="1" required>`, d => { const v = parseFloat(d.amt); if (!(v > 0)) { toast('warning', t('amtReq')); return false; } g.saved += v; save(); toast('success', g.saved >= g.target ? t('reached') + ' 🎉' : t('saved')); refresh(); }); }
});
