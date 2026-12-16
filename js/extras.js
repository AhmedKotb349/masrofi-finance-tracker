/* ---------- التحسينات: إدخال سريع، استيراد CSV، تنبيه الميزانية، ملخص ذكي، جولة تعريفية ---------- */
const quickAdd = o => { addTx({ type: o.type, amt: o.amt, cur: o.cur, cat: o.cat, note: o.note, date: today() }); save(); route(); toast('success', t('saved')); };
const frequent = () => { const m = {}; S.tx.filter(x => x.type === 'e').forEach(x => { const k = [x.cat, x.note, x.amt, x.cur].join('|'); (m[k] = m[k] || { n: 0, x }).n++; }); return Object.values(m).filter(a => a.n > 1).sort((a, b) => b.n - a.n).slice(0, 4).map(a => a.x); };

// تنبيه عند وصول ميزانية الفئة إلى 80% (للإضافة اليدوية فقط، وليس تحميل البيانات)
const addTx0 = addTx; let added = [];
addTx = function (o) {
  const x = addTx0(o); added.push(x);
  if (added.length === 1) setTimeout(() => {
    const one = added.length === 1 ? added[0] : null; added = [];
    if (!one || one.type !== 'e' || monthOf(one.date) !== monthOf(today())) return;
    const lim = +S.budgets[one.cat]; if (!lim) return;
    const pc = Math.round(spentCat(monthOf(today()), one.cat) / lim * 100);
    if (pc >= 80) sw({ icon: 'warning', title: TT('تنبيه الميزانية', 'Budget alert'), text: TT(`وصلت إلى ${pc}% من ميزانية ${cname(cat(one.cat))}`, `${cname(cat(one.cat))} is at ${pc}% of its budget`) });
  }, 900);
  return x;
};

function smartLine() {
  const d = new Date(), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() - 1);
  const now = monthOf(today()), prev = monthOf(iso(d));
  const upTo = (m, id) => sum(inM(m, 'e').filter(x => x.cat === id && +x.date.slice(8) <= day), txBase);
  const best = catsOf('e').map(c => ({ c, diff: upTo(now, c.id) - upTo(prev, c.id) })).sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff))[0];
  if (!best || !best.diff) return '';
  const up = best.diff > 0, v = money(Math.abs(best.diff));
  return TT(`💡 صرفك على ${cname(best.c)} ${up ? 'زاد' : 'قلّ'} ${v} عن نفس الفترة من الشهر الماضي`, `💡 ${cname(best.c)} spending is ${up ? 'up' : 'down'} ${v} on the same days last month`);
}
const dashX = PAGES.dash.a;
PAGES.dash.a = function () { if (dashX) dashX.apply(this, arguments); const p = $('#view .ph p'), s = smartLine(); if (p && s) p.textContent = s; };

const parseCSV = text => { const rows = []; let row = [], v = '', q = false; text = text.replace(/^\ufeff/, ''); for (let i = 0; i < text.length; i++) { const c = text[i]; if (q) { if (c === '"' && text[i + 1] === '"') { v += '"'; i++; } else if (c === '"') q = false; else v += c; } else if (c === '"') q = true; else if (c === ',') { row.push(v); v = ''; } else if (c === '\n') { row.push(v.replace(/\r$/, '')); rows.push(row); row = []; v = ''; } else v += c; } if (v || row.length) { row.push(v); rows.push(row); } return rows; };
// نفس ترتيب ملف التصدير: التاريخ، النوع، الفئة، الملاحظة، المبلغ، العملة
function importCSV(text) {
  let ok = 0, bad = 0;
  parseCSV(text).slice(1).forEach(r => {
    if (r.join('').trim() === '') return;
    const [date, ty, cn, note, amt, cur] = Array.from({ length: 6 }, (_, i) => (r[i] || '').trim()), type = /income|دخل/i.test(ty) ? 'i' : 'e', n = Number(amt.replace(/,/g, '')), cc = (cur || S.pref.cur).toUpperCase();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !(n > 0) || !CURRENCIES.includes(cc)) return bad++;
    const c = catsOf(type).find(k => [k.ar, k.en, k.name].includes(cn));
    if (S.tx.some(x => x.date === date && x.amt === n && x.type === type && x.note === note)) return bad++;
    addTx({ date, type, amt: n, cur: cc, note, cat: c ? c.id : type === 'i' ? 'ioth' : 'oth' }); ok++;
  });
  save(); route(); toast(ok ? 'success' : 'warning', TT(`تم استيراد ${ok}، وتخطي ${bad}`, `Imported ${ok}, skipped ${bad}`));
}

const txX = PAGES.transactions.a;
PAGES.transactions.a = function () {
  if (txX) txX.apply(this, arguments);
  const bar = $('#view .ph').lastElementChild, last = S.tx[S.tx.length - 1], list = (last ? [last] : []).concat(frequent());
  bar.insertAdjacentHTML('afterbegin', `<div class="dropdown d-inline-block"><button type="button" class="btn btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown">${TT('إدخال سريع', 'Quick add')}</button><div class="dropdown-menu">${list.map((x, i) => `<button type="button" class="dropdown-item" data-q="${i}">${i ? '' : TT('كرر الأخيرة: ', 'Repeat last: ')}${esc(x.note || cname(cat(x.cat)))} · ${money(x.amt, x.cur)}</button>`).join('') || `<span class="dropdown-item-text">${TT('لا توجد معاملات بعد', 'Nothing yet')}</span>`}</div></div> <label class="btn btn-outline-secondary mb-0">${TT('استيراد CSV', 'Import CSV')}<input type="file" accept=".csv" id="csvIn" hidden></label>`);
  bar.querySelectorAll('[data-q]').forEach(b => b.onclick = () => quickAdd(list[b.dataset.q]));
  $('#csvIn').onchange = e => { const f = e.target.files[0]; if (f) f.text().then(importCSV); };
};

async function tour() {
  if (!window.Swal) return;
  const steps = [[TT('الرئيسية', 'Dashboard'), TT('رصيدك وما يحتاج إجراء منك في مكان واحد.', 'Your balance and what needs action.')], [TT('إضافة سريعة', 'Quick add'), TT('من صفحة المعاملات أضف مصروفاً معتاداً بضغطة، أو استورد CSV.', 'On Transactions, repeat an expense or import a CSV.')], [TT('مهامي', 'My Tasks'), TT('رتّب ما عليك حسب الأولوية.', 'Sort your to-dos by priority.')], [TT('الإعدادات', 'Settings'), TT('اللغة والألوان والوضع الزجاجي.', 'Language, colors and glass mode.')]];
  for (let i = 0; i < steps.length; i++) { const r = await sw({ title: steps[i][0], text: steps[i][1], footer: `${i + 1} / 4`, showCancelButton: true, cancelButtonText: TT('تخطي', 'Skip'), confirmButtonText: i < 3 ? TT('التالي', 'Next') : TT('ابدأ', 'Start') }); if (!r.isConfirmed) break; }
  S.pref.tour = 1; save();
}
const enterX = enter;
enter = function () { const r = enterX.apply(this, arguments); if (!S.pref.tour) setTimeout(tour, 1500); return r; };
