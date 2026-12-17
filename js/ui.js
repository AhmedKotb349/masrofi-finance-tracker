/* ---------- Horus-style layer: login, dashboard, tasks, profile menu ---------- */
const TT = (a, e) => AR() ? a : e;
if (S.pref.theme === 'horus' || S.pref.theme === 'pine' || S.pref.theme === 'navy') { S.pref.theme = 'azure'; S.pref.mode = 'light'; save(); }

showLogin = function () {
  applyPref(); $('#app').hidden = true; const el = $('#login'); el.hidden = false; const P = S.profile, has = !!(P && P.hash) && !auNew;
  const fld = (id, label, attrs, hint) => `<div class="mb-3 text-start"><label class="form-label fw-bold" for="${id}">${label}</label><input id="${id}" class="form-control form-control-lg" required ${attrs}>${hint ? `<div class="form-text">${hint}</div>` : ''}</div>`;
  el.innerHTML = `<form class="lg-card glass" id="au"><div class="d-flex justify-content-between mb-3">${modeBtn()}${langSeg()}</div>
  <div class="text-center mb-4"><img src="assets/emblem.svg" width="72" alt=""><h1 class="h4 fw-bold mt-3 mb-1">${has ? TT('تسجيل الدخول', 'Sign in') : TT('إنشاء حساب جديد', 'Create your account')}</h1><p class="text-secondary small mb-0">${TT('مصروفي · عينٌ على كل جنيه', 'Masrofi · keep an eye on every pound')}</p></div>
  ${has ? '' : fld('an', TT('اسمك', 'Your name'), `value="${esc(P ? P.name : '')}" autocomplete="name" placeholder="${TT('مثال: أحمد', 'e.g. Ahmed')}"`)}
  ${fld('ae', TT('البريد الإلكتروني', 'Email address'), 'type="email" autocomplete="username" placeholder="name@example.com" dir="ltr"')}
  ${fld('ap', TT('كلمة المرور', 'Password'), `type="password" minlength="6" dir="ltr" autocomplete="${has ? 'current' : 'new'}-password"`, has ? '' : TT('6 أحرف على الأقل', 'At least 6 characters'))}
  <div class="form-check mb-3 text-start"><input class="form-check-input" type="checkbox" id="sp"><label class="form-check-label" for="sp">${TT('إظهار كلمة المرور', 'Show password')}</label></div>
  <button class="btn btn-primary btn-lg w-100">${has ? TT('دخول', 'Sign in') : TT('إنشاء الحساب', 'Create account')}</button>
  ${has ? `<p class="text-center mt-3 mb-0"><a href="#" class="small" data-act="forgot">${TT('نسيت كلمة المرور؟ (يمسح البيانات)', 'Forgot password? (erases data)')}</a></p>` : ''}</form>`;
  $('#sp').onchange = e => { $('#ap').type = e.target.checked ? 'text' : 'password'; };
  $('#au').insertAdjacentHTML('beforeend', `<button type="button" class="btn btn-outline-secondary w-100 mt-3" id="dmo">${TT('دخول بالحساب التجريبي (KOTB)', 'Open the demo account (KOTB)')}</button>${P && P.hash ? `<button type="button" class="btn btn-link w-100 btn-sm" id="sw">${auNew ? TT('لدي حساب', 'I have an account') : TT('إنشاء حساب آخر', 'Create another account')}</button>` : ''}`);
  $('#dmo').onclick = () => signIn(DEMO.email, DEMO.pass);
  const swb = $('#sw'); if (swb) swb.onclick = () => { auNew = !auNew; showLogin(); };
  $('#au').onsubmit = ev => { ev.preventDefault(); const nm = $('#an'); auNew = false; signIn($('#ae').value.trim().toLowerCase(), $('#ap').value, nm ? nm.value.trim() : ''); };
};

