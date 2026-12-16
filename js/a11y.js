/* ---------- إمكانية الوصول: أسماء للأزرار والحقول بدون نص، وتنقل بالكيبورد ---------- */
const ICON_LBL = { pen: ['تعديل', 'Edit'], pencil: ['تعديل', 'Edit'], trash: ['حذف', 'Delete'], xmark: ['إغلاق', 'Close'], plus: ['إضافة', 'Add'], chevron: ['فتح/إغلاق', 'Toggle'], 'location-dot': ['الموقع', 'Location'], crosshairs: ['موقعي', 'My location'], 'route': ['الاتجاهات', 'Directions'], 'magnifying-glass': ['بحث', 'Search'], bars: ['القائمة', 'Menu'], rotate: ['تحديث', 'Refresh'], check: ['تم', 'Done'] };
const FIELD_LBL = { ty: ['النوع', 'Type'], cat: ['الفئة', 'Category'], from: ['من', 'From'], to: ['إلى', 'To'], q: ['بحث', 'Search'] };
function a11y() {
  document.querySelectorAll('button:not([aria-label]),a:not([aria-label])').forEach(el => {
    if (el.textContent.trim() || el.title) return; const ic = el.querySelector('i[class*="fa-"]'); if (!ic) return;
    const k = Object.keys(ICON_LBL).find(n => ic.className.includes('fa-' + n)); el.setAttribute('aria-label', k ? ICON_LBL[k][AR() ? 0 : 1] : (el.dataset.act || 'button'));
  });
  document.querySelectorAll('input:not([aria-label]):not([type=hidden]),select:not([aria-label]),textarea:not([aria-label])').forEach(el => {
    if (el.id && document.querySelector(`label[for="${el.id}"]`) || el.closest('label')) return;
    const f = FIELD_LBL[el.dataset.tf]; el.setAttribute('aria-label', el.placeholder || el.title || (f ? f[AR() ? 0 : 1] : el.name || el.dataset.act || 'field'));
  });
  document.querySelectorAll('.leaflet-marker-icon[role=button]:not([aria-label])').forEach(el => el.setAttribute('aria-label', el.title || (AR() ? 'مكان على الخريطة' : 'Map place')));
  document.querySelectorAll('.card-g,.table-responsive,#plist,#mine,.lst').forEach(el => { if (el.scrollHeight > el.clientHeight + 2 && !el.hasAttribute('tabindex')) { el.tabIndex = 0; el.setAttribute('role', 'region'); el.setAttribute('aria-label', (el.querySelector('h2') || {}).textContent || (AR() ? 'قائمة' : 'List')); } });
}
let a11yT; new MutationObserver(() => { clearTimeout(a11yT); a11yT = setTimeout(a11y, 150); }).observe(document.body, { childList: true, subtree: true });
document.documentElement.lang = AR() ? 'ar' : 'en';
