/* ---------- boot ---------- */
Object.assign(ACT, {
  pinCancel: (a, e) => { e.preventDefault(); enter(); }
});
(function () {
  applyPref();
  const go = () => { $('#boot').classList.add('hide'); setTimeout(() => $('#boot').remove(), 500); };
  if (S.profile && sessionStorage.getItem('mf.ok')) enter(); else showLogin();
  setTimeout(go, 450);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { });
  // gentle reminder for bills due within a day (only if the person enabled notifications)
  try { if ('Notification' in window && Notification.permission === 'granted' && S.profile) { const k = 'mf.n.' + today(); if (!localStorage.getItem(k)) { const d = S.bills.filter(b => diffDays(b.next, today()) <= 1); if (d.length) { new Notification('Masrofi', { body: d.map(b => b.name).join('، '), icon: 'assets/icon-192.png' }); localStorage.setItem(k, '1'); } } } } catch (e) { }
})();