const DEMO = { name: 'KOTB', email: 'kotb-masrofi@example.com', pass: 'Masrofi2027!' };
let auNew = false;
const stash = () => { if (S.profile && S.profile.email) localStorage.setItem('mf.acc.' + S.profile.email, JSON.stringify(S)); };
const fresh = (profile) => { const x = structuredClone(DEF); x.pref = Object.assign({}, S.pref); x.profile = profile; return x; };
const openAcc = x => { S = x; save(); sessionStorage.removeItem('mf.t0'); location.hash = '#/dash'; enter(); };
async function signIn(mail, pass, name) {
  const h = await hashPin(mail + '|' + pass), P = S.profile, saved = JSON.parse(localStorage.getItem('mf.acc.' + mail) || 'null');
  if (P && P.email === mail) { if (P.hash !== h) return toast('error', TT('كلمة المرور غير صحيحة', 'Wrong password')); return openAcc(S); }
  if (saved) { if (saved.profile.hash !== h) return toast('error', TT('كلمة المرور غير صحيحة', 'Wrong password')); stash(); return openAcc(Object.assign(structuredClone(DEF), saved)); }
  const profile = { name, email: mail, hash: h, pin: null, created: today() };
  if (mail === DEMO.email && pass === DEMO.pass) { stash(); S = fresh(Object.assign(profile, { name: DEMO.name })); S.pref.cur = 'EGP'; seedDemo(); return openAcc(S); }
  if (!name) return toast('error', TT('لا يوجد حساب بهذا البريد', 'No account with this email'));
  if (P && !P.hash) return openAcc(Object.assign(S, { profile: Object.assign({}, P, profile) }));
  stash(); openAcc(fresh(profile));
}

