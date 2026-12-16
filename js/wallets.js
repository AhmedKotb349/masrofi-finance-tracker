/* ---------- المحافظ، التقرير السنوي، تنبيه الفواتير ---------- */
Object.assign(T, {
  nav_wallets: ['المحافظ', 'Wallets'], walSub: ['أين فلوسك: نقدي وبنك وبطاقة', 'Where your money sits: cash, bank, card'],
  yearly: ['سنوي', 'Yearly'], monthly: ['شهري', 'Monthly'], notifOn: ['تنبيه الفواتير', 'Bill reminders']
});
NAV.splice(2, 0, ['wallets', 'fa-wallet']);

const WDEF = () => [{ id: 'cash', ar: 'نقدي', en: 'Cash', ic: 'fa-money-bill-wave', open: 0 }, { id: 'bank', ar: 'حساب البنك', en: 'Bank account', ic: 'fa-building-columns', open: 0 }, { id: 'card', ar: 'بطاقة', en: 'Card', ic: 'fa-credit-card', open: 0 }];
function ensureW() { if (!S.wallets) { S.wallets = WDEF(); S.xf = []; S.tx.forEach(x => { x.w = x.w || 'bank'; }); save(); } if (!S.xf) S.xf = []; }
const wname = w => w[AR() ? 'ar' : 'en'] || w.ar;
const wbal = w => w.open + sum(S.tx.filter(x => (x.w || 'bank') === w.id), x => x.type === 'i' ? txBase(x) : -txBase(x)) + sum(S.xf.filter(x => x.to === w.id), x => x.amt) - sum(S.xf.filter(x => x.from === w.id), x => x.amt);

const addTxW = addTx; addTx = function (o) { ensureW(); return addTxW(Object.assign({ w: S.pref.wal || 'bank' }, o)); };
const seedW = seedDemo;
seedDemo = function () { seedW.apply(this, arguments); S.wallets = WDEF(); S.wallets[0].open = 8000; S.wallets[1].open = 5000; S.wallets[2].open = 4000; S.tx.forEach((x, i) => { x.w = x.type === 'i' ? 'bank' : i % 6 === 0 ? 'cash' : i % 5 === 0 ? 'card' : 'bank'; }); S.xf = [{ id: uid(), date: today(), from: 'bank', to: 'cash', amt: 5000 }]; save(); };

