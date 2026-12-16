/* ---------- strings: [Arabic, English] ---------- */
const T = {
  about: ['عن التطبيق', 'About'], action: ['إجراء', 'Action'], add: ['إضافة', 'Add'], addBud: ['إضافة ميزانية', 'Add budget'], addFunds: ['إضافة مبلغ', 'Add funds'], addGoal: ['هدف جديد', 'New goal'], addTx: ['إضافة معاملة', 'Add transaction'],
  allClear: ['كل شيء تمام، لا توجد إجراءات مطلوبة', 'All clear — nothing needs you right now'], allFree: ['كل الخدمات مجانية وبدون مفاتيح', 'all free, no API keys'], amount: ['المبلغ', 'Amount'], amtReq: ['أدخل مبلغاً أكبر من صفر', 'Enter an amount above zero'],
  apis: ['الخدمات', 'Services'], appSec: ['التطبيق', 'App'], appearance: ['المظهر', 'Appearance'], auto: ['تلقائية', 'Auto'], autoRec: ['تلقائي', 'Automatic'], backup: ['نسخة احتياطية', 'Backup'], badFile: ['الملف غير صالح', 'Invalid file'],
  balance: ['الرصيد الصافي', 'Net balance'], baseCur: ['العملة الأساسية', 'Base currency'], baseNote: ['المعاملات القديمة تحتفظ بقيمتها وقت تسجيلها.', 'Past entries keep the value they had when recorded.'], behind: ['متأخر', 'Behind'], bills: ['الفواتير', 'Bills'],
  byCat: ['المصروفات حسب الفئة', 'Spending by category'], cancel: ['إلغاء', 'Cancel'], catTable: ['تفصيل الفئات', 'Category detail'], category: ['الفئة', 'Category'], cats: ['الفئات', 'Categories'], chPin: ['تغيير الرمز', 'Change PIN'],
  clearDone: ['مسح المنتهية', 'Clear completed'], close: ['إغلاق', 'Close'], cmdPh: ['ابحث عن صفحة أو إجراء أو معاملة…', 'Search pages, actions, transactions…'], color: ['اللون', 'Color'], confirmPin: ['أكّد الرمز', 'Confirm PIN'], continue: ['متابعة', 'Continue'],
  converter: ['محوّل العملات', 'Converter'], create: ['ابدأ', 'Get started'], curSub: ['أسعار الصرف المجانية واتجاه آخر 30 يوماً', 'Free exchange rates and a 30-day trend'], currency: ['العملة', 'Currency'], dark: ['داكن', 'Dark'],
  dashSub: ['نظرة سريعة على فلوسك النهاردة', 'Your money at a glance'], data: ['البيانات', 'Data'], date: ['التاريخ', 'Date'], dateReq: ['اختر التاريخ', 'Pick a date'], deadline: ['الموعد النهائي', 'Deadline'], del: ['حذف', 'Delete'],
  delAsk: ['متأكد من الحذف؟', 'Delete this?'], delCat: ['المعاملات المرتبطة ستظهر تحت "أخرى".', 'Linked entries will show under “Other”.'], delTx: ['لن يمكن التراجع.', 'This cannot be undone.'], demoAsk: ['سيتم استبدال بياناتك الحالية ببيانات تجريبية.', 'Your current data will be replaced with sample data.'],
  demoOk: ['تم تحميل البيانات التجريبية', 'Sample data loaded'], directions: ['الاتجاهات', 'Directions'], dock: ['تثبيت لوحة المهام بجانب الصفحة (شاشات كبيرة)', 'Dock the tasks panel beside the page (large screens)'], done: ['تم', 'Done'], due: ['الموعد', 'Due'],
  dueToday: ['اليوم', 'Due today'], edit: ['تعديل', 'Edit'], editBud: ['تعديل الميزانية', 'Edit budget'], editCat: ['تعديل الفئة', 'Edit category'], editGoal: ['تعديل الهدف', 'Edit goal'], editTask: ['تعديل المهمة', 'Edit task'], editTx: ['تعديل المعاملة', 'Edit transaction'],
  emptyDash: ['ابدأ بتسجيل أول معاملة أو جرّب بيانات تجريبية.', 'Record your first transaction or try sample data.'], enterPin: ['أدخل الرمز', 'Enter your PIN'], entries: ['معاملة', 'entries'], expM: ['مصروفات الشهر', 'Spent this month'],
  expand: ['توسيع القائمة', 'Expand menu'], expense: ['مصروف', 'Expense'], exportCsv: ['تصدير CSV', 'Export CSV'], fAct: ['النشطة', 'Active'], fAll: ['الكل', 'All'], fAllPri: ['كل الأولويات', 'All priorities'], fAllSrc: ['كل المصادر', 'All sources'], fDone: ['المنتهية', 'Done'],
  fillReq: ['املأ الحقول المطلوبة', 'Fill in the required fields'], forgotPin: ['نسيت الرمز؟ (يمسح البيانات)', 'Forgot PIN? (erases data)'], found: ['مكان', 'places'], freq: ['التكرار', 'Repeat'], from: ['من', 'From'], ga: ['مساء الخير', 'Good afternoon'], ge: ['مساء النور', 'Good evening'],
  geoDenied: ['لم يُسمح بالوصول للموقع', 'Location permission denied'], glass: ['الوضع الزجاجي', 'Glass effect'], gm: ['صباح الخير', 'Good morning'], goalDue: ['اقترب موعد الهدف', 'Goal deadline'], goalsSub: ['حدّد الهدف وتابع تقدّمك وموعد وصولك المتوقع', 'Set a target and track your pace'],
  goto: ['انتقال', 'Go to'], hi: ['عالية', 'High'], httpsNote: ['التثبيت والموقع والإشعارات تحتاج https أو localhost.', 'Install, location and notifications need https or localhost.'], icon: ['الأيقونة', 'Icon'], inDays: ['بعد {n} يوم', 'in {n} days'],
  incAuto: ['تم تسجيل {n} دخل متكرر تلقائياً', '{n} recurring income entries recorded'], incM: ['دخل الشهر', 'Income this month'], incNote: ['الدخل المتكرر يُسجَّل تلقائياً عند فتح التطبيق بعد موعده.', 'Recurring income is recorded automatically when you open the app after its date.'], income: ['دخل', 'Income'],
  install: ['تثبيت التطبيق', 'Install app'], installHow: ['من قائمة المتصفح اختر "إضافة إلى الشاشة الرئيسية".', 'Use your browser menu → “Add to Home screen”.'], lang: ['اللغة', 'Language'], last6: ['آخر 6 شهور', 'Last 6 months'], lastEntry: ['آخر تسجيل', 'Last entry'],
  late: ['متأخرة', 'Late'], left: ['متبقي', 'left'], libs: ['المكتبات', 'Libraries'], light: ['فاتح', 'Light'], lo: ['منخفضة', 'Low'], loadDemo: ['تحميل بيانات تجريبية', 'Load sample data'], loading: ['جارٍ التحميل…', 'Loading…'],
  localNote: ['بياناتك تُحفظ في متصفحك فقط.', 'Your data stays in this browser only.'], lock: ['قفل / خروج', 'Lock / sign out'], logReminder: ['سجّل مصروفاتك الأخيرة', 'Log your recent spending'], mapHint: ['قرّب الخريطة (zoom 13+) ثم اضغط "ابحث في المنطقة"', 'Zoom in (13+) and press “Scan this area”'],
  mapSearch: ['ابحث عن عنوان أو منطقة…', 'Search an address or area…'], mapSub: ['أقرب ماكينات ATM وبنوك ومحلات صرافة', 'Nearest ATMs, banks and exchange shops'], mapWhy: ['فايدة الخريطة:', 'Why a map?'],
  mapWhyTxt: ['تلاقي أقرب ATM أو بنك أو صرافة لسحب الكاش أو تحويل العملة، وتحفظ أماكنك المفضلة (فرع بنكك مثلاً) وتفتح الاتجاهات.', 'Find the closest ATM, bank or exchange shop for cash or currency, save your favorite spots (e.g. your bank branch) and open directions.'],
  markPaid: ['تم السداد', 'Mark paid'], md: ['متوسطة', 'Medium'], mine: ['مهامي', 'Mine'], mode: ['الوضع', 'Mode'], money: ['المال', 'Money'], monthLimit: ['الحد الشهري', 'Monthly limit'], more: ['المزيد', 'More'], myLoc: ['موقعي', 'My location'],
  myPlaces: ['أماكني المحفوظة', 'My saved places'], myTasks: ['مهامي', 'My tasks'], name: ['الاسم', 'Name'], nameReq: ['اكتب اسمك', 'Enter your name'], nav_dash: ['الرئيسية', 'Dashboard'], nav_transactions: ['المعاملات', 'Transactions'], nav_budgets: ['الميزانيات', 'Budgets'],
  nav_goals: ['الأهداف', 'Goals'], nav_recurring: ['المتكرر', 'Recurring'], nav_reports: ['التقارير', 'Reports'], nav_currency: ['العملات', 'Currency'], nav_map: ['الأماكن', 'Nearby'], nav_settings: ['الإعدادات', 'Settings'],
  nearBudget: ['اقتربت من الحد', 'Near limit'], nearest: ['الأقرب', 'Nearest'], needAct: ['تحتاج إجراءً منك', 'Needs your action'], net: ['الصافي', 'Net'], netFail: ['تعذّر الاتصال بالخدمة المجانية', 'Could not reach the free service'], netM: ['صافي هذا الشهر', 'Net this month'],
  newCat: ['فئة جديدة', 'New category'], newTask: ['مهمة جديدة', 'New task'], next: ['القادم', 'Next'], noBills: ['لا توجد فواتير متكررة', 'No recurring bills'], noBud: ['لا توجد ميزانيات بعد', 'No budgets yet'], noGeo: ['المتصفح لا يدعم تحديد الموقع', 'Geolocation not supported'],
  noGoals: ['لا توجد أهداف بعد', 'No goals yet'], noHist: ['لا يوجد سجل كافٍ للاقتراح', 'Not enough history to suggest'], noInc: ['لا يوجد دخل متكرر', 'No recurring income'], noNotif: ['الإشعارات غير مدعومة', 'Notifications not supported'],
  noPace: ['أضف مبلغاً لحساب الموعد', 'Add funds to estimate'], noPlaces: ['احفظ مكاناً من نافذة العلامة على الخريطة', 'Save a place from a map marker popup'], noResults: ['لا نتائج', 'No results'], noTasks: ['لا مهام هنا', 'No tasks here'], noTx: ['لا توجد معاملات', 'No transactions'],
  note: ['ملاحظة', 'Note'], notif: ['تفعيل الإشعارات', 'Enable notifications'], notifNo: ['لم يتم السماح', 'Permission not granted'], notifOk: ['تم تفعيل الإشعارات', 'Notifications on'], ok: ['موافق', 'OK'], onTrack: ['في الموعد', 'On track'], open: ['فتح', 'Open'],
  over: ['تجاوز', 'Over by'], overBudget: ['تجاوزت الميزانية', 'Over budget'], overdueBy: ['متأخر {n} يوم', '{n} days late'], paidOk: ['تم تسجيل السداد', 'Payment recorded'], palette: ['الألوان', 'Colors'], payBill: ['سدّد', 'Pay'],
  pinMismatch: ['الرمزان غير متطابقين', 'PINs do not match'], pinNote: ['قفل خصوصية على هذا الجهاز، وليس تشفيراً للبيانات.', 'A privacy lock on this device, not data encryption.'], print: ['طباعة / PDF', 'Print / PDF'], priority: ['الأولوية', 'Priority'],
  rChecked: ['آخر فحص', 'Checked'], rDate: ['تاريخ أسعار المزوّد', 'Provider data date'], rFail: ['تعذّر تحديث الأسعار، نعرض آخر نسخة محفوظة', 'Could not update rates — showing the last saved copy'], rOffline: ['أسعار تقديرية (غير متصل)', 'Estimated rates (offline)'], rOk: ['تم فحص الأسعار', 'Rates checked'],
  rWhy: ['المزوّدون المجانيون ينشرون تحديثاً واحداً يومياً (قرب منتصف الليل UTC). لذلك يظهر وقت المزوّد ثابتاً، أما "آخر فحص" فهو وقت جلب التطبيق لها.', 'Free providers publish one update per day (around midnight UTC), so the provider time stays fixed. “Checked” is when this app last fetched them.'],
  reached: ['تم تحقيق الهدف', 'Goal reached'], recInc: ['الدخل المتكرر', 'Recurring income'], recNow: ['سجّل الآن', 'Record now'], recSub: ['فواتير تتكرر ودخل يُسجَّل تلقائياً', 'Repeating bills and auto-recorded income'], recent: ['آخر المعاملات', 'Recent transactions'], refresh: ['تحديث', 'Refresh'],
  resetAsk: ['مسح كل البيانات؟', 'Erase everything?'], resetTxt: ['سيتم حذف الملف الشخصي والبيانات من هذا المتصفح.', 'Your profile and data will be deleted from this browser.'], restore: ['استعادة', 'Restore'], rmPin: ['إزالة الرمز', 'Remove PIN'],
  samePair: ['اختر عملتين مختلفتين', 'Pick two different currencies'], save: ['حفظ', 'Save'], saveFail: ['تعذّر الحفظ (المساحة ممتلئة؟)', 'Could not save (storage full?)'], savePlace: ['احفظ المكان', 'Save place'], saveRate: ['نسبة الادخار', 'Savings rate'], saved: ['تم الحفظ', 'Saved'],
  scan: ['ابحث في المنطقة', 'Scan this area'], scanFirst: ['اضغط "ابحث في المنطقة" لعرض الأقرب', 'Press “Scan this area” to list the nearest'], search: ['بحث سريع…', 'Quick search…'], searchTx: ['ابحث في الملاحظات والفئات', 'Search notes & categories'], security: ['الأمان', 'Security'],
  seeAll: ['عرض الكل', 'See all'], setPin: ['إنشاء رمز PIN', 'Set a PIN'], src: ['المصدر', 'Source'], suggest: ['اقتراح من السجل', 'Suggest from history'], suggestAsk: ['هنقترح حدوداً من متوسط آخر 3 شهور +10%.', 'Limits will be set from your last 3 months’ average +10%.'],
  tAuto: ['تلقائية', 'Auto'], tLate: ['متأخرة', 'Overdue'], tOpen: ['مفتوحة', 'Open'], table: ['الأسعار', 'Rates'], tagline: ['عينٌ على كل جنيه', 'An eye on every pound'], target: ['المبلغ المستهدف', 'Target'], taskTitle: ['عنوان المهمة', 'Task title'], titleReq: ['اكتب عنواناً', 'Enter a title'],
  to: ['إلى', 'To'], topExp: ['أكبر المصروفات', 'Biggest expenses'], totalBud: ['إجمالي الميزانيات', 'Total budgets'], trFail: ['تعذّر تحميل الاتجاه', 'Could not load the trend'], trend: ['اتجاه 30 يوماً', '30-day trend'], type: ['النوع', 'Type'], usePin: ['حماية بقفل PIN من 6 أرقام', 'Protect with a 6-digit PIN'],
  vsPrev: ['عن الشهر السابق', 'vs last month'], welcome: ['أهلاً بك في مصروفي', 'Welcome to Masrofi'], welcomeBack: ['أهلاً بعودتك', 'Welcome back'], wipe: ['مسح كل المعاملات', 'Erase all data'], wipeTxt: ['هتتحذف المعاملات والميزانيات والأهداف والمهام.', 'Transactions, budgets, goals and tasks will be deleted.'],
  withDemo: ['ابدأ ببيانات تجريبية', 'Start with sample data'], wrongPin: ['الرمز غير صحيح', 'Wrong PIN'], youHere: ['أنت هنا', 'You are here'], yourName: ['اسمك', 'Your name'], zoomIn: ['قرّب الخريطة أكثر (zoom 13+)', 'Zoom in further (13+)'],
  addBill: ['فاتورة جديدة', 'New bill'], editBill: ['تعديل الفاتورة', 'Edit bill'], addInc: ['دخل متكرر جديد', 'New recurring income'], editInc: ['تعديل الدخل', 'Edit income'], fW: ['أسبوعي', 'Weekly'], fM: ['شهري', 'Monthly'], fY: ['سنوي', 'Yearly'],
  k_atm: ['ماكينة ATM', 'ATM'], k_bank: ['بنك', 'Bank'], k_exchange: ['صرافة', 'Exchange'], th_azure: ['أزرق سماوي', 'Azure'], th_royal: ['ملكي وذهبي', 'Royal gold'], th_aqua: ['أكوا', 'Aqua'], th_indigo: ['نيلي', 'Indigo'], th_sky: ['سماء فاتحة', 'Sky'], th_sunset: ['غروب', 'Sunset'],
  safeToday: ['متاح للصرف اليوم', 'Safe to spend today'], safeNote: ['المتبقي من الميزانية ÷ الأيام المتبقية', 'Budget left ÷ days left'], last7: ['آخر 7 أيام', 'Last 7 days'], showTimer: ['إظهار مؤقت الجلسة', 'Show session timer'], today: ['اليوم', 'Today'], yesterday: ['أمس', 'Yesterday'],
  ipLoc: ['موقع تقريبي من الشبكة — اسمح للمتصفح بالموقع لدقة أعلى', 'Approximate location from your network — allow browser location for precision'], geoFail: ['تعذّر تحديد موقعك', 'Could not determine your location'], geoUnavail: ['خدمة الموقع مغلقة على جهازك', 'Location services are off on your device'], geoTimeout: ['انتهت مهلة تحديد الموقع', 'Location request timed out'],
  geoHelp: ['فعّل الموقع للمتصفح من إعدادات الموقع (القفل بجوار العنوان)، وافتح التطبيق عبر https أو localhost وليس كملف مباشرة.', 'Allow location for this site (lock icon by the address bar) and open the app via https or localhost, not as a plain file.'],
  sample: ['نموذج', 'Sample'], sampleNote: ['أماكن نموذجية تقريبية في الإسكندرية — احذفها أو أضف أماكنك.', 'Approximate sample places in Alexandria — delete them or add your own.'], ovFail: ['خدمة الخرائط المجانية مشغولة، جرّب بعد قليل', 'The free map service is busy — try again shortly'], cacheNote: ['البيانات المجانية تُجلب مرة عند فتح التطبيق وتُحفظ على جهازك.', 'Free API data is fetched once when the app opens and kept on your device.'], clearCache: ['مسح الكاش', 'Clear cache'], cacheCleared: ['تم مسح الكاش', 'Cache cleared'],
  filter: ['تصفية', 'Filter'], reportsSub: ['', '']
};
/* Masrofi · مصروفي — single-file app logic (bootstrapped by index.html). Sections: core · data · api · shell · pages · init */
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const KEY = 'masrofi.v3';
const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => iso();
const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const diffDays = (a, b) => Math.round((new Date(a + 'T00:00:00') - new Date(b + 'T00:00:00')) / 864e5);
const monthOf = s => s.slice(0, 7);
function addFreq(s, f) {
  const d = new Date(s + 'T00:00:00');
  if (f === 'w') d.setDate(d.getDate() + 7);
  else if (f === 'y') d.setFullYear(d.getFullYear() + 1);
  else { const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + 1); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); }
  return iso(d);
}

