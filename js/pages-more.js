/* ---------- pages: recurring · reports · currency · map · settings ---------- */
const FREQ = { w: 'fW', m: 'fM', y: 'fY' };
const duePill = d => `<span class="pill ${d < 0 ? 'hi' : d <= 3 ? 'md' : 'lo'}">${d < 0 ? t('overdueBy').replace('{n}', -d) : d === 0 ? t('dueToday') : t('inDays').replace('{n}', d)}</span>`;
let RT = 'bills';
PAGES.recurring = {
  r() {
    const td = today(), bills = S.bills.slice().sort((a, b) => a.next.localeCompare(b.next)), inc = S.inc.slice().sort((a, b) => a.next.localeCompare(b.next));
    const row = (x, isB) => { const d = diffDays(x.next, td), c = cat(x.cat); return `<div class="d-flex align-items-center gap-3 py-3 border-bottom flex-wrap">${catIc(c)}<div class="flex-grow-1"><b>${esc(x.name)}</b><div class="small text-secondary">${t(FREQ[x.freq])} · ${dfmt(x.next)}</div></div>${isB ? duePill(d) : `<span class="pill lo">${t('autoRec')}</span>`}<b class="num ${isB ? 'out' : 'in'}">${money(x.amt, x.cur)}</b><div class="d-flex gap-1"><button class="btn btn-outline-secondary btn-sm" data-act="${isB ? 'payBill' : 'incNow'}" data-id="${x.id}">${isB ? t('markPaid') : t('recNow')}</button><button class="btn-i" style="width:34px;height:34px" data-act="${isB ? 'billEdit' : 'incEdit'}" data-id="${x.id}" aria-label="${t('edit')}"><i class="fa-solid fa-pencil"></i></button></div></div>`; };
    return ph('nav_recurring', t('recSub'), addBtn(RT === 'bills' ? 'billNew' : 'incNew', RT === 'bills' ? 'addBill' : 'addInc')) +
      `<ul class="nav nav-pills mb-3 gap-2"><li><button class="btn ${RT === 'bills' ? 'btn-p' : 'btn-outline-secondary'}" data-act="rtab" data-v="bills">${t('bills')} (${bills.length})</button></li><li><button class="btn ${RT === 'inc' ? 'btn-p' : 'btn-outline-secondary'}" data-act="rtab" data-v="inc">${t('recInc')} (${inc.length})</button></li></ul>
      <div class="glass card-g">${RT === 'bills' ? (bills.length ? bills.map(b => row(b, 1)).join('') : `<div class="empty"><i class="fa-solid fa-receipt"></i>${t('noBills')}</div>`) : `<p class="small text-secondary">${t('incNote')}</p>` + (inc.length ? inc.map(i => row(i, 0)).join('') : `<div class="empty"><i class="fa-solid fa-coins"></i>${t('noInc')}</div>`)}</div>`;
  }
};
function recForm(kind, id) {
  const list = kind === 'b' ? S.bills : S.inc, x = list.find(k => k.id === id) || { name: '', amt: '', cur: S.pref.cur, cat: kind === 'b' ? 'util' : 'sal', freq: 'm', next: today() };
  modal(t(kind === 'b' ? (id ? 'editBill' : 'addBill') : (id ? 'editInc' : 'addInc')), `<div class="mb-3"><label class="form-label">${t('name')}</label><input class="form-control" name="name" required maxlength="40" value="${esc(x.name)}"></div><div class="row g-2 mb-3"><div class="col-7"><label class="form-label">${t('amount')}</label><input class="form-control" name="amt" type="number" min="0.01" step="0.01" required value="${x.amt}"></div><div class="col-5"><label class="form-label">${t('currency')}</label><select class="form-select" name="cur">${curOpts(x.cur)}</select></div></div>
  <div class="row g-2"><div class="col-6"><label class="form-label">${t('category')}</label><select class="form-select" name="cat">${catOpts(kind === 'b' ? 'e' : 'i', x.cat)}</select></div><div class="col-3"><label class="form-label">${t('freq')}</label><select class="form-select" name="freq">${Object.keys(FREQ).map(f => `<option value="${f}" ${x.freq === f ? 'selected' : ''}>${t(FREQ[f])}</option>`).join('')}</select></div><div class="col-3"><label class="form-label">${t('next')}</label><input class="form-control" type="date" name="next" required value="${x.next}"></div></div>${id ? `<button type="button" class="btn btn-outline-danger mt-3" id="rdel">${t('del')}</button>` : ''}`, d => {
    const a = parseFloat(d.amt); if (!d.name.trim() || !(a > 0) || !d.next) { toast('warning', t('fillReq')); return false; }
    const o = { name: d.name.trim(), amt: a, cur: d.cur, cat: d.cat, freq: d.freq, next: d.next }; if (id) Object.assign(x, o); else list.push(Object.assign({ id: uid() }, o)); save(); refresh();
  });
  const b = $('#rdel'); if (b) b.onclick = async () => { if (await ask(t('delAsk'), '', true)) { if (kind === 'b') S.bills = S.bills.filter(k => k.id !== id); else S.inc = S.inc.filter(k => k.id !== id); save(); mdl().hide(); refresh(); } };
}
Object.assign(ACT, {
  rtab: a => { RT = a.dataset.v; refresh(); }, billNew: () => recForm('b'), billEdit: a => recForm('b', a.dataset.id), incNew: () => recForm('i'), incEdit: a => recForm('i', a.dataset.id),
  incNow: a => { const i = S.inc.find(x => x.id === a.dataset.id); addTx({ type: 'i', amt: i.amt, cur: i.cur, cat: i.cat, date: today(), note: i.name, src: 'inc' }); i.next = addFreq(i.next, i.freq); save(); toast('success', t('saved')); refresh(); }
});