PAGES.wallets = {
  r() {
    ensureW(); const def = S.pref.wal || 'bank', total = sum(S.wallets, wbal);
    return ph('nav_wallets', t('walSub'), `<button class="btn btn-outline-secondary" data-act="walXf"><i class="fa-solid fa-right-left"></i> ${TT('تحويل', 'Transfer')}</button><button class="btn btn-primary" data-act="walNew"><i class="fa-solid fa-plus"></i> ${TT('محفظة', 'Wallet')}</button>`) +
      `<div class="row g-3 mb-3"><div class="col-12"><div class="glass kpi k1"><small>${TT('إجمالي كل المحافظ', 'Total across wallets')}</small><b>${nf(total)} <em>${S.pref.cur}</em></b></div></div></div>
      <div class="row g-3 wl">${S.wallets.map(w => `<div class="col-md-4"><div class="glass card-g h-100"><div class="d-flex align-items-center gap-3 mb-2"><span class="wic"><i class="fa-solid ${w.ic}"></i></span><b class="flex-grow-1">${esc(wname(w))}</b>${w.id === def ? `<span class="pill ok">${TT('الافتراضية', 'Default')}</span>` : ''}</div><b class="num d-block fs-3 ${wbal(w) < 0 ? 'out' : ''}">${nf(wbal(w))} <small>${S.pref.cur}</small></b>${w.id === def ? '' : `<button class="btn btn-outline-secondary btn-sm mt-2" data-act="walDef" data-id="${w.id}">${TT('اجعلها الافتراضية للمعاملات', 'Use for new transactions')}</button>`}</div></div>`).join('')}</div>
      <div class="glass card-g mt-3"><h2>${TT('آخر التحويلات', 'Recent transfers')}</h2>${S.xf.slice(-4).reverse().map(x => { const f = S.wallets.find(w => w.id === x.from), g = S.wallets.find(w => w.id === x.to); return `<div class="dotted mb-2"><span>${esc(f ? wname(f) : '?')} → ${esc(g ? wname(g) : '?')} <small class="text-secondary">${dfmt(x.date)}</small></span><b class="num">${money(x.amt)}</b></div>`; }).join('') || `<div class="empty">${TT('لا توجد تحويلات', 'No transfers yet')}</div>`}</div>`;
  }
};
Object.assign(ACT, {
  walDef: a => { S.pref.wal = a.dataset.id; save(); refresh(); },
  walNew: async () => { const r = await sw({ title: TT('محفظة جديدة', 'New wallet'), html: `<input id="wn" class="swal2-input" placeholder="${TT('الاسم', 'Name')}" aria-label="${TT('الاسم', 'Name')}"><input id="wo" type="number" class="swal2-input" placeholder="${TT('الرصيد الافتتاحي', 'Opening balance')}" aria-label="${TT('الرصيد الافتتاحي', 'Opening balance')}">`, showCancelButton: true, preConfirm: () => ({ n: $('#wn').value.trim(), o: +$('#wo').value || 0 }) }); if (r.isConfirmed && r.value.n) { S.wallets.push({ id: uid(), ar: r.value.n, en: r.value.n, ic: 'fa-wallet', open: r.value.o }); save(); refresh(); } },
  walXf: async () => { const o = S.wallets.map(w => `<option value="${w.id}">${esc(wname(w))}</option>`).join(''); const r = await sw({ title: TT('تحويل بين المحافظ', 'Transfer'), html: `<select id="xf" class="swal2-select" aria-label="${TT('من', 'From')}">${o}</select><select id="xt" class="swal2-select" aria-label="${TT('إلى', 'To')}">${o}</select><input id="xa" type="number" min="1" class="swal2-input" placeholder="${TT('المبلغ', 'Amount')}" aria-label="${TT('المبلغ', 'Amount')}">`, didOpen: () => { $('#xt').selectedIndex = 1; }, showCancelButton: true, preConfirm: () => ({ f: $('#xf').value, t: $('#xt').value, a: +$('#xa').value }) }); if (r.isConfirmed && r.value.a > 0 && r.value.f !== r.value.t) { S.xf.push({ id: uid(), date: today(), from: r.value.f, to: r.value.t, amt: r.value.a }); save(); refresh(); } }
});

