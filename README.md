<div dir="rtl">

# وب‌سایت شخصی سید حسین جلیلی حسن کیاده

من مهندس ارشد نرم‌افزار و مدیر فنی پروژه‌ام. در بخش [پروژه‌ها](https://hosseinjalili.com/projects/) توضیح داده‌ام که در هر تیم چه مسئولیتی داشتم و چه بخش‌هایی را پیاده‌سازی کردم. دو نمونه از کارهایم [بازطراحی رابط کاربری BPMS پرگار](https://hosseinjalili.com/projects/pargar-bpms/) و [ساخت بازی واژه‌باز](https://hosseinjalili.com/projects/vajehbaz/) هستند.

[رزومه](https://hosseinjalili.com/resume/) · [نوشته‌ها](https://hosseinjalili.com/posts/) · [دربارهٔ من](https://hosseinjalili.com/about/) · [نسخهٔ انگلیسی](https://hosseinjalili.com/en/)

## ساختار سایت

سایت را با React و Vite ساخته‌ام. هنگام ساخت، برای هر صفحه نسخهٔ HTML فارسی و انگلیسی تولید می‌شود. تاریخ‌ها در نسخهٔ فارسی شمسی و در نسخهٔ انگلیسی میلادی‌اند. چاپ مستقیم رزومه و فایل PDF از یک قالب دوصفحه‌ای استفاده می‌کنند.

- اطلاعات پروژه‌ها در [portfolio.json](content/portfolio.json) و نوشته‌ها در [journal.json](content/journal.json) نگهداری می‌شوند.
- کد رابط کاربری در [src](src/) و اسکریپت‌های ساخت صفحات، رزومه و تصاویر اشتراک‌گذاری در [scripts](scripts/) قرار دارند.

## اجرای محلی

برای اجرای پروژه با Node.js 24، در ریشهٔ مخزن این دستورها را اجرا کنید.

</div>

```sh
npm ci
npm run dev
```

<div dir="rtl">

برای ساخت خروجی نهایی در پوشهٔ `dist` و پیش‌نمایش آن، از این دو دستور استفاده کنید.

</div>

```sh
npm run build
npm run preview
```

<div dir="rtl">

## انتشار

هر دو دامنه از یک منبع به‌روزرسانی می‌شوند. پس از تغییر شاخهٔ `master`، [GitHub Actions](.github/workflows/) سایت را برای [hosseinjalili.com](https://hosseinjalili.com/) روی GitHub Pages منتشر می‌کند و خروجی [hosseinjalili.ir](https://hosseinjalili.ir/) را در شاخهٔ `plesk-ir` قرار می‌دهد. پلسک با دریافت وب‌هوک، نسخهٔ جدید را از این شاخه می‌گیرد.

</div>
