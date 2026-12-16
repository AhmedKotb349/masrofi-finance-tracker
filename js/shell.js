/* ---------- shell: preferences, login, rail, top bar, tasks panel, command palette, modals ---------- */
const THEMES = [['azure', '#2A7BFF'], ['royal', '#1F5BFF'], ['aqua', '#0A9BE0'], ['indigo', '#5560FF'], ['sky', '#4DA8FF'], ['sunset', '#FF8A3D']];
const NAV = [['dash', 'fa-gauge'], ['transactions', 'fa-right-left'], ['budgets', 'fa-chart-pie'], ['goals', 'fa-bullseye'], ['recurring', 'fa-repeat'], ['reports', 'fa-chart-column'], ['currency', 'fa-money-bill-transfer'], ['map', 'fa-location-dot'], ['settings', 'fa-gear']];
const logoSrc = () => 'assets/logo-' + (S.pref.mode === 'dark' ? 'dark' : 'light') + '.svg';
function applyPref() {
  const h = document.documentElement, p = S.pref;
  h.lang = p.lang; h.dir = AR() ? 'rtl' : 'ltr'; h.dataset.theme = p.theme; h.dataset.mode = p.mode; h.dataset.glass = p.glass ? 'on' : 'off';
  const css = $('#bsCss'), want = AR() ? 'bootstrap.rtl.min.css' : 'bootstrap.min.css';
  if (!css.getAttribute('href').endsWith(want)) css.setAttribute('href', 'css/' + want);
  document.title = 'Masrofi · مصروفي'; $('#cmdq').placeholder = t('cmdPh');
}
const setPref = (k, v) => { if ($('#nm')) newDraft = Object.assign({}, newDraft, { name: $('#nm').value }); S.pref[k] = v; save(); applyPref(); if (S.profile && sessionStorage.getItem('mf.ok')) { shell(); route(); } else showLogin(); };
const initial = () => (S.profile && S.profile.name || 'M').trim().charAt(0).toUpperCase();
async function hashPin(p) {
  const s = 'mf|' + p; try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return 'x' + h; }
}
const langSeg = () => `<div class="seg" role="group" aria-label="${t('lang')}"><button type="button" data-act="lang" data-v="en" class="${!AR() ? 'on' : ''}">EN</button><button type="button" data-act="lang" data-v="ar" class="${AR() ? 'on' : ''}">AR</button></div>`;
const modeBtn = () => `<button type="button" class="btn-i" data-act="mode" aria-label="${t('mode')}"><i class="fa-solid ${S.pref.mode === 'dark' ? 'fa-sun' : 'fa-moon'}"></i></button>`;
const dots = () => `<div class="dots" role="group" aria-label="${t('palette')}">${THEMES.map(x => `<button type="button" data-act="theme" data-v="${x[0]}" class="${S.pref.theme === x[0] ? 'on' : ''}" style="background:${x[1]}" aria-label="${x[0]}"></button>`).join('')}</div>`;