/* التقرير السنوي داخل صفحة التقارير */
let RV = 'm', RY = new Date().getFullYear();
const repR = PAGES.reports.r, repA = PAGES.reports.a;
const rvBtn = () => `<div class="btn-group" role="group" aria-label="${t('nav_reports')}"><button class="btn btn-outline-secondary ${RV === 'm' ? 'active' : ''}" data-act="rview" data-v="m">${t('monthly')}</button><button class="btn btn-outline-secondary ${RV === 'y' ? 'active' : ''}" data-act="rview" data-v="y">${t('yearly')}</button></div>`;
PAGES.reports.r = function () {
  if (RV === 'm') return repR.apply(this, arguments);
  const ys = [...new Set(S.tx.map(x => +x.date.slice(0, 4)).concat(new Date().getFullYear()))].sort().reverse(); if (!ys.includes(RY)) RY = ys[0];
  const ms = [...Array(12)].map((_, i) => RY + '-' + String(i + 1).padStart(2, '0')), I = ms.map(m => monthTot(m, 'i')), E = ms.map(m => monthTot(m, 'e')), ti = sum(I, x => x), te = sum(E, x => x);
  const cs = catsOf('e').map(c => ({ c, v: sum(ms, m => spentCat(m, c.id)) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 7);
  return ph('nav_reports', String(RY), `${rvBtn()}<select class="form-select" data-act="ryear" style="width:auto" aria-label="${TT('السنة', 'Year')}">${ys.map(y => `<option ${y === RY ? 'selected' : ''}>${y}</option>`).join('')}</select><button class="btn btn-primary" data-act="print"><i class="fa-solid fa-print"></i> ${t('print')}</button>`) +
    `<div class="row g-3 mb-3 rp1">${[[t('income'), ti, 'in', 'k2'], [t('expense'), te, 'out', 'k3'], [t('net'), ti - te, '', 'k1']].map(k => `<div class="col-md-4"><div class="kpi ${k[3]}"><small>${k[0]}</small><b class="${k[2]}">${nf(k[1])} <em>${S.pref.cur}</em></b></div></div>`).join('')}</div>
    <div class="row g-3 ry"><div class="col-lg-8"><div class="glass card-g"><h2>${TT('الدخل والمصروفات بالشهور', 'Income and expenses by month')}</h2><div class="fx-ch"><canvas id="cYr" role="img" aria-label="${TT('رسم سنوي', 'Yearly chart')}"></canvas></div></div></div>
    <div class="col-lg-4"><div class="glass card-g"><h2>${t('byCat')}</h2>${cs.map(x => `<div class="mb-2"><div class="dotted"><span>${catChip(x.c)}</span><b class="num">${money(x.v)}</b></div><div class="prog"><i style="width:${Math.round(x.v / (cs[0].v || 1) * 100)}%"></i></div></div>`).join('') || `<div class="empty">${t('noTx')}</div>`}</div></div></div>`;
};
PAGES.reports.a = function () {
  if (RV === 'm') { repA.apply(this, arguments); const g = $('#view .ph').lastElementChild; g.insertAdjacentHTML('afterbegin', rvBtn()); return; }
  const ms = [...Array(12)].map((_, i) => RY + '-' + String(i + 1).padStart(2, '0'));
  chart('cYr', { data: { labels: ms.map(mshort), datasets: [{ type: 'bar', label: t('income'), data: ms.map(m => Math.round(monthTot(m, 'i'))), backgroundColor: cssv('--p') }, { type: 'bar', label: t('expense'), data: ms.map(m => Math.round(monthTot(m, 'e'))), backgroundColor: cssv('--g') }, { type: 'line', label: t('net'), data: ms.map(m => Math.round(monthTot(m, 'i') - monthTot(m, 'e'))), borderColor: cssv('--ink'), tension: .3, pointRadius: 2 }] }, options: { maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } } });
};
Object.assign(ACT, { rview: a => { RV = a.dataset.v; refresh(); }, ryear: a => { RY = +a.value; refresh(); } });

/* تنبيه الفواتير (يعمل والتطبيق مفتوح، وليس في الخلفية) */
async function checkBills() {
  if (!S.pref.notif || !('Notification' in window) || Notification.permission !== 'granted') return;
  S.pref.nt = S.pref.nt || {}; const td = today();
  for (const b of S.bills) {
    const d = diffDays(b.next, td), k = b.id + ':' + td; if (d > 1 || S.pref.nt[k]) continue;
    S.pref.nt[k] = 1; const body = `${b.name} · ${money(b.amt, b.cur)} · ${d < 0 ? TT('متأخرة', 'overdue') : d === 0 ? TT('اليوم', 'today') : TT('غداً', 'tomorrow')}`, opt = { body, icon: 'assets/icon-192.png', tag: k };
    try { const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (r) r.showNotification('مصروفي · Masrofi', opt); else new Notification('مصروفي · Masrofi', opt); } catch (e) { try { new Notification('مصروفي · Masrofi', opt); } catch (_) { } }
  }
  save();
}
const shellN = shell;
shell = function () {
  shellN.apply(this, arguments); const m = $('#top .hz-menu a[href="#/settings"]');
  if (m) m.insertAdjacentHTML('beforebegin', `<button type="button" class="hz-row" data-hzs="notif">${t('notifOn')}<span class="hz-sw ${S.pref.notif ? 'on' : ''}"></span></button>`);
};
document.addEventListener('click', e => {
  if (!e.target.closest('[data-hzs=notif]')) return;
  setTimeout(async () => {
    if (!S.pref.notif) return;
    const p = 'Notification' in window ? await Notification.requestPermission() : 'denied';
    if (p !== 'granted') { S.pref.notif = false; save(); toast('warning', TT('لم يتم السماح بالإشعارات (تحتاج https)', 'Notifications not allowed (needs https)')); } else checkBills();
  }, 50);
});
setInterval(checkBills, 30 * 60 * 1000);
const enterN = enter; enter = function () { const r = enterN.apply(this, arguments); setTimeout(checkBills, 2000); return r; };
