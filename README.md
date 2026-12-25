
# EduCup — turnir boshqaruvi

O'quv markazlari uchun futbol turnirlarini (pley-off tizimida) boshqarish ilovasi. Jamoalar kiritiladi, qura tashlanadi, natijalar maydon chetida telefondan yoziladi, jadval, statistika va Telegram uchun e'lonlar o'zi tayyorlanadi.

## Texnologiyalar
- React 19, Vite, TypeScript
- Tailwind CSS 4 (`@tailwindcss/vite`), Archivo shrifti (`@fontsource-variable/archivo`, internetsiz ham ishlaydi)
- Zustand (`persist`) — ma'lumotlar brauzerning localStorage'ida, kalit: `educup-storage`
- html-to-image — Telegram uchun rasm (post 4:5, story 9:16)

## Bo'limlar
- **Bosh sahifa** (`#/`) — taqdimot, har bo'lim o'yin kunining bir buyumi uslubida: kechki stadion (chiroqlar, maydon, tepiladigan to'p), TV tablo (namuna turnir gol-ma-gol), murabbiy doskasi (scroll bilan chiziladigan reja), maydon cheti va planshet-papka, Telegram kanal, hakam kartochkalari, sport gazetasi (savollar), darvozaga gol, stadion o'rindiqlari. `prefers-reduced-motion` yoqilsa animatsiyalar o'chadi. Kod: `src/components/landing/`. Ilova `#/turnir` dan boshlanadi.
- **Turnir** — "Turnir yo'li": 4 qadam (Jamoalar, Qura, O'yinlar, Chempion), hozirgi qadam va bitta asosiy tugma; to'purarlar; zaxira nusxa, Excel, turnirni o'chirish.
- **Jamoalar** — 16 tagacha jamoa, tarkib va sardor, jamoa nomini o'zgartirish, o'yinchilar ro'yxatini birdan joylash. Sinov uchun namuna jamoalar.
- **O'yinlar** — qura marosimi; telefonda o'yinlar ro'yxati, kompyuterda pley-off jadvali; natija kiritish: jamoa ostidagi "+ Gol" va o'yinchini bosish, pas va daqiqa ixtiyoriy, kartochkalar, penalti.
- **Statistika** — o'yinchilar va jamoalar reytingi.
- **Ulashish** — Telegram uchun rasm (post/story) va matnli e'lonlar.
- **Ekranga chiqarish** (`#/screen`) — proyektor yoki televizor uchun katta ko'rinish. Boshqa tabda kiritilgan natijalar o'zi yangilanadi.

## Turnir qoidalari
1. **Qura**: jamoalar bittalab tortiladi va qaysi tartibda chiqsa, jadvalga aynan shunday tushadi.
2. **O'yinsiz o'tish**: jamoalar soni 2, 4, 8, 16 ga teng bo'lmasa, jadval keyingi darajagacha to'ldiriladi. Ortiqcha joylar faqat birinchi bosqichda bo'ladi, shuning uchun hech bir jamoa ikki marta o'ynamasdan o'tib ketmaydi.
3. **Hisob** kiritilgan gollardan hisoblanadi. Durangda penalti g'olibi tanlanmasa, natija saqlanmaydi.
4. **Keyingi bosqich** bosqichdagi hamma o'yin tugagach tuziladi. G'olib o'zgaradigan tuzatish kiritilsa, keyingi bosqichlar o'chiriladi va qayta tuziladi. G'olib o'zgarmasa, hech narsa o'chmaydi.
5. **Statistika** o'yinchini jamoa va ism bo'yicha ajratadi, shuning uchun turli jamoalardagi bir xil ismli o'yinchilar aralashib ketmaydi.

## Ishga tushirish
```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Eski ma'lumotlar
Oldingi versiyada saqlangan turnirlar (va eski zaxira fayllar) ochilganda avtomatik yangi formatga o'tkaziladi.