/* ----- login (name + optional 6-digit PIN) ----- */
let pinBuf = '', pinMode = 'enter', pinFirst = '', newDraft = null;
function showLogin() {
  $('#app').hidden = true; const el = $('#login'); el.hidden = false; const P = S.profile;
  const head = `<div class="d-flex justify-content-between align-items-center mb-3">${modeBtn()}${langSeg()}${dots()}</div><div class="lg-logo mb-3"><img src="${logoSrc()}" alt="Masrofi مصروفي"></div>`;
  if (!P) {
    el.innerHTML = `<form class="lg-card glass" id="nf" novalidate>${head}<h2 class="h4 fw-bold mb-1">${t('welcome')}</h2><p class="text-secondary small">${t('tagline')}</p>
    <div class="mb-3"><label class="form-label" for="nm">${t('yourName')}</label><input id="nm" class="form-control" required maxlength="30" autocomplete="name" value="${esc(newDraft?.name || '')}"></div>
    <div class="mb-3"><label class="form-label" for="cu">${t('baseCur')}</label><select id="cu" class="form-select">${CURRENCIES.map(c => `<option ${c === S.pref.cur ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
    <div class="form-check form-switch mb-2"><input class="form-check-input" type="checkbox" id="dm"><label class="form-check-label" for="dm">${t('withDemo')}</label></div>
    <div class="form-check form-switch mb-3"><input class="form-check-input" type="checkbox" id="pn"><label class="form-check-label" for="pn">${t('usePin')}</label></div>
    <button class="btn btn-primary w-100" type="submit">${t('create')}</button><p class="text-center small text-secondary mt-3 mb-0">${t('localNote')}</p></form>`;
    $('#nf').onsubmit = e => { e.preventDefault(); const name = $('#nm').value.trim(); if (!name) { $('#nm').focus(); return toast('warning', t('nameReq')); }
      S.pref.cur = $('#cu').value; newDraft = { name, demo: $('#dm').checked, pin: $('#pn').checked };
      if (newDraft.pin) { pinMode = 'set'; pinBuf = ''; pinFirst = ''; return pinScreen(); } finishNew(null); };
    return;
  }
  if (P.pin) { pinMode = 'enter'; pinBuf = ''; return pinScreen(); }
  el.innerHTML = `<div class="lg-card glass">${head}<h2 class="h4 fw-bold mb-1">${t('welcomeBack')}، ${esc(P.name)}</h2><p class="text-secondary">${t('tagline')}</p><button class="btn btn-primary w-100" data-act="enter">${t('continue')}</button></div>`;
}
async function finishNew(pin) {
  S.profile = { name: newDraft.name, pin: pin, created: today() }; if (newDraft.demo) seedDemo(); save(); newDraft = null; enter();
}
function pinScreen() {
  const el = $('#login'), P = S.profile, title = pinMode === 'set' ? t('setPin') : pinMode === 'confirm' ? t('confirmPin') : t('enterPin');
  el.innerHTML = `<div class="lg-card glass" id="pc"><div class="d-flex justify-content-between align-items-center mb-3">${modeBtn()}${langSeg()}</div><div class="text-center"><img src="assets/emblem.svg" width="64" alt=""><h2 class="h5 fw-bold mt-2 mb-0">${title}</h2>${P && pinMode === 'enter' ? `<small class="text-secondary">${esc(P.name)}</small>` : ''}</div>
  <div class="pin" aria-live="polite">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i < pinBuf.length ? 'f' : ''}"></i>`).join('')}</div>
  <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-act="pin" data-v="${n}">${n}</button>`).join('')}<button type="button" data-act="pin" data-v="x" aria-label="${t('del')}"><i class="fa-solid fa-delete-left"></i></button><button type="button" data-act="pin" data-v="0">0</button><button type="button" data-act="pin" data-v="ok" aria-label="${t('ok')}"><i class="fa-solid fa-check"></i></button></div>
  ${pinMode === 'enter' ? `<p class="text-center small text-secondary mt-3 mb-0"><a href="#" data-act="forgot">${t('forgotPin')}</a></p>` : `<p class="text-center small text-secondary mt-3 mb-0">${t('pinNote')}${P && !newDraft ? ` · <a href="#" data-act="pinCancel">${t('cancel')}</a>` : ''}</p>`}</div>`;
}
async function pinKey(v) {
  if (v === 'x') pinBuf = pinBuf.slice(0, -1); else if (v !== 'ok' && pinBuf.length < 6) pinBuf += v;
  if (v === 'ok' || pinBuf.length === 6) {
    if (pinBuf.length < 6) return pinScreen();
    const h = await hashPin(pinBuf);
    if (pinMode === 'enter') { if (h === S.profile.pin) return enter(); pinBuf = ''; pinScreen(); $('#pc').classList.add('shake'); return toast('error', t('wrongPin')); }
    if (pinMode === 'set') { pinFirst = h; pinMode = 'confirm'; pinBuf = ''; return pinScreen(); }
    if (h === pinFirst) { if (newDraft) return finishNew(h); S.profile.pin = h; save(); toast('success', t('saved')); enter(); location.hash = '#/settings'; return; } pinMode = 'set'; pinBuf = ''; pinScreen(); $('#pc').classList.add('shake'); return toast('error', t('pinMismatch'));
  }
  pinScreen();
}
function enter() {
  sessionStorage.setItem('mf.ok', '1'); if (!sessionStorage.getItem('mf.t0')) sessionStorage.setItem('mf.t0', Date.now()); $('#login').hidden = true; $('#app').hidden = false; applyPref(); const n = runRecurringIncome(); shell(); route();
  if (n) toast('success', t('incAuto').replace('{n}', n)); warmCache();
}

/* ----- shell ----- */
const curPage = () => { const h = (location.hash || '#/dash').slice(2).split('?')[0]; return NAV.some(n => n[0] === h) ? h : 'dash'; };
function shell() {
  const cp = curPage(), st = taskStats(), rail = $('#rail');
  rail.innerHTML = `<a class="lg" href="#/dash" aria-label="Masrofi — home"><img src="assets/emblem.svg" alt="Masrofi"></a><nav>${NAV.map(n => `<a class="rb ${cp === n[0] ? 'on' : ''}" href="#/${n[0]}" title="${t('nav_' + n[0])}"><i class="fa-solid ${n[1]}"></i><span>${t('nav_' + n[0])}</span></a>`).join('')}</nav>
  <button class="rb" data-act="rail" aria-label="${t('expand')}"><i class="fa-solid fa-table-columns"></i><span>${t('expand')}</span></button><button class="rb" data-act="lock" aria-label="${t('lock')}"><i class="fa-solid fa-right-from-bracket"></i><span>${t('lock')}</span></button>`;
  $('#top').innerHTML = `<a href="#/dash" class="d-lg-none" aria-label="Masrofi — home"><img src="assets/emblem.svg" width="38" alt=""></a><button type="button" class="btn-i" style="background:var(--p);color:#fff;border:0" data-act="txNew" aria-label="${t('addTx')}"><i class="fa-solid fa-plus"></i></button><button type="button" class="srch" data-act="cmdk"><i class="fa-solid fa-magnifying-glass"></i><span>${t('search')}</span><kbd>Ctrl K</kbd></button><div class="flex-grow-1"></div>${S.pref.timer ? `<span class="pill sess hide-s" title="${t('showTimer')}"><i class="fa-regular fa-clock"></i> <b id="sessT">00:00</b></span>` : ''}<div class="hide-m">${dots()}</div>${langSeg()}${modeBtn()}
  <button type="button" class="btn-i" data-act="tp" aria-label="${t('myTasks')}"><i class="fa-solid fa-clipboard-check"></i>${st.open ? `<span class="cnt">${st.open}</span>` : ''}</button>
  <div class="dropdown"><button class="usr" data-bs-toggle="dropdown" type="button"><i class="av">${esc(initial())}</i><span class="hide-s fw-bold">${esc(S.profile.name)}</span><i class="fa-solid fa-chevron-down small"></i></button><ul class="dropdown-menu dropdown-menu-end" style="border-radius:16px"><li><a class="dropdown-item" href="#/settings">${t('nav_settings')}</a></li><li><button class="dropdown-item" data-act="lock">${t('lock')}</button></li></ul></div><span class="gold"></span>`;
  const bn = ['dash', 'transactions', 'budgets', 'recurring']; $('#bnav').innerHTML = bn.map(p => { const n = NAV.find(x => x[0] === p); return `<a href="#/${p}" class="${cp === p ? 'on' : ''}"><i class="fa-solid ${n[1]}"></i>${t('nav_' + p)}</a>`; }).join('') + `<button type="button" data-act="more"><i class="fa-solid fa-table-cells-large"></i>${t('more')}</button>`;
  $('#morel').innerHTML = `<div class="row g-2">${NAV.map(n => `<div class="col-4"><a href="#/${n[0]}" class="btn btn-outline-secondary w-100 py-3" data-bs-dismiss="offcanvas"><i class="fa-solid ${n[1]} d-block fs-4"></i><small>${t('nav_' + n[0])}</small></a></div>`).join('')}<div class="col-4"><button class="btn btn-outline-secondary w-100 py-3" data-act="lock" data-bs-dismiss="offcanvas"><i class="fa-solid fa-right-from-bracket d-block fs-4"></i><small>${t('lock')}</small></button></div></div>`;
  $('#fab').setAttribute('aria-label', t('addTx')); tpRender();
}
function tpRender() {
  const el = $('#tp'), st = taskStats(), f = S.tp, list = tasksView(), td = today();
  const sel = (k, opts) => `<select class="form-select form-select-sm" data-act="tpf" data-k="${k}" aria-label="${k}">${opts.map(o => `<option value="${o[0]}" ${f[k] === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>`;
  el.innerHTML = `<div class="d-flex align-items-center gap-2 mb-2"><button class="btn-i" data-act="tp" aria-label="${t('close')}"><i class="fa-solid fa-xmark"></i></button><h2 class="h6 fw-bold flex-grow-1 mb-0"><i class="fa-solid fa-clipboard-check"></i> ${t('myTasks')}</h2><button class="btn btn-primary btn-sm" data-act="taskNew"><i class="fa-solid fa-plus"></i> ${t('add')}</button></div>
  <div class="d-flex gap-2 mb-2"><div class="stat"><b>${st.open}</b><small>${t('tOpen')}</small></div><div class="stat"><b class="${st.late ? 'out' : ''}">${st.late}</b><small>${t('tLate')}</small></div><div class="stat"><b>${st.auto}</b><small>${t('tAuto')}</small></div></div>
  <div class="row g-2 mb-2"><div class="col-4">${sel('st', [['act', t('fAct')], ['done', t('fDone')], ['all', t('fAll')]])}</div><div class="col-4">${sel('pri', [['all', t('fAllPri')], ['hi', t('hi')], ['md', t('md')], ['lo', t('lo')]])}</div><div class="col-4">${sel('src', [['all', t('fAllSrc')], ['mine', t('mine')], ['auto', t('auto')]])}</div></div>
  <div class="lst">${list.length ? list.map(x => { const late = x.due && x.due < td && !x.done; return `<div class="tk ${x.pri} ${x.done ? 'done' : ''}"><div class="d-flex gap-2 align-items-center flex-wrap"><button class="chk ${x.done ? 'on' : ''}" data-act="tdone" data-id="${esc(x.id)}" aria-label="${t('done')}"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg></button><span class="pill ${x.pri}">${t(x.pri)}</span><span class="pill">${x.auto ? t('auto') : t('mine')}</span>${late ? `<span class="pill hi">${t('late')}</span>` : ''}<span class="ms-auto d-flex gap-1">${x.auto ? `<a class="btn-i" style="width:32px;height:32px" href="#/${x.go}" aria-label="${t('open')}"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : `<button class="btn-i" style="width:32px;height:32px" data-act="taskEdit" data-id="${x.id}" aria-label="${t('edit')}"><i class="fa-solid fa-pencil"></i></button><button class="btn-i" style="width:32px;height:32px" data-act="taskDel" data-id="${x.id}" aria-label="${t('del')}"><i class="fa-solid fa-trash"></i></button>`}</span></div>
  <div class="tt">${esc(x.title)}</div><small>${esc([x.sub || x.note, x.due ? t('due') + ': ' + dfmt(x.due) : ''].filter(Boolean).join(' · '))}</small></div>`; }).join('') : `<div class="empty"><i class="fa-solid fa-circle-check"></i>${t('noTasks')}</div>`}</div>
  ${S.tasks.some(x => x.done) ? `<button class="btn btn-outline-secondary btn-sm mt-2" data-act="tclear">${t('clearDone')}</button>` : ''}`;
  document.body.classList.toggle('tp-dock', el.classList.contains('show') && S.pref.dock);
}
function taskForm(id) {
  const x = S.tasks.find(k => k.id === id) || { title: '', pri: 'md', due: '', note: '' };
  modal(id ? t('editTask') : t('newTask'), `<div class="mb-3"><label class="form-label">${t('taskTitle')}</label><input class="form-control" name="title" required maxlength="120" value="${esc(x.title)}"></div><div class="row g-2 mb-3"><div class="col-6"><label class="form-label">${t('priority')}</label><select class="form-select" name="pri">${['hi', 'md', 'lo'].map(p => `<option value="${p}" ${x.pri === p ? 'selected' : ''}>${t(p)}</option>`).join('')}</select></div><div class="col-6"><label class="form-label">${t('due')}</label><input type="date" class="form-control" name="due" value="${x.due || ''}"></div></div><div><label class="form-label">${t('note')}</label><input class="form-control" name="note" maxlength="200" value="${esc(x.note)}"></div>`, d => {
    if (!d.title.trim()) { toast('warning', t('titleReq')); return false; }
    if (id) Object.assign(x, { title: d.title.trim(), pri: d.pri, due: d.due, note: d.note }); else S.tasks.push({ id: uid(), title: d.title.trim(), pri: d.pri, due: d.due, note: d.note, done: false }); save(); shell(); }, null, 'fa-clipboard-check');
}
/* ----- modal + form helpers ----- */
const mdl = () => bootstrap.Modal.getOrCreateInstance($('#mdl'));
function modal(title, body, onSubmit, ok, icon) {
  $('#mdlc').innerHTML = `<form id="mf" novalidate><div class="mh"><span class="ic"><i class="fa-solid ${icon || 'fa-pen-to-square'}"></i></span><h5 class="flex-grow-1">${title}</h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="${t('close')}"></button></div><div class="modal-body">${body}</div><div class="modal-footer border-0"><button class="btn btn-outline-secondary" type="button" data-bs-dismiss="modal">${t('cancel')}</button><button class="btn btn-primary" type="submit">${ok || t('save')}</button></div></form>`;
  $('#mf').onsubmit = e => { e.preventDefault(); if (onSubmit(Object.fromEntries(new FormData(e.target)), e.target) !== false) mdl().hide(); };
  mdl().show(); setTimeout(() => { const f = $('#mf input:not([type=hidden]),#mf select'); if (f) f.focus(); }, 320);
}
const curOpts = v => CURRENCIES.map(c => `<option ${c === v ? 'selected' : ''}>${c}</option>`).join('');
const catOpts = (ty, v) => catsOf(ty).map(c => `<option value="${c.id}" ${c.id === v ? 'selected' : ''}>${esc(cname(c))}</option>`).join('');

/* ----- command palette (Ctrl K) ----- */
let cmdI = 0, cmdItems = [];
function cmdOpen() { $('#cmdk').classList.add('show'); $('#cmdq').value = ''; cmdRender(); setTimeout(() => $('#cmdq').focus(), 30); }
const cmdClose = () => $('#cmdk').classList.remove('show');
function cmdRender() {
  const q = $('#cmdq').value.trim().toLowerCase(), A = [];
  NAV.forEach(n => A.push({ ic: n[1], l: t('nav_' + n[0]), s: t('goto'), f: () => location.hash = '#/' + n[0] }));
  A.push({ ic: 'fa-circle-plus', l: t('addTx'), s: t('action'), f: () => txForm() }, { ic: 'fa-clipboard-list', l: t('newTask'), s: t('action'), f: () => taskForm() }, { ic: 'fa-clipboard-check', l: t('myTasks'), s: t('action'), f: () => tpToggle() },
    { ic: 'fa-moon', l: t('mode'), s: t('action'), f: () => setPref('mode', S.pref.mode === 'dark' ? 'light' : 'dark') }, { ic: 'fa-language', l: t('lang'), s: t('action'), f: () => setPref('lang', AR() ? 'en' : 'ar') },
    { ic: 'fa-download', l: t('exportCsv'), s: t('action'), f: () => exportTx() }, { ic: 'fa-lock', l: t('lock'), s: t('action'), f: () => lockApp() });
  if (q) S.tx.filter(x => (x.note + ' ' + cname(cat(x.cat))).toLowerCase().includes(q)).slice(-6).reverse().forEach(x => A.push({ ic: cat(x.cat).icon, l: (x.note || cname(cat(x.cat))) + ' · ' + money(x.amt, x.cur), s: dfmt(x.date), f: () => txForm(x.id) }));
  cmdItems = A.filter(a => !q || a.l.toLowerCase().includes(q)).slice(0, 10); cmdI = Math.min(cmdI, Math.max(0, cmdItems.length - 1));
  $('#cmdl').innerHTML = cmdItems.length ? cmdItems.map((a, i) => `<div class="it ${i === cmdI ? 'on' : ''}" data-i="${i}"><i class="fa-solid ${a.ic}"></i>${esc(a.l)}<small>${esc(a.s)}</small></div>`).join('') : `<div class="empty">${t('noResults')}</div>`;
}
const cmdRun = i => { const a = cmdItems[i]; if (a) { cmdClose(); a.f(); } };
function tpToggle() { const el = $('#tp'); el.classList.toggle('show'); tpRender(); }
const lockApp = () => { sessionStorage.removeItem('mf.ok'); $('#tp').classList.remove('show'); showLogin(); };

/* ----- routing ----- */
function route() {
  if (!S.profile || !sessionStorage.getItem('mf.ok')) return;
  const p = curPage(); Object.keys(CH).forEach(k => { CH[k].destroy(); delete CH[k]; });
  if (MAP.m) { MAP.m.remove(); MAP.m = null; }
  const pg = PAGES[p]; $('#view').innerHTML = pg.r(); pg.a && pg.a(); shell();
  $('#fab').hidden = ['settings', 'map', 'currency', 'reports'].includes(p); window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

/* ----- global events ----- */
const ACT = {
  lang: a => setPref('lang', a.dataset.v), mode: () => setPref('mode', S.pref.mode === 'dark' ? 'light' : 'dark'), theme: a => setPref('theme', a.dataset.v),
  rail: () => { $('#rail').classList.toggle('open'); }, lock: lockApp, enter: enter, cmdk: cmdOpen, tp: tpToggle, more: () => bootstrap.Offcanvas.getOrCreateInstance($('#more')).show(),
  pin: a => pinKey(a.dataset.v), forgot: async (a, e) => { e.preventDefault(); if (await ask(t('resetAsk'), t('resetTxt'), true)) { localStorage.removeItem(KEY); sessionStorage.clear(); location.reload(); } },
  tpf: () => { }, tdone: a => { const id = a.dataset.id, x = S.tasks.find(k => k.id === id); if (x) x.done = !x.done; else S.done[id] = !S.done[id]; save(); shell(); },
  taskNew: () => taskForm(), taskEdit: a => taskForm(a.dataset.id), taskDel: async a => { if (await ask(t('delAsk'), '', true)) { S.tasks = S.tasks.filter(x => x.id !== a.dataset.id); save(); shell(); } },
  tclear: () => { S.tasks = S.tasks.filter(x => !x.done); save(); shell(); }
};
document.addEventListener('click', e => { const a = e.target.closest('[data-act]'); if (a && ACT[a.dataset.act]) ACT[a.dataset.act](a, e); const i = e.target.closest('#cmdl .it'); if (i) cmdRun(+i.dataset.i); else if (e.target.id === 'cmdk') cmdClose(); });
document.addEventListener('change', e => { const a = e.target.closest('[data-act=tpf]'); if (a) { S.tp[a.dataset.k] = a.value; save(); tpRender(); } });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if ($('#app').hidden) return; return $('#cmdk').classList.contains('show') ? cmdClose() : cmdOpen(); }
  if ($('#cmdk').classList.contains('show')) { if (e.key === 'Escape') cmdClose(); else if (e.key === 'ArrowDown') { cmdI = Math.min(cmdI + 1, cmdItems.length - 1); cmdRender(); e.preventDefault(); } else if (e.key === 'ArrowUp') { cmdI = Math.max(cmdI - 1, 0); cmdRender(); e.preventDefault(); } else if (e.key === 'Enter') cmdRun(cmdI); }
  if (!$('#login').hidden && pinMode && $('#pc')) { if (/^[0-9]$/.test(e.key)) pinKey(e.key); else if (e.key === 'Backspace') pinKey('x'); }
});
$('#cmdq').addEventListener('input', () => { cmdI = 0; cmdRender(); });
$('#fab').addEventListener('click', () => txForm());

/* free APIs are called once per session when the app opens; results live in localStorage (see cget/cset) */
function warmCache() {
  if (sessionStorage.getItem('mf.warm')) return; sessionStorage.setItem('mf.warm', '1');
  getRates().then(() => { if (['dash', 'currency'].includes(curPage())) route(); }).catch(() => { });
  getTrend(CP.from, CP.to).catch(() => { });
  const c = S.pref.mapC || [31.2001, 29.9187]; placesAround(c[0], c[1], 3000, ['atm', 'bank', 'exchange']).catch(() => { });
}
setInterval(() => { const e = $('#sessT'), t0 = +sessionStorage.getItem('mf.t0'); if (e && t0) { const s = Math.floor((Date.now() - t0) / 1000), p = n => String(n).padStart(2, '0'); e.textContent = (s >= 3600 ? p(Math.floor(s / 3600)) + ':' : '') + p(Math.floor(s % 3600 / 60)) + ':' + p(s % 60); } }, 1000);