/* ---------- state ---------- */
const CURRENCIES = ['EGP', 'USD', 'EUR', 'GBP', 'SAR', 'AED', 'KWD', 'QAR'];
const FALLBACK = { USD: 1, EGP: 50, EUR: .92, GBP: .79, SAR: 3.75, AED: 3.6725, KWD: .307, QAR: 3.64 };
const DEF = { v: 2, profile: null, pref: { lang: 'ar', theme: 'azure', mode: 'light', glass: true, cur: 'EGP', dock: true, timer: true }, tx: [], budgets: {}, goals: [], bills: [], inc: [], tasks: [], done: {}, cats: [], catOv: {}, rates: null, places: [], tp: { st: 'act', pri: 'all', src: 'all' } };
let S = (() => { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 2) return Object.assign(structuredClone(DEF), x); } catch (e) { } return structuredClone(DEF); })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('error', t('saveFail')); } };
const LANG = () => S.pref.lang, AR = () => LANG() === 'ar';
const LOC = () => AR() ? 'ar-EG-u-nu-latn' : 'en-US';
const nf = (n, d = 0) => new Intl.NumberFormat(LOC(), { minimumFractionDigits: d, maximumFractionDigits: d }).format(n || 0);
const money = (n, c) => '\u2066' + nf(n, Math.abs(n) >= 1000 || c === 'EGP' ? 0 : 2) + ' ' + (c || S.pref.cur) + '\u2069';
const dfmt = (s, o = { dateStyle: 'medium' }) => s ? new Intl.DateTimeFormat(LOC(), o).format(typeof s === 'number' ? new Date(s) : new Date(s.length > 10 ? s : s + 'T00:00:00')) : '';
const mname = m => new Intl.DateTimeFormat(LOC(), { month: 'long', year: 'numeric' }).format(new Date(m + '-01T00:00:00'));
const mshort = m => new Intl.DateTimeFormat(LOC(), { month: 'short' }).format(new Date(m + '-01T00:00:00'));
const t = k => { const v = T[k]; return v ? v[AR() ? 0 : 1] : k; };