let tOpen = false;
tpRender = function () {
  const el = $('#tp'), st = taskStats(), f = S.tp, td = today(); f.src = f.src || 'all'; f.sort = f.sort || 'pri';
  let list = allTasks().filter(x => (f.st === 'all' || (f.st === 'done') === !!x.done) && (f.pri === 'all' || x.pri === f.pri) && (f.src === 'all' || (f.src === 'mine') === !x.auto));
  list.sort((a, b) => f.sort === 'due' ? String(a.due || '9').localeCompare(String(b.due || '9')) : PRI[a.pri] - PRI[b.pri]);
  const sel = (k, label, o) => `<div class="col-6"><small>${label}</small><select class="form-select form-select-sm" data-hz="${k}">${o.map(v => `<option value="${v[0]}" ${f[k] === v[0] ? 'selected' : ''}>${v[1]}</option>`).join('')}</select></div>`;
  const pn = { hi: TT('عالية', 'High'), md: TT('متوسطة', 'Medium'), lo: TT('منخفضة', 'Low') };
  el.innerHTML = `<div class="hz-th"><i class="fa-solid fa-clipboard-check"></i><h2>${TT('مهامي', 'My Tasks')}</h2><span class="hz-n">${st.open}</span><button class="btn-i" data-act="tp" aria-label="close"><i class="fa-solid fa-chevron-${AR() ? 'left' : 'right'}"></i></button></div>
  <div class="lst"><div class="hz-st"><div><b>${st.open}</b>${TT('مفتوحة', 'Open')}</div><div><b>${st.late}</b>${TT('متأخرة', 'Overdue')}</div><div><b>${S.tasks.filter(x => x.blocked && !x.done).length}</b>${TT('معلّقة', 'Blocked')}</div></div>
  <button class="hz-fb" data-hzf><i class="fa-solid fa-filter"></i> ${TT('الفلاتر والترتيب', 'Filters and sorting')} <i class="fa-solid fa-chevron-${tOpen ? 'up' : 'down'} ms-auto"></i></button>
  ${tOpen ? `<div class="row g-2 mb-2">${sel('src', TT('المصدر', 'Source'), [['all', TT('الكل', 'All')], ['mine', TT('مهامي', 'Mine')], ['auto', TT('تلقائية', 'Automatic')]])}${sel('pri', TT('الأولوية', 'Priority'), [['all', TT('الكل', 'All')], ['hi', pn.hi], ['md', pn.md], ['lo', pn.lo]])}${sel('st', TT('الحالة', 'Status'), [['act', TT('نشطة', 'Active')], ['done', TT('منتهية', 'Done')], ['all', TT('الكل', 'All')]])}${sel('sort', TT('ترتيب حسب', 'Sort by'), [['pri', TT('الأولوية', 'Priority')], ['due', TT('التاريخ', 'Due date')]])}</div>` : ''}
  <div class="d-flex justify-content-between small mb-2"><span>${TT('المعروض', 'Showing')} ${list.length} / ${allTasks().length}</span><button class="btn btn-sm btn-primary" data-hzn><i class="fa-solid fa-plus"></i> ${TT('مهمة', 'Task')}</button></div>
  ${list.map(x => { const d = x.due ? diffDays(x.due, td) : 0; return `<article class="hz-tk ${x.pri}"><span class="hz-b ${x.pri}">▲ ${pn[x.pri]}</span><span class="hz-b">● ${x.done ? TT('منتهية', 'Done') : x.blocked ? TT('معلّقة', 'Blocked') : TT('مفتوحة', 'Open')}</span><span class="hz-b">${x.auto ? TT('تلقائية', 'Workflow task') : TT('شخصية', 'My task')}</span>
  <h3>${esc(x.title)}</h3>${x.due ? `<small>${TT('الاستحقاق', 'Due date')}: ${dfmt(x.due)} ${d < 0 && !x.done ? `<b class="hz-late">! ${TT('متأخرة ' + -d + ' يوم', 'Overdue by ' + -d + ' days')}</b>` : ''}</small>` : ''}${x.sub || x.note ? `<div class="hz-note">${esc(x.sub || x.note)}</div>` : ''}
  <div class="d-flex gap-2 mt-2"><button class="btn btn-sm btn-primary" data-act="tdone" data-id="${x.id}">${x.done ? TT('إعادة فتح', 'Reopen') : TT('تم', 'Done')}</button>${x.auto ? '' : `<button class="btn btn-sm btn-outline-secondary" data-hzb="${x.id}">${x.blocked ? TT('فك التعليق', 'Unblock') : TT('تعليق', 'Block')}</button><button class="btn btn-sm btn-outline-secondary" data-act="taskEdit" data-id="${x.id}"><i class="fa-solid fa-pen"></i></button><button class="btn btn-sm btn-outline-secondary" data-act="taskDel" data-id="${x.id}"><i class="fa-solid fa-trash"></i></button>`}</div></article>`; }).join('')}</div>`;
  let tab = $('#tptab'); if (!tab) { tab = document.createElement('button'); tab.id = 'tptab'; tab.dataset.act = 'tp'; $('#app').appendChild(tab); }
  tab.innerHTML = `<i class="fa-solid fa-clipboard-check"></i><span class="hz-n">${st.open}</span><span class="v">${TT('مهامي', 'My Tasks')}</span>`;
  document.body.classList.toggle('tp-dock', el.classList.contains('show') && S.pref.dock);
};
document.addEventListener('click', e => {
  const q = s => e.target.closest(s);
  if (q('[data-hzf]')) { e.stopPropagation(); tOpen = !tOpen; tpRender(); }
  else if (q('[data-hzn]')) taskForm();
  else if (q('[data-hzb]')) { const x = S.tasks.find(k => k.id === q('[data-hzb]').dataset.hzb); x.blocked = !x.blocked; save(); tpRender(); }
  else if (q('[data-hzs]')) { const k = q('[data-hzs]').dataset.hzs; setPref(k, !S.pref[k]); }
});
document.addEventListener('change', e => { if (e.target.matches('[data-hzc]')) return setPref('cur', e.target.value); const k = e.target.dataset.hz; if (k) { S.tp[k] = e.target.value; save(); tpRender(); } });