/* ===== reports (print / PDF via browser) ===== */
let RM = null;
PAGES.reports = {
  r() {
    const months = [...new Set(S.tx.map(x => monthOf(x.date)).concat(monthOf(today())))].sort().reverse(), m = RM && months.includes(RM) ? RM : months[0]; RM = m;
    const pd = new Date(m + '-01T00:00:00'); pd.setMonth(pd.getMonth() - 1); const pm = iso(pd).slice(0, 7);
    const i = monthTot(m, 'i'), e = monthTot(m, 'e'), pi = monthTot(pm, 'i'), pe = monthTot(pm, 'e'), ch = (a, b) => b ? Math.round((a - b) / b * 100) : null;
    const cats = catsOf('e').map(c => ({ c, v: spentCat(m, c.id) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v), top = inM(m, 'e').sort((a, b) => txBase(b) - txBase(a)).slice(0, 5);
    const dl = (v, inv) => v === null ? '' : `<span class="pill ${(v > 0) !== !!inv ? 'hi' : 'ok'}">${v > 0 ? '▲' : '▼'} ${Math.abs(v)}% ${t('vsPrev')}</span>`;
    return ph('nav_reports', mname(m), `<select class="form-select" data-act="rmon" style="width:auto">${months.map(x => `<option value="${x}" ${x === m ? 'selected' : ''}>${mname(x)}</option>`).join('')}</select><button class="btn btn-primary" data-act="print"><i class="fa-solid fa-print"></i> ${t('print')}</button><button class="btn btn-outline-secondary" data-act="repCsv"><i class="fa-solid fa-download"></i> CSV</button>`) +
      `<div class="row g-3 mb-3 rp1"><div class="col-md-4"><div class="kpi k2"><small>${t('income')}</small><b class="in">${nf(i)} <em>${S.pref.cur}</em></b>${dl(ch(i, pi), 0)}</div></div><div class="col-md-4"><div class="kpi k3"><small>${t('expense')}</small><b class="out">${nf(e)} <em>${S.pref.cur}</em></b>${dl(ch(e, pe), 1)}</div></div><div class="col-md-4"><div class="kpi k1"><small>${t('net')}</small><b>${nf(i - e)} <em>${S.pref.cur}</em></b></div></div></div>
      <div class="row g-3 rp2"><div class="col-lg-6"><div class="glass card-g"><h2>${t('byCat')}</h2>${cats.length ? `<div style="height:240px"><canvas id="cRep" role="img" aria-label="${t('byCat')}"></canvas></div>` : `<div class="empty">${t('noTx')}</div>`}</div></div>
      <div class="col-lg-6"><div class="glass card-g"><h2>${t('catTable')}</h2>${cats.map(x => { const lim = S.budgets[x.c.id]; return `<div class="dotted mb-2"><span>${catChip(x.c)}</span><span class="num">${money(x.v)}${lim ? ` <small class="text-secondary">/ ${money(lim)}</small>` : ''}</span></div>`; }).join('')}</div></div>
      <div class="col-lg-6"><div class="glass card-g"><h2>${t('topExp')}</h2>${top.map(x => `<div class="dotted mb-2"><span>${esc(x.note || cname(cat(x.cat)))} <small class="text-secondary">${dfmt(x.date)}</small></span><b class="num out">${money(txBase(x))}</b></div>`).join('') || `<div class="empty">${t('noTx')}</div>`}</div></div>
      <div class="col-lg-6"><div class="glass card-g"><h2>${t('nav_goals')}</h2>${S.goals.map(g => `<div class="mb-2"><div class="dotted"><span>${esc(g.name)}</span><b class="num">${Math.round(g.saved / g.target * 100)}%</b></div><div class="prog ok"><i style="width:${Math.min(100, g.saved / g.target * 100)}%"></i></div></div>`).join('') || `<div class="empty">${t('noGoals')}</div>`}</div></div></div>`;
  },
  a() { const m = RM, cs = catsOf('e').map(c => ({ c, v: spentCat(m, c.id) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v); if (cs.length) chart('cRep', { type: 'doughnut', data: { labels: cs.map(x => cname(x.c)), datasets: [{ data: cs.map(x => Math.round(x.v)), backgroundColor: cs.map(x => x.c.color), borderWidth: 0 }] }, options: { maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'right', labels: { boxWidth: 10 } } } } }); }
};
Object.assign(ACT, {
  rmon: a => { RM = a.value; refresh(); }, print: () => window.print(),
  repCsv: () => exportCSV('masrofi-' + RM + '.csv', [[t('category'), t('amount') + ' ' + S.pref.cur], ...catsOf('e').map(c => [cname(c), Math.round(spentCat(RM, c.id) * 100) / 100]).filter(r => r[1] > 0)])
});

/* ===== currency ===== */
let CP = { from: 'USD', to: 'EGP', amt: 100 };
PAGES.currency = {
  r() {
    return ph('nav_currency', t('curSub'), `<button class="btn btn-primary" data-act="rateRefresh"><i class="fa-solid fa-rotate-right"></i> ${t('refresh')}</button>`) +
      `<div class="row g-3 fit fx"><div class="col-lg-5"><div class="glass card-g"><h2>${t('converter')}</h2><div class="row g-2 align-items-end"><div class="col-12"><label class="form-label">${t('amount')}</label><input class="form-control form-control-lg" id="cvA" type="number" min="0" step="any" value="${CP.amt}"></div><div class="col-5"><select class="form-select" id="cvF">${curOpts(CP.from)}</select></div><div class="col-2 text-center"><button class="btn-i" data-act="swap" aria-label="swap"><i class="fa-solid fa-right-left"></i></button></div><div class="col-5"><select class="form-select" id="cvT">${curOpts(CP.to)}</select></div></div><div class="mt-3 p-3 rounded-4" style="background:var(--pl)"><div class="h2 fw-bold mb-0 num" id="cvR">—</div><small class="text-secondary" id="cvU"></small></div>
      <div class="small text-secondary mt-3" id="rStat">${rateAge()}</div><div class="small text-secondary">${S.rates ? t('src') + ': ' + esc(S.rates.src) : ''}</div><div class="alert alert-info small mt-3 mb-0" style="border-radius:14px">${t('rWhy')}</div></div></div>
      <div class="col-lg-7 fx-r"><div class="glass card-g fx-c"><h2>${t('trend')} <span id="trL" class="small text-secondary"></span></h2><div class="fx-ch"><canvas id="cTr" role="img" aria-label="${t('trend')}"></canvas></div><div class="small text-secondary mt-2" id="trN"></div></div>
      <div class="glass card-g"><h2>${t('table')} (1 ${S.pref.cur})</h2><div class="row g-2">${CURRENCIES.filter(c => c !== S.pref.cur).map(c => `<div class="col-6 col-md-3"><div class="pl-it"><b>${c}</b><span class="ms-auto num">${nf(conv(1, S.pref.cur, c), conv(1, S.pref.cur, c) < 1 ? 4 : 2)}</span></div></div>`).join('')}</div></div></div></div>`;
  },
  a() {
    const upd = () => { CP.amt = parseFloat($('#cvA').value) || 0; CP.from = $('#cvF').value; CP.to = $('#cvT').value; $('#cvR').textContent = nf(conv(CP.amt, CP.from, CP.to), 2) + ' ' + CP.to; $('#cvU').textContent = `1 ${CP.from} = ${nf(conv(1, CP.from, CP.to), 4)} ${CP.to}`; }; ['cvA', 'cvF', 'cvT'].forEach(i => $('#' + i).addEventListener('input', upd)); $('#cvF').onchange = $('#cvT').onchange = () => { upd(); trend(); }; upd(); trend();
    getRates().then(() => { if (curPage() === 'currency') { upd(); $('#rStat').textContent = rateAge(); } }).catch(() => toast('warning', t('rFail')));
  }
};
async function trend() {
  const el = $('#trN'); if (!el) return; if (CP.from === CP.to) { el.textContent = t('samePair'); return; } el.textContent = t('loading');
  try { const p = await getTrend(CP.from, CP.to); if (curPage() !== 'currency') return; el.textContent = ''; $('#trL').textContent = `${CP.from}→${CP.to}`; chart('cTr', { type: 'line', data: { labels: p.map(x => dfmt(x.d, { month: 'short', day: 'numeric' })), datasets: [{ data: p.map(x => +x.v.toFixed(4)), borderColor: cssv('--p'), backgroundColor: cssv('--p') + '22', fill: true, tension: .35, pointRadius: 3 }] }, options: { maintainAspectRatio: false, plugins: { legend: { display: false } } } }); }
  catch (e) { el.textContent = t('trFail'); }
}
Object.assign(ACT, { swap: () => { [CP.from, CP.to] = [CP.to, CP.from]; refresh(); }, rateRefresh: async () => { try { await getRates(true); toast('success', t('rOk')); refresh(); } catch (e) { toast('error', t('rFail')); } } });

/* ===== map: nearby ATMs, banks, exchange + my saved places ===== */
const MK = { atm: ['#4B8DF8', 'fa-credit-card'], bank: ['#6A74F5', 'fa-building-columns'], exchange: ['#E9B949', 'fa-money-bill-transfer'] };
const ALEX = [['بنك – سموحة', 'Bank – Smouha', 31.2156, 29.9427, 'bank'], ['ATM – ستانلي', 'ATM – Stanley', 31.2336, 29.9484, 'atm'], ['صرافة – محطة الرمل', 'Exchange – Raml Station', 31.2013, 29.9040, 'exchange'], ['بنك – سيدي جابر', 'Bank – Sidi Gaber', 31.2205, 29.9420, 'bank'], ['ATM – جليم', 'ATM – Glim', 31.2317, 29.9597, 'atm'], ['ATM – سان ستيفانو', 'ATM – San Stefano', 31.2461, 29.9645, 'atm'], ['صرافة – المنشية', 'Exchange – Mansheya', 31.1990, 29.8960, 'exchange'], ['بنك – ميامي', 'Bank – Miami', 31.2680, 29.9990, 'bank'], ['ATM – سموحة', 'ATM – Smouha', 31.2130, 29.9390, 'atm'], ['بنك – لوران', 'Bank – Louran', 31.2400, 29.9770, 'bank'], ['ATM – العجمي', 'ATM – Agami', 31.1000, 29.7600, 'atm'], ['صرافة – كليوباترا', 'Exchange – Cleopatra', 31.2400, 29.9560, 'exchange']];
let MY = null, KINDS = ['atm', 'bank', 'exchange'], FOUND = [], LAYER = null;
const pn = p => p.ar ? (AR() ? p.ar : p.en) : p.name, dirUrl = (la, ln) => `https://www.google.com/maps/dir/?api=1&destination=${la},${ln}`;
const hav = (a, b, c, d) => { const r = x => x * Math.PI / 180, k = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(k)); };
const pinIc = (k, c) => L.divIcon({ className: '', html: `<div style="width:32px;height:32px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${c};display:grid;place-items:center;box-shadow:0 3px 8px rgba(0,0,0,.3);border:2px solid #fff"><i class="fa-solid ${k}" style="transform:rotate(45deg);color:#fff;font-size:.8rem"></i></div>`, iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -30] });
PAGES.map = {
  r() {
    return ph('nav_map', t('mapSub')) + `
    <div class="row g-3 fit mp"><div class="col-lg-8"><div class="glass card-g"><form class="d-flex gap-2 mb-3" id="mq"><input class="form-control" id="mqv" placeholder="${t('mapSearch')}" aria-label="${t('mapSearch')}" style="min-width:0"><button class="btn btn-outline-secondary" type="submit" aria-label="${t('search')}"><i class="fa-solid fa-magnifying-glass"></i></button><button class="btn btn-outline-secondary text-nowrap" type="button" data-act="locate"><i class="fa-solid fa-crosshairs"></i> <span class="d-none d-sm-inline">${t('myLoc')}</span></button></form>
    <div class="d-flex gap-2 flex-wrap mb-3 align-items-center">${Object.keys(MK).map(k => `<label class="pill" style="cursor:pointer"><input type="checkbox" class="form-check-input m-0" data-kind="${k}" ${KINDS.includes(k) ? 'checked' : ''}> <i class="fa-solid ${MK[k][1]}" style="color:${MK[k][0]}"></i> ${t('k_' + k)}</label>`).join('')}<button class="btn btn-primary btn-sm ms-auto" data-act="mapScan"><i class="fa-solid fa-magnifying-glass"></i> ${t('scan')}</button></div><div id="map" role="application" aria-label="${t('nav_map')}"></div><small class="text-secondary d-block mt-2" id="mapSt">${t('mapHint')}</small></div></div>
    <div class="col-lg-4"><div class="glass card-g mb-3"><h2><i class="fa-solid fa-list"></i> ${t('nearest')}</h2><div id="plist" style="max-height:300px;overflow:auto"></div></div><div class="glass card-g"><h2><i class="fa-solid fa-bookmark"></i> ${t('myPlaces')}</h2><small class="text-secondary d-block mb-2">${t('sampleNote')}</small><div id="mine" style="max-height:260px;overflow:auto"></div></div></div></div>`;
  },
  a() {
    if (!S.placesSeeded) { S.places = ALEX.map(a => ({ id: uid(), ar: a[0], en: a[1], lat: a[2], lng: a[3], k: a[4], sample: 1 })).concat(S.places); S.placesSeeded = 1; save(); }
    const ctr = S.pref.mapC || [31.2001, 29.9187], m = MAP.m = L.map('map').setView(ctr, S.pref.mapZ || 13), dk = S.pref.mode === 'dark';
    L.tileLayer(location.protocol === 'file:' ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}' : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: location.protocol === 'file:' ? 'Tiles © Esri' : '© OpenStreetMap contributors', maxZoom: 19 }).addTo(m); LAYER = L.layerGroup().addTo(m); paintMine(); paintMarks();
    m.on('moveend', () => { S.pref.mapC = [m.getCenter().lat, m.getCenter().lng]; S.pref.mapZ = m.getZoom(); save(); });
    $('#mq').onsubmit = async e => { e.preventDefault(); const q = $('#mqv').value.trim(); if (!q) return; try { const r = await geocode(q); if (!r) return toast('info', t('noResults')); m.setView([r.lat, r.lng], 15, { animate: false }); mapScan(); } catch (er) { toast('error', t('netFail')); } };
    $$('[data-kind]').forEach(c => c.onchange = () => { KINDS = $$('[data-kind]').filter(x => x.checked).map(x => x.dataset.kind); paintMarks(); });
  }
};
function paintMarks() {
  if (!LAYER) return; LAYER.clearLayers();
  FOUND.filter(f => KINDS.includes(f.k)).forEach(f => L.marker([f.lat, f.lng], { icon: pinIc(MK[f.k][1], MK[f.k][0]) }).addTo(LAYER).bindPopup(`<b>${esc(f.name || t('k_' + f.k))}</b><br>${t('k_' + f.k)}<br><a target="_blank" rel="noopener" href="${dirUrl(f.lat, f.lng)}">${t('directions')}</a> · <a href="#" onclick="savePlace(${f.lat},${f.lng},'${f.k}',this.dataset.n);return false" data-n="${esc(f.name || t('k_' + f.k))}">${t('savePlace')}</a>`));
  S.places.filter(p => KINDS.includes(p.k)).forEach(p => L.marker([p.lat, p.lng], { icon: pinIc('fa-bookmark', '#E9B949') }).addTo(LAYER).bindPopup(`<b>${esc(pn(p))}</b><br>${p.sample ? t('sample') + ' · ' : ''}${t('k_' + p.k)}<br><a target="_blank" rel="noopener" href="${dirUrl(p.lat, p.lng)}">${t('directions')}</a>`));
  if (MY) L.circleMarker([MY.lat, MY.lng], { radius: 8, color: '#fff', weight: 3, fillColor: cssv('--p'), fillOpacity: 1 }).addTo(LAYER).bindPopup(t('youHere'));
  paintList();
}
function paintList() {
  const el = $('#plist'); if (!el) return; const c = MY || (MAP.m && MAP.m.getCenter()) || { lat: 0, lng: 0 };
  const lst = FOUND.filter(f => KINDS.includes(f.k)).concat(S.places.filter(p => KINDS.includes(p.k)).map(p => ({ k: p.k, lat: p.lat, lng: p.lng, name: pn(p), saved: 1 }))).map(f => Object.assign({ d: hav(c.lat, c.lng, f.lat, f.lng) }, f)).sort((a, b) => a.d - b.d).slice(0, 12);
  el.innerHTML = lst.length ? lst.map(f => `<div class="pl-it"><i class="fa-solid ${MK[f.k][1]}" style="color:${MK[f.k][0]};font-size:1.2rem;width:24px;text-align:center"></i><div class="flex-grow-1"><b class="small">${esc(f.name || t('k_' + f.k))}</b><div class="small text-secondary">${f.d.toFixed(1)} km · ${t('k_' + f.k)}${f.saved ? ' · ★' : ''}</div></div><a class="btn-i" style="width:34px;height:34px" target="_blank" rel="noopener" href="${dirUrl(f.lat, f.lng)}" aria-label="${t('directions')}"><i class="fa-solid fa-route"></i></a></div>`).join('') : `<div class="empty small">${t('scanFirst')}</div>`;
}
function paintMine() {
  const el = $('#mine'); if (!el) return; el.innerHTML = S.places.length ? S.places.map(p => `<div class="pl-it"><i class="fa-solid fa-bookmark" style="color:var(--g)"></i><div class="flex-grow-1"><b class="small">${esc(pn(p))}</b>${p.sample ? ` <span class="pill">${t('sample')}</span>` : ''}</div><button class="btn-i" style="width:34px;height:34px" data-act="placeGo" data-id="${p.id}" aria-label="go"><i class="fa-solid fa-location-dot"></i></button><button class="btn-i" style="width:34px;height:34px" data-act="placeDel" data-id="${p.id}" aria-label="${t('del')}"><i class="fa-solid fa-trash"></i></button></div>`).join('') : `<div class="empty small">${t('noPlaces')}</div>`;
}
window.savePlace = (lat, lng, k, name) => { S.places.push({ id: uid(), lat, lng, k, name: name || t('k_' + k) }); save(); paintMine(); paintMarks(); toast('success', t('saved')); };
async function mapScan() {
  const m = MAP.m, st = $('#mapSt'); if (!m) return; if (m.getZoom() < 13) { st.textContent = t('zoomIn'); return toast('info', t('zoomIn')); }
  const c = m.getCenter(), r = Math.max(800, Math.min(4000, Math.round(c.distanceTo(m.getBounds().getNorthEast())))); st.textContent = t('loading');
  try { FOUND = await placesAround(c.lat, c.lng, r, KINDS); st.textContent = `${FOUND.length} ${t('found')}`; paintMarks(); }
  catch (e) { st.innerHTML = `${t('ovFail')} · <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/atm+bank/@${c.lat},${c.lng},15z">Google Maps</a>`; }
}
async function ipLocate() { // fallback when the browser cannot give a GPS position: city-level, free, no key
  try { const j = await jget('https://ipwho.is/', 8000); if (j.success === false) throw 0; MY = { lat: j.latitude, lng: j.longitude }; MAP.m.setView([MY.lat, MY.lng], 13, { animate: false }); toast('info', t('ipLoc')); paintMarks(); mapScan(); }
  catch (e) { toast('error', t('geoFail')); }
}
Object.assign(ACT, {
  mapScan, locate: () => {
    if (!navigator.geolocation) return ipLocate();
    navigator.geolocation.getCurrentPosition(p => { MY = { lat: p.coords.latitude, lng: p.coords.longitude }; MAP.m.setView([MY.lat, MY.lng], 15, { animate: false }); paintMarks(); mapScan(); }, er => {
      const msg = er.code === 1 ? t('geoDenied') : er.code === 2 ? t('geoUnavail') : t('geoTimeout');
      sw({ icon: 'warning', title: msg, text: t('geoHelp') + (window.isSecureContext ? '' : ' ⚠ http') }); ipLocate();
    }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 });
  },
  placeGo: a => { const p = S.places.find(x => x.id === a.dataset.id); if (p) MAP.m.setView([p.lat, p.lng], 16, { animate: false }); }, placeDel: a => { S.places = S.places.filter(x => x.id !== a.dataset.id); save(); paintMine(); paintMarks(); }
});