/* ---------- categories ---------- */
const DC = [
  ['food', 'e', 'مطاعم وقهوة', 'Dining & coffee', 'fa-mug-hot', '#F28C38'], ['groc', 'e', 'بقالة', 'Groceries', 'fa-cart-shopping', '#12A47A'],
  ['trans', 'e', 'مواصلات', 'Transport', 'fa-bus', '#2A7BFF'], ['fuel', 'e', 'وقود', 'Fuel', 'fa-gas-pump', '#6B7A99'],
  ['home', 'e', 'سكن وإيجار', 'Home & rent', 'fa-house', '#5560FF'], ['util', 'e', 'كهرباء ومياه', 'Utilities', 'fa-bolt', '#E8A317'],
  ['net', 'e', 'إنترنت وموبايل', 'Internet & phone', 'fa-wifi', '#0A9BE0'], ['shop', 'e', 'تسوق', 'Shopping', 'fa-bag-shopping', '#B8527A'],
  ['health', 'e', 'صحة', 'Health', 'fa-heart-pulse', '#E5484D'], ['edu', 'e', 'تعليم', 'Education', 'fa-graduation-cap', '#7A5CF0'],
  ['fun', 'e', 'ترفيه', 'Entertainment', 'fa-gamepad', '#D6409F'], ['travel', 'e', 'سفر', 'Travel', 'fa-plane', '#14B8A6'],
  ['gift', 'e', 'هدايا', 'Gifts', 'fa-gift', '#F0B232'], ['oth', 'e', 'أخرى', 'Other', 'fa-ellipsis', '#7C8BA8'],
  ['sal', 'i', 'راتب', 'Salary', 'fa-briefcase', '#12A47A'], ['free', 'i', 'عمل حر', 'Freelance', 'fa-laptop', '#2A7BFF'],
  ['inv', 'i', 'استثمار', 'Investment', 'fa-arrow-trend-up', '#5560FF'], ['igift', 'i', 'هدية', 'Gift received', 'fa-gift', '#F0B232'], ['ioth', 'i', 'دخل آخر', 'Other income', 'fa-piggy-bank', '#7C8BA8']
].map(a => ({ id: a[0], type: a[1], ar: a[2], en: a[3], icon: a[4], color: a[5] }));
const CAT_ICONS = ['fa-mug-hot', 'fa-cart-shopping', 'fa-bus', 'fa-gas-pump', 'fa-house', 'fa-bolt', 'fa-wifi', 'fa-mobile-screen', 'fa-bag-shopping', 'fa-heart-pulse', 'fa-capsules', 'fa-book', 'fa-graduation-cap', 'fa-gamepad', 'fa-film', 'fa-music', 'fa-plane', 'fa-gift', 'fa-briefcase', 'fa-laptop', 'fa-piggy-bank', 'fa-screwdriver-wrench', 'fa-face-smile', 'fa-paw'];
const CAT_COLORS = ['#2A7BFF', '#0A9BE0', '#5560FF', '#14B8A6', '#12A47A', '#F0B232', '#F28C38', '#E5484D', '#D6409F', '#7A5CF0'];
const allCats = () => DC.map(c => Object.assign({}, c, S.catOv[c.id] || {})).concat(S.cats);
const catsOf = ty => allCats().filter(c => c.type === ty);
const cat = id => allCats().find(c => c.id === id) || DC[13];
const cname = c => c[AR() ? 'ar' : 'en'] || c.name || c.ar;

/* ---------- currency ---------- */
const R = () => (S.rates && S.rates.rates) || FALLBACK;
const conv = (a, f, to) => { const r = R(); return (r[f] && r[to]) ? a / r[f] * r[to] : a; };
const txBase = x => x.bc === S.pref.cur ? x.bv : conv(x.amt, x.cur, S.pref.cur);
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
const inM = (m, ty) => S.tx.filter(x => x.type === ty && monthOf(x.date) === m);
const monthTot = (m, ty) => sum(inM(m, ty), txBase);
const balance = () => sum(S.tx, x => x.type === 'i' ? txBase(x) : -txBase(x));
const spentCat = (m, id) => sum(inM(m, 'e').filter(x => x.cat === id), txBase);
const toBaseFrom = (a, c) => conv(a, c, S.pref.cur);
function addTx(o) {
  const x = Object.assign({ id: uid(), type: 'e', amt: 0, cur: S.pref.cur, cat: 'oth', date: today(), note: '' }, o);
  x.bc = S.pref.cur; x.bv = conv(x.amt, x.cur, S.pref.cur); S.tx.push(x); return x;
}