const shell0 = shell; let tpInit = false;
shell = function () {
  let w = $('#hzw'); if (!w) { const v = $('#view'); w = document.createElement('div'); w.id = 'hzw'; v.before(w); w.append(v, $('#tp')); }
  if (!tpInit) { tpInit = true; $('#tp').classList.toggle('show', innerWidth >= 1200); }
  shell0(); const tb = $('#tptab'); if (tb) w.append(tb);
  const m = $('#top .dropdown'); if (!m) return;
  const lg = $('#top [data-act="lang"]'); if (lg) lg.parentElement.insertAdjacentHTML('beforebegin', `<select class="form-select hz-cur" data-hzc aria-label="${TT('العملة', 'Currency')}">${CURRENCIES.map(c => `<option ${c === S.pref.cur ? 'selected' : ''}>${c}</option>`).join('')}</select>`);
  const nm = m.querySelector('.usr span'); if (nm) nm.innerHTML = `${esc(S.profile.name)}<small class="d-block fw-normal">${TT('حساب شخصي', 'Personal')}</small>`;
  m.querySelector('.usr').setAttribute('data-bs-auto-close', 'outside');
  const sw_ = (k, label) => `<button type="button" class="hz-row" data-hzs="${k}">${label}<span class="hz-sw ${S.pref[k] ? 'on' : ''}"></span></button>`;
  m.querySelector('.dropdown-menu').outerHTML = `<div class="dropdown-menu dropdown-menu-end hz-menu"><div class="d-flex gap-2 align-items-center mb-3"><i class="av">${esc(initial())}</i><div><b>${esc(S.profile.name)}</b><small class="d-block">${esc(S.profile.email || '')}</small></div></div>${sw_('timer', TT('مؤقت الجلسة', 'Show session timer'))}
  <div class="hz-seg">${['light', 'dark'].map(v => `<button type="button" class="${S.pref.mode === v ? 'on' : ''}" data-act="${S.pref.mode === v ? 'none' : 'mode'}">${v === 'light' ? TT('فاتح', 'Light') : TT('داكن', 'Dark')}</button>`).join('')}</div>
  <small>${TT('لون التمييز', 'Accent color')}</small>${dots()}${sw_('glass', TT('الوضع الزجاجي', 'Glass mode'))}<a class="hz-row" href="#/settings">${TT('الإعدادات', 'Settings')}</a><button type="button" class="btn btn-outline-danger w-100" data-act="lock">${TT('تسجيل الخروج', 'Sign out')}</button></div>`;
};

let dashMore = false;
const dashA = PAGES.dash.a;
PAGES.dash.a = function () {
  if (dashA) dashA.apply(this, arguments);
  const rows = [...$('#view').querySelectorAll(':scope > :not(.ph)')]; if (rows.length < 3) return;
  rows[1].classList.add('dmain');
  const show = () => rows.forEach((r, i) => { if (i) r.classList.toggle('d-none', dashMore ? i === 1 : i > 1); });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-outline-secondary';
  const label = () => { b.textContent = dashMore ? TT('نظرة عامة', 'Overview') : TT('التفاصيل', 'Details'); };
  b.onclick = () => { dashMore = !dashMore; show(); label(); }; label(); show();
  $('#view .ph').lastElementChild.prepend(b);
};

const mapA = PAGES.map.a;
PAGES.map.a = function () {
  mapA(); MAP.m.on('contextmenu', e => { MY = e.latlng; paintMarks(); mapScan(); toast('success', TT('تم تحديد موقعك يدويًا', 'Location set by hand')); });
  $('#map').insertAdjacentHTML('afterend', `<small class="d-block mt-1">${TT('لو الموقع غير دقيق: اضغط يمين (أو ضغطة طويلة) على مكانك في الخريطة.', 'Location wrong? Right-click (or long-press) your spot on the map.')}</small>`);
};


/* قائمة "المزيد" في الموبايل: Bootstrap يمنع التنقل في الروابط اللي عليها data-bs-dismiss، فننقل يدوياً */
document.addEventListener('click', e => { const a = e.target.closest('#morel a[href^="#/"]'); if (a) { e.preventDefault(); location.hash = a.getAttribute('href'); } });