/* ===== settings ===== */
let DEFERRED = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); DEFERRED = e; });
PAGES.settings = {
  r() {
    const p = S.pref, cc = ty => catsOf(ty).map(c => `<button class="pill" data-act="catEdit" data-id="${c.id}" style="cursor:pointer"><i class="fa-solid ${c.icon}" style="color:${c.color}"></i> ${esc(cname(c))}</button>`).join(' ');
    return ph('nav_settings', '') + `<div class="row g-3 st1"><div class="col-lg-6"><div class="glass card-g mb-3"><h2><i class="fa-solid fa-palette"></i> ${t('appearance')}</h2><div class="mb-3"><label class="form-label">${t('lang')}</label><div>${langSeg()}</div></div><div class="mb-3"><label class="form-label">${t('mode')}</label><div class="seg"><button data-act="mode" class="${p.mode === 'light' ? 'on' : ''}" type="button">${t('light')}</button><button data-act="mode" class="${p.mode === 'dark' ? 'on' : ''}" type="button">${t('dark')}</button></div></div>
      <label class="form-label">${t('palette')}</label><div class="row g-2 mb-3">${THEMES.map(x => `<div class="col-4"><button class="btn btn-outline-secondary w-100 ${p.theme === x[0] ? 'border-primary' : ''}" data-act="theme" data-v="${x[0]}" style="${p.theme === x[0] ? 'box-shadow:0 0 0 2px var(--p)' : ''}"><span class="d-inline-block rounded-circle align-middle me-1" style="width:16px;height:16px;background:${x[1]}"></span>${t('th_' + x[0])}</button></div>`).join('')}</div>
      <div class="form-check form-switch mb-2"><input class="form-check-input" type="checkbox" id="sg" ${p.glass ? 'checked' : ''}><label class="form-check-label" for="sg">${t('glass')}</label></div><div class="form-check form-switch mb-2"><input class="form-check-input" type="checkbox" id="st" ${p.timer ? 'checked' : ''}><label class="form-check-label" for="st">${t('showTimer')}</label></div><div class="form-check form-switch"><input class="form-check-input" type="checkbox" id="sd" ${p.dock ? 'checked' : ''}><label class="form-check-label" for="sd">${t('dock')}</label></div></div>
      <div class="glass card-g"><h2><i class="fa-solid fa-coins"></i> ${t('money')}</h2><label class="form-label">${t('baseCur')}</label><select class="form-select" id="bc">${curOpts(p.cur)}</select><small class="text-secondary">${t('baseNote')}</small></div></div>
      <div class="col-lg-6"><div class="glass card-g mb-3"><h2><i class="fa-solid fa-tags"></i> ${t('cats')}</h2><div class="small text-secondary mb-1">${t('expense')}</div><div class="d-flex flex-wrap gap-1 mb-2">${cc('e')}</div><div class="small text-secondary mb-1">${t('income')}</div><div class="d-flex flex-wrap gap-1 mb-3">${cc('i')}</div><button class="btn btn-outline-secondary" data-act="catNew"><i class="fa-solid fa-plus"></i> ${t('newCat')}</button></div>
      <div class="glass card-g mb-3"><h2><i class="fa-solid fa-user-shield"></i> ${t('security')}</h2><div class="d-flex gap-2 flex-wrap"><button class="btn btn-outline-secondary" data-act="pinSet">${S.profile.pin ? t('chPin') : t('setPin')}</button>${S.profile.pin ? `<button class="btn btn-outline-danger" data-act="pinOff">${t('rmPin')}</button>` : ''}</div><small class="text-secondary d-block mt-2">${t('pinNote')}</small></div>
      <div class="glass card-g mb-3"><h2><i class="fa-solid fa-hard-drive"></i> ${t('data')}</h2><div class="d-flex gap-2 flex-wrap"><button class="btn btn-outline-secondary" data-act="backup"><i class="fa-solid fa-download"></i> ${t('backup')}</button><label class="btn btn-outline-secondary m-0"><i class="fa-solid fa-upload"></i> ${t('restore')}<input type="file" id="rf" accept=".json,application/json" hidden></label><button class="btn btn-outline-secondary" data-act="demo">${t('loadDemo')}</button><button class="btn btn-outline-danger" data-act="wipe">${t('wipe')}</button></div></div>
      <div class="glass card-g"><h2><i class="fa-solid fa-mobile-screen"></i> ${t('appSec')}</h2><div class="d-flex gap-2 flex-wrap"><button class="btn btn-outline-secondary" data-act="install"><i class="fa-solid fa-download"></i> ${t('install')}</button><button class="btn btn-outline-secondary" data-act="notif"><i class="fa-solid fa-bell"></i> ${t('notif')}</button></div><small class="text-secondary d-block mt-2">${t('httpsNote')}</small><hr><small class="text-secondary d-block mb-2">${t('cacheNote')}</small><button class="btn btn-outline-secondary btn-sm" data-act="clearCache"><i class="fa-solid fa-rotate-right"></i> ${t('clearCache')}</button></div></div>
      <div class="col-12"><div class="glass card-g"><h2><i class="fa-solid fa-circle-info"></i> ${t('about')}</h2><p class="small mb-1">${t('apis')}: open.er-api.com · fawazahmed0/currency-api · Frankfurter · Overpass API · Photon (Komoot) · OpenStreetMap · CARTO</p><p class="small text-secondary mb-0">${t('libs')}: Bootstrap 5 · Bootstrap Icons · Leaflet · Chart.js · SweetAlert2 — ${t('allFree')}</p></div></div></div>`;
  },
  a() {
    $('#sg').onchange = e => { S.pref.glass = e.target.checked; save(); applyPref(); }; $('#st').onchange = e => { S.pref.timer = e.target.checked; save(); shell(); }; $('#sd').onchange = e => { S.pref.dock = e.target.checked; save(); };
    $('#bc').onchange = e => { S.pref.cur = e.target.value; save(); toast('success', t('saved')); refresh(); }; $('#rf').onchange = e => e.target.files[0] && restore(e.target.files[0]);
  }
};
function catForm(id) {
  const o = id ? cat(id) : { type: 'e', name: '', icon: CAT_ICONS[0], color: CAT_COLORS[0] }, isDef = DC.some(c => c.id === id), custom = id && !isDef;
  modal(id ? t('editCat') : t('newCat'), `${isDef ? '' : `<div class="mb-3"><label class="form-label">${t('name')}</label><input class="form-control" name="name" required maxlength="24" value="${esc(o.name || '')}"></div>${id ? '' : `<div class="mb-3"><select class="form-select" name="type"><option value="e">${t('expense')}</option><option value="i">${t('income')}</option></select></div>`}`}
  <label class="form-label">${t('icon')}</label><div class="sw pick mb-3">${CAT_ICONS.map(i => `<label><input type="radio" name="icon" value="${i}" hidden ${o.icon === i ? 'checked' : ''}><span class="btn-i"><i class="fa-solid ${i}"></i></span></label>`).join('')}</div><label class="form-label">${t('color')}</label><div class="sw pick">${CAT_COLORS.map(c => `<label><input type="radio" name="color" value="${c}" hidden ${o.color === c ? 'checked' : ''}><span class="btn-i" style="background:${c}"></span></label>`).join('')}</div>${custom ? `<button type="button" class="btn btn-outline-danger mt-3" id="cdel">${t('del')}</button>` : ''}`, d => {
    if (isDef) S.catOv[id] = { icon: d.icon || o.icon, color: d.color || o.color }; else if (id) Object.assign(S.cats.find(c => c.id === id), { name: d.name.trim() || o.name, icon: d.icon || o.icon, color: d.color || o.color }); else { if (!d.name.trim()) { toast('warning', t('nameReq')); return false; } S.cats.push({ id: 'c_' + uid(), type: d.type, name: d.name.trim(), icon: d.icon || CAT_ICONS[0], color: d.color || CAT_COLORS[0] }); } save(); refresh();
  });
  const b = $('#cdel'); if (b) b.onclick = async () => { if (await ask(t('delAsk'), t('delCat'), true)) { S.cats = S.cats.filter(c => c.id !== id); save(); mdl().hide(); refresh(); } };
}
const pinChange = () => { pinMode = 'set'; pinBuf = ''; pinFirst = ''; newDraft = null; $('#login').hidden = false; $('#app').hidden = true; pinScreen(); };
Object.assign(ACT, {
  catNew: () => catForm(), catEdit: a => catForm(a.dataset.id), backup, pinSet: pinChange,
  pinOff: async () => { if (await ask(t('rmPin'), '', true)) { S.profile.pin = null; save(); refresh(); } },
  wipe: async () => { if (await ask(t('wipe'), t('wipeTxt'), true)) { S.tx = []; S.budgets = {}; S.goals = []; S.bills = []; S.inc = []; S.tasks = []; S.done = {}; save(); refresh(); } },
  clearCache: () => { localStorage.removeItem(CK); sessionStorage.removeItem('mf.warm'); toast('success', t('cacheCleared')); },
  install: async () => { if (DEFERRED) { DEFERRED.prompt(); DEFERRED = null; } else sw({ icon: 'info', title: t('install'), text: t('installHow') }); },
  notif: async () => { if (!('Notification' in window)) return toast('error', t('noNotif')); const r = await Notification.requestPermission(); toast(r === 'granted' ? 'success' : 'warning', r === 'granted' ? t('notifOk') : t('notifNo')); }
});
