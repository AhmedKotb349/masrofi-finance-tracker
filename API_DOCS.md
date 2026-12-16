# توثيق الـ APIs · Masrofi API Documentation
كل الـ APIs **مجانية وبدون مفتاح**، وتُستدعى من المتصفح مباشرة (CORS). لا يوجد خادم خاص بالمشروع.

## 1) ملخص
| الخدمة | الغرض | الملف | التخزين المؤقت |
|---|---|---|---|
| open.er-api.com | أسعار الصرف الحالية | `js/data.js` `getRates()` | 12 ساعة |
| fawazahmed0/currency-api (jsDelivr) | بديل للأسعار + اتجاه 30 يوماً | `js/data.js` `getRates()` `getTrend()` | 12 ساعة |
| Frankfurter | بديل لاتجاه العملات المدعومة | `js/data.js` | 12 ساعة |
| Photon (Komoot) | بحث الأماكن والاقتراحات + بديل Overpass | `js/data.js` `js/mapx.js` | بدون (بحث مباشر) |
| Overpass API (3 خوادم) | ATM وبنوك وصرافة قريبة | `js/data.js` `placesAround()` | 24 ساعة لكل مربع ~1 كم |
| ipwho.is / geojs.io / ipapi.co | موقع تقريبي عند فشل GPS | `js/mapx.js` | بدون |
| OpenStreetMap Tiles / Esri | صور الخريطة | `js/pages-more.js` | المتصفح |

## 2) أسعار الصرف
**المصدر الأول:** `GET https://open.er-api.com/v6/latest/USD`
- الرد المستخدم: `result` (يجب `success`)، `rates{}`، `time_last_update_unix`.
- يدعم الجنيه المصري `EGP`.

**البديل:** `GET https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json`
- الرد: `date`، و`usd{ كود_العملة_صغير: سعر }`.

**المنطق:** `getRates(force)` يعيد المحفوظ لو عمره أقل من 12 ساعة، وإلا يجرب المصدر الأول ثم الثاني، وإن فشل الكل يعيد آخر نسخة محفوظة. السعر يتغير مرة يومياً عند المزود، لذلك وقت المزود ثابت ووقت "آخر فحص" هو اللي بيتحدث.

## 3) اتجاه العملات (30 يوماً)
`GET https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@{YYYY-MM-DD}/v1/currencies/usd.json` لكل يوم بفاصل 3 أيام، ثم تُحسب النسبة `usd[to] / usd[from]`. لو أقل من 3 نقاط يُستخدم Frankfurter:
`GET https://api.frankfurter.app/{from}..{to}?from=..&to=..` (لا يدعم EGP).

## 4) بحث الأماكن (Photon)
`GET https://photon.komoot.io/api/?q={نص}&limit={n}&lat={مركز الخريطة}&lon={...}`
- `lat/lon` تفضّل النتائج الأقرب لمكان الخريطة.
- الرد (GeoJSON): `features[].geometry.coordinates = [lon, lat]` و`properties{ name, street, district, city, state, country, osm_value }`.
- الاستخدام: اقتراحات أثناء الكتابة (بعد حرفين وتأخير 280ms، 6 نتائج) وقائمة النتائج (20) عند Enter.

**بديل Overpass:** `GET https://photon.komoot.io/reverse?lat=..&lon=..&radius={كم}&limit=20&osm_tag=amenity:atm` (وكذلك `amenity:bank` و`amenity:bureau_de_change`).

## 5) الأماكن القريبة (Overpass)
`GET {server}/api/interpreter?data={استعلام Overpass QL}` على 3 خوادم بالتوازي (`overpass-api.de` و`overpass.kumi.systems` و`overpass.private.coffee`)، ويُؤخذ أول رد ناجح (`Promise.any`).
- الاستعلام: `amenity=atm|bank|bureau_de_change` حول `(lat,lng)` بنصف قطر بالمتر.
- المخرجات: `{ k: atm|bank|exchange, lat, lng, name }`.
- لو فشلت الخوادم الثلاثة يُستخدم Photon، وإن فشل يظهر رابط Google Maps.

## 6) الموقع الحالي
1. **Geolocation API** (المتصفح): دقة عالية ثم أقل. **تعمل على https أو localhost فقط.**
2. عند الفشل: `GET https://ipwho.is/` ثم `https://get.geojs.io/v1/ip/geo.json` ثم `https://ipapi.co/json/` (موقع مدينة تقريبي).
3. يدوياً: ضغط يمين (أو ضغطة طويلة) على الخريطة.

## 7) صور الخريطة
- عبر https: `https://tile.openstreetmap.org/{z}/{x}/{y}.png` (© OpenStreetMap contributors).
- عند فتح الملف مباشرة (`file://`): `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}` (Tiles © Esri)، لأن OpenStreetMap يشترط Referer.

## 8) واجهات المتصفح المستخدمة
`localStorage` (كل البيانات)، `Service Worker` + `Web App Manifest` (التثبيت وأوفلاين)، `Notifications` (تنبيه الفواتير)، `Permissions` (معرفة إذن الموقع)، `Geolocation`.

## 9) مكتبات CDN
Leaflet 1.9.4 · Chart.js 4.4.1 · SweetAlert2 11.10.7 (jsDelivr). Bootstrap وFont Awesome محليان داخل المشروع.

## 10) طبقة الطلبات في الكود
- `jget(url, timeout)`: `fetch` مع مهلة وإلغاء، ويرمي خطأ لو الرد غير ناجح.
- `cget(key, ttl)` / `cset(key, value)`: تخزين مؤقت في `localStorage` بوقت صلاحية.
- زر **مسح الكاش** في الإعدادات يحذف المخزن.

## 11) الحدود والمعالجة
- الخوادم المجانية العامة لها حدود استخدام عادلة، فالمشروع يخزّن الردود ويؤخر طلبات البحث ويجرّب بدائل.
- أي فشل لا يكسر الصفحة: تظهر رسالة، ويُستخدم آخر مخزن أو مصدر بديل.
- لا توجد مفاتيح في الكود، فلا شيء سري يُرفع على GitHub.
