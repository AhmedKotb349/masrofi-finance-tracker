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
  })();
