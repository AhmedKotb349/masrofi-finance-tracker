/* ---------- بحث تفاعلي في الخريطة (اقتراحات أثناء الكتابة) + موقعي أكثر ثباتاً ---------- */
let SRCH = null, sgT = 0, sgSeq = 0, sgSel = -1, sgList = [];
const lbl = f => { const p = f.properties; return { name: p.name || p.street || '', sub: [p.street && p.name ? p.street : '', p.district, p.city, p.state, p.country].filter(Boolean).join('، '), lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], v: p.osm_value }; };
async function photon(q, n) { const c = MAP.m.getCenter(); return (await jget(`https://photon.komoot.io/api/?limit=${n}&lat=${c.lat}&lon=${c.lng}&q=${encodeURIComponent(q)}`, 9000)).features.map(lbl).filter(x => x.name); }
const kindOf = v => v === 'atm' ? 'atm' : v === 'bureau_de_change' ? 'exchange' : 'bank';
function showHit(h) {
  const m = MAP.m; if (SRCH) SRCH.remove();
  SRCH = L.marker([h.lat, h.lng]).addTo(m).bindPopup(`<b>${esc(h.name)}</b><br>${esc(h.sub)}<br><a href="https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}" target="_blank" rel="noopener">${TT('الاتجاهات', 'Directions')}</a>`).openPopup();
  m.setView([h.lat, h.lng], 16, { animate: false }); mapScan();
}
function closeSg() { const b = $('#sg'); if (b) { b.hidden = true; b.innerHTML = ''; } sgSel = -1; const i = $('#mqv'); if (i) i.setAttribute('aria-expanded', 'false'); }
function drawSg() {
  const b = $('#sg'); if (!b) return; b.hidden = !sgList.length; $('#mqv').setAttribute('aria-expanded', String(!!sgList.length));
  b.innerHTML = sgList.map((h, i) => `<button type="button" role="option" class="sg-i ${i === sgSel ? 'on' : ''}" data-i="${i}" aria-selected="${i === sgSel}"><i class="fa-solid fa-location-dot"></i><span><b>${esc(h.name)}</b><small>${esc(h.sub)}</small></span></button>`).join('');
  b.querySelectorAll('[data-i]').forEach(x => x.onmousedown = e => { e.preventDefault(); pick(+x.dataset.i); });
}
function pick(i) { const h = sgList[i]; if (!h) return; $('#mqv').value = h.name; closeSg(); showHit(h); }
async function showResults(q) {
  const st = $('#plist'); st.innerHTML = `<div class="empty">${t('loading')}</div>`;
  try {
    const r = await photon(q, 20); if (!r.length) return st.innerHTML = `<div class="empty">${t('noResults')}</div>`; sgList = r;
    st.innerHTML = r.map((h, i) => `<div class="dotted mb-2"><span><b>${esc(h.name)}</b><small class="d-block text-secondary">${esc(h.sub)}${MY ? ' · ' + (km(MY, h) < 10 ? km(MY, h).toFixed(1) : Math.round(km(MY, h))) + ' km' : ''}</small></span><span class="d-flex gap-1"><button class="btn btn-sm btn-outline-secondary" data-sg="go" data-i="${i}" aria-label="${TT('اذهب', 'Go')}"><i class="fa-solid fa-location-crosshairs"></i></button><button class="btn btn-sm btn-outline-secondary" data-sg="save" data-i="${i}" aria-label="${TT('حفظ', 'Save')}"><i class="fa-solid fa-bookmark"></i></button></span></div>`).join('');
    st.querySelectorAll('[data-sg]').forEach(b => b.onclick = () => { const h = sgList[b.dataset.i]; if (b.dataset.sg === 'go') showHit(h); else savePlace(h.lat, h.lng, kindOf(h.v), h.name); });
  } catch (e) { st.innerHTML = `<div class="empty">${t('ovFail')}</div>`; }
}
const km = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, dLa = r(b.lat - a.lat), dLo = r(b.lng - a.lng), h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };

const mapAx = PAGES.map.a;
PAGES.map.a = function () {
  mapAx.apply(this, arguments);
  const f = $('#mq'), inp = $('#mqv'); f.classList.add('position-relative'); inp.setAttribute('role', 'combobox'); inp.setAttribute('aria-autocomplete', 'list'); inp.setAttribute('aria-controls', 'sg'); inp.setAttribute('autocomplete', 'off');
  f.insertAdjacentHTML('beforeend', '<div id="sg" class="sg glass" role="listbox" hidden></div>');
  inp.oninput = () => { clearTimeout(sgT); const q = inp.value.trim(); if (q.length < 2) return closeSg(); const my = ++sgSeq; sgT = setTimeout(async () => { try { const r = await photon(q, 6); if (my === sgSeq) { sgList = r; sgSel = -1; drawSg(); } } catch (e) { } }, 280); };
  inp.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!sgList.length) return; e.preventDefault(); sgSel = (sgSel + (e.key === 'ArrowDown' ? 1 : -1) + sgList.length) % sgList.length; drawSg(); } else if (e.key === 'Escape') closeSg(); else if (e.key === 'Enter' && sgSel >= 0) { e.preventDefault(); pick(sgSel); } };
  inp.onblur = () => setTimeout(closeSg, 150);
  f.onsubmit = e => { e.preventDefault(); const q = inp.value.trim(); if (q.length > 1) { closeSg(); showResults(q); } };
  // كان المستخدم قد سمح بالموقع من قبل: حدّده تلقائياً
  if (navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: 'geolocation' }).then(p => { if (p.state === 'granted' && !MY) ACT.locate(); }).catch(() => { });
};

/* موقعي: GPS دقيق ثم أقل دقة، ثم 3 مصادر IP، مع دائرة الدقة */
let ACC = null;
function setMine(lat, lng, acc, precise) {
  MY = { lat, lng }; const m = MAP.m; m.setView([lat, lng], precise ? 16 : 13, { animate: false }); paintMarks();
  if (ACC) ACC.remove(); if (acc) ACC = L.circle([lat, lng], { radius: acc, color: cssv('--p'), weight: 1, fillOpacity: .08 }).addTo(m);
  toast(precise ? 'success' : 'info', precise ? TT(`تم تحديد موقعك (±${Math.round(acc)} م)`, `Located (±${Math.round(acc)} m)`) : t('ipLoc')); mapScan();
}
const gps = o => new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no, o));
async function ipChain() {
  const srcs = [['https://ipwho.is/', j => j.success === false ? null : [j.latitude, j.longitude]], ['https://get.geojs.io/v1/ip/geo.json', j => [+j.latitude, +j.longitude]], ['https://ipapi.co/json/', j => j.error ? null : [j.latitude, j.longitude]]];
  for (const [u, f] of srcs) { try { const p = f(await jget(u, 7000)); if (p && isFinite(p[0]) && isFinite(p[1])) return p; } catch (e) { } }
  return null;
}
ACT.locate = async function () {
  let err = null;
  if (navigator.geolocation) for (const o of [{ enableHighAccuracy: true, timeout: 9000, maximumAge: 0 }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 }]) {
    try { const p = await gps(o); return setMine(p.coords.latitude, p.coords.longitude, p.coords.accuracy, true); } catch (e) { err = e; if (e.code === 1) break; }
  }
  const msg = !err ? t('geoUnavail') : err.code === 1 ? t('geoDenied') : err.code === 2 ? t('geoUnavail') : t('geoTimeout');
  const ip = await ipChain();
  if (ip) { setMine(ip[0], ip[1], 0, false); sw({ icon: 'info', title: msg, text: t('geoHelp') + ' ' + TT('استخدمنا موقعاً تقريبياً. للدقة: اضغط يمين (أو ضغطة طويلة) على مكانك في الخريطة.', 'We used an approximate location. For accuracy, right-click (or long-press) your spot on the map.') }); }
  else sw({ icon: 'error', title: msg, text: t('geoHelp') });
};
