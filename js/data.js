/* ---------- local cache for free APIs (fetched once, reused until TTL) ---------- */
const CK = 'masrofi.cache';
const cget = (k, ttl) => { try { const c = JSON.parse(localStorage.getItem(CK) || '{}')[k]; return c && Date.now() - c.t < ttl ? c.v : null; } catch (e) { return null; } };
const cset = (k, v) => { try { const c = JSON.parse(localStorage.getItem(CK) || '{}'); c[k] = { t: Date.now(), v }; const ks = Object.keys(c); if (ks.length > 40) delete c[ks.sort((a, b) => c[a].t - c[b].t)[0]]; localStorage.setItem(CK, JSON.stringify(c)); } catch (e) { } };
/* ---------- network (all free, no keys) ---------- */
async function jget(url, ms = 12000) {
  const c = new AbortController(), id = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(id); }
}
/* Rates: the provider publishes ONE update per day (open.er-api.com ≈ 00:00 UTC). We keep both timestamps:
   pd = provider's data date, t = when this app last checked. Fallback source if the first is down. */
async function getRates(force) {
  const c = S.rates;
  if (!force && c && Date.now() - c.t < 432e5) return c;
  const srcs = [
    async () => { const d = await jget('https://open.er-api.com/v6/latest/USD'); if (d.result !== 'success') throw 0; return { rates: d.rates, pd: (d.time_last_update_unix || 0) * 1000, src: 'open.er-api.com' }; },
    async () => { const d = await jget('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json'); const r = {}; for (const k in d.usd) r[k.toUpperCase()] = d.usd[k]; return { rates: r, pd: new Date(d.date + 'T00:00:00Z').getTime(), src: 'fawazahmed0/currency-api' }; }
  ];
  for (const s of srcs) { try { const x = await s(); S.rates = Object.assign({ t: Date.now() }, x); save(); return S.rates; } catch (e) { } }
  if (c) return c; throw new Error('rates');
}
async function getTrend(from, to) { // ~30 days, sampled every 3 days, any pair (daily snapshots from jsDelivr); cached 12h
  const ck = 'tr:' + from + to, hit = cget(ck, 432e5); if (hit) return hit;
  const days = []; for (let i = 1; i <= 31; i += 3) days.push(addDays(today(), -i));
  const out = await Promise.all(days.map(d => jget(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${d}/v1/currencies/usd.json`, 9000).then(j => ({ d, v: j.usd[to.toLowerCase()] / j.usd[from.toLowerCase()] })).catch(() => null)));
  const pts = out.filter(x => x && isFinite(x.v)).reverse();
  if (pts.length >= 3) { cset(ck, pts); return pts; }
  const j = await jget(`https://api.frankfurter.app/${addDays(today(), -30)}..${today()}?from=${from}&to=${to}`); // ECB currencies only
  const fp = Object.entries(j.rates).map(([d, v]) => ({ d, v: v[to] })); cset(ck, fp); return fp;
}
const geocode = async q => { const r = await jget('https://photon.komoot.io/api/?limit=1&q=' + encodeURIComponent(q)), f = r.features && r.features[0]; return f ? { lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], name: f.properties.name } : null; };
const OVP = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
async function placesAround(lat, lng, r, kinds) { // cached per ~1 km cell for 24h; tries 3 free Overpass mirrors
  const key = `pl:${lat.toFixed(2)}:${lng.toFixed(2)}:${r}:${kinds.join('')}`, hit = cget(key, 864e5); if (hit) return hit;
  const tag = { atm: '"amenity"="atm"', bank: '"amenity"="bank"', exchange: '"amenity"="bureau_de_change"' };
  const q = '[out:json][timeout:15];(' + kinds.map(k => `nwr[${tag[k]}](around:${r},${lat},${lng});`).join('') + ');out center 60;';
  const one = async u => { const j = await jget(u + '?data=' + encodeURIComponent(q), 14000); const v = (j.elements || []).map(e => { const a = e.tags.amenity; return { k: a === 'atm' ? 'atm' : a === 'bank' ? 'bank' : 'exchange', lat: e.lat ?? (e.center && e.center.lat), lng: e.lon ?? (e.center && e.center.lon), name: e.tags.name || e.tags['name:en'] || e.tags.operator || e.tags.brand || '' }; }).filter(f => f.lat != null); cset(key, v); return v; };
  try { return await Promise.any(OVP.map(one)); } catch (e) {
    const tg = { atm: 'amenity:atm', bank: 'amenity:bank', exchange: 'amenity:bureau_de_change' };
    const res = await Promise.all(kinds.map(k => jget(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}&radius=${Math.ceil(r / 1000)}&limit=20&osm_tag=${tg[k]}`).then(j => j.features.map(f => ({ k, lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], name: f.properties.name || '' })))));
    const v = res.flat(); cset(key, v); return v;
  }
}

/* ---------- UI helpers ---------- */
const sw = (o) => window.Swal ? Swal.fire(Object.assign({ confirmButtonColor: getComputedStyle(document.documentElement).getPropertyValue('--p').trim() || '#2A7BFF', cancelButtonText: t('cancel'), confirmButtonText: t('ok') }, o)) : Promise.resolve({ isConfirmed: confirm(o.title || o.text) });
const toast = (icon, title) => sw({ toast: true, position: 'top', icon, title, showConfirmButton: false, timer: 2600, timerProgressBar: true });
const ask = (title, text, danger) => sw({ title, text, icon: danger ? 'warning' : 'question', showCancelButton: true, confirmButtonColor: danger ? '#E5484D' : undefined }).then(r => r.isConfirmed);
const exportCSV = (name, rows) => {
  const csv = '\ufeff' + rows.map(r => r.map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
};
const cssv = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const CH = {};
function chart(id, cfg) {
  if (CH[id]) CH[id].destroy(); const el = document.getElementById(id); if (!el || !window.Chart) return;
  Chart.defaults.locale = LOC(); Chart.defaults.color = cssv('--mute'); Chart.defaults.borderColor = cssv('--line'); Chart.defaults.font.family = AR() ? 'Cairo' : 'Inter';
  CH[id] = new Chart(el, cfg);
}
const odo = (el, to, ms = 700) => { // animated number
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { el.textContent = nf(to); return; }
  const t0 = performance.now(); (function f(n) { const p = Math.min(1, (n - t0) / ms); el.textContent = nf(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(t0);
};
/* ---------- data logic: recurring income, tasks, demo, backup ---------- */
function runRecurringIncome() { // salary etc. are recorded automatically once their date has passed
  let n = 0;
  S.inc.forEach(i => { let g = 0; while (i.next <= today() && g++ < 24) { addTx({ type: 'i', amt: i.amt, cur: i.cur, cat: i.cat, date: i.next, note: i.name, src: 'inc' }); i.next = addFreq(i.next, i.freq); n++; } });
  if (n) save(); return n;
}
const PRI = { hi: 0, md: 1, lo: 2 };
function autoTasks() {
  const o = [], td = today(), m = monthOf(td);
  S.bills.forEach(b => { const d = diffDays(b.next, td); if (d <= 3) o.push({ id: `a:b:${b.id}:${b.next}`, src: 'bill', pri: d < 0 ? 'hi' : d <= 1 ? 'md' : 'lo', title: t('payBill') + ': ' + b.name, sub: money(b.amt, b.cur) + ' · ' + (d < 0 ? t('overdueBy').replace('{n}', -d) : d === 0 ? t('dueToday') : t('inDays').replace('{n}', d)), due: b.next, go: 'recurring' }); });
  Object.keys(S.budgets).forEach(cid => { const lim = S.budgets[cid]; if (!lim) return; const sp = spentCat(m, cid), p = sp / lim; if (p >= .8) o.push({ id: `a:u:${cid}:${m}`, src: 'budget', pri: p >= 1 ? 'hi' : 'md', title: (p >= 1 ? t('overBudget') : t('nearBudget')) + ': ' + cname(cat(cid)), sub: money(sp) + ' / ' + money(lim) + ' · ' + Math.round(p * 100) + '%', due: null, go: 'budgets' }); });
  S.goals.forEach(g => { if (g.saved >= g.target || !g.deadline) return; const d = diffDays(g.deadline, td); if (d <= 30) o.push({ id: `a:g:${g.id}`, src: 'goal', pri: d < 0 ? 'hi' : 'md', title: t('goalDue') + ': ' + g.name, sub: money(g.target - g.saved) + ' ' + t('left') + ' · ' + (d < 0 ? t('overdueBy').replace('{n}', -d) : t('inDays').replace('{n}', d)), due: g.deadline, go: 'goals' }); });
  const last = S.tx.reduce((a, x) => x.date > a ? x.date : a, ''); if (last && diffDays(td, last) >= 5) o.push({ id: 'a:log:' + td, src: 'log', pri: 'lo', title: t('logReminder'), sub: t('lastEntry') + ' ' + dfmt(last), due: null, go: 'transactions' });
  return o.map(x => Object.assign(x, { auto: 1, done: !!S.done[x.id] }));
}
const allTasks = () => S.tasks.map(x => Object.assign({}, x, { src: 'mine' })).concat(autoTasks());
const tasksView = () => {
  const f = S.tp, td = today();
  return allTasks().filter(x => (f.st === 'all' || (f.st === 'act' ? !x.done : x.done)) && (f.pri === 'all' || x.pri === f.pri) && (f.src === 'all' || (f.src === 'mine') === !x.auto))
    .sort((a, b) => (a.done - b.done) || (PRI[a.pri] - PRI[b.pri]) || String(a.due || '9').localeCompare(String(b.due || '9')));
};
const taskStats = () => { const a = allTasks(), td = today(); return { open: a.filter(x => !x.done).length, late: a.filter(x => !x.done && x.due && x.due < td).length, auto: a.filter(x => !x.done && x.auto).length }; };

function seedDemo() {
  let s = 7; const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const f = conv(1, 'EGP', S.pref.cur), r = n => { const v = n * f; return v >= 100 ? Math.round(v / 5) * 5 : Math.round(v * 100) / 100; };
  S.tx = []; const td = today(), pool = [['food', 40, 220], ['groc', 150, 700], ['trans', 20, 120], ['fuel', 200, 500], ['shop', 200, 1200], ['fun', 80, 400], ['health', 100, 600], ['util', 200, 600], ['net', 200, 400], ['edu', 300, 900], ['gift', 100, 500]];
  for (let k = 0; k < 5; k++) {
    const d0 = new Date(); d0.setDate(1); d0.setMonth(d0.getMonth() - k); const ms = iso(d0);
    const last = k === 0 ? new Date().getDate() : 28;
    addTx({ type: 'i', amt: r(18000), cat: 'sal', date: ms, note: AR() ? 'راتب' : 'Salary', src: 'inc' });
    if (rnd() > .4) addTx({ type: 'i', amt: r(2000 + rnd() * 3000), cat: 'free', date: ms.slice(0, 8) + String(Math.min(last, 10 + Math.floor(rnd() * 12))).padStart(2, '0'), note: AR() ? 'مشروع حر' : 'Freelance gig' });
    addTx({ type: 'e', amt: r(6000), cat: 'home', date: ms.slice(0, 8) + '03', note: AR() ? 'إيجار' : 'Rent' });
    for (let i = 0; i < 16; i++) { const p = pool[Math.floor(rnd() * pool.length)], dd = 1 + Math.floor(rnd() * last); const date = ms.slice(0, 8) + String(dd).padStart(2, '0'); if (date <= td) addTx({ type: 'e', amt: r(p[1] + rnd() * (p[2] - p[1])), cat: p[0], date, note: cname(cat(p[0])) }); }
  }
  S.budgets = { food: r(3500), groc: r(4000), trans: r(1500), fun: r(1200), shop: r(2500), util: r(1200) };
  S.goals = [{ id: uid(), name: AR() ? 'صندوق الطوارئ' : 'Emergency fund', target: r(60000), saved: r(24000), deadline: addDays(td, 240), icon: 'fa-shield-halved' }, { id: uid(), name: AR() ? 'لابتوب جديد' : 'New laptop', target: r(35000), saved: r(12000), deadline: addDays(td, 25), icon: 'fa-laptop' }, { id: uid(), name: AR() ? 'رحلة صيفية' : 'Summer trip', target: r(25000), saved: r(4000), deadline: addDays(td, 300), icon: 'fa-plane' }];
  S.bills = [{ id: uid(), name: AR() ? 'إيجار الشقة' : 'Apartment rent', amt: r(6000), cur: S.pref.cur, cat: 'home', freq: 'm', next: addDays(td, 4) }, { id: uid(), name: AR() ? 'الإنترنت' : 'Internet', amt: r(350), cur: S.pref.cur, cat: 'net', freq: 'm', next: addDays(td, 2) }, { id: uid(), name: AR() ? 'فاتورة الكهرباء' : 'Electricity', amt: r(600), cur: S.pref.cur, cat: 'util', freq: 'm', next: addDays(td, -1) }, { id: uid(), name: AR() ? 'اشتراك الجيم' : 'Gym', amt: r(300), cur: S.pref.cur, cat: 'health', freq: 'm', next: addDays(td, 9) }];
  const nx = new Date(); nx.setDate(1); nx.setMonth(nx.getMonth() + 1);
  S.inc = [{ id: uid(), name: AR() ? 'الراتب الشهري' : 'Monthly salary', amt: r(18000), cur: S.pref.cur, cat: 'sal', freq: 'm', next: iso(nx) }];
  S.tasks = [{ id: uid(), title: AR() ? 'مراجعة ميزانية الشهر' : 'Review this month’s budgets', pri: 'md', due: addDays(td, 2), note: '', done: false }, { id: uid(), title: AR() ? 'الاتصال بالبنك بخصوص البطاقة' : 'Call the bank about the card', pri: 'hi', due: addDays(td, -1), note: '', done: false }, { id: uid(), title: AR() ? 'فتح حساب ادخار' : 'Open a savings account', pri: 'lo', due: addDays(td, 12), note: '', done: false }];
  S.done = {}; save();
}
const backup = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = 'masrofi-backup-' + today() + '.json'; document.body.appendChild(a); a.click(); a.remove(); };
const restore = file => file.text().then(x => { const d = JSON.parse(x); if (!d || d.v !== 2 || !Array.isArray(d.tx)) throw 0; S = Object.assign(structuredClone(DEF), d); save(); location.reload(); }).catch(() => toast('error', t('badFile')));
