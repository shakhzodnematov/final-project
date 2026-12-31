# Kodni tushuntirish bo'yicha qo'llanma

## Bir gapda

HTML sahifani ko'rsatadi, brauzerdagi JavaScript ma'lumot so'raydi, Node.js bazaga kiradi, PostgreSQL saqlaydi.

## Bitta amal boshidan oxirigacha: student kursga yoziladi

1. `public/student/courses.html` ochiladi, uning fayli `public/js/student-courses.js`.
2. Fayl `api('student-courses')` bilan serverdan kurslarni so'raydi.
3. `routes/student.js` ichida `router.get('/student-courses', ...)` ishlaydi. `requireRole('student')` kim kirganini tekshiradi.
4. `all('SELECT ...')` bazadan qatorlarni oladi, `res.json()` ularni brauzerga yuboradi.
5. Student "Join"ni bosadi, brauzer `action=join` va `course_id`ni yuboradi.
6. `router.post('/student-courses', ...)` `INSERT INTO enrollments` bajaradi va xabar qaytaradi.
7. Sahifa ro'yxatni qayta yuklab, xabarni ko'rsatadi.

**GET** ma'lumot so'raydi, **POST** ma'lumot saqlaydi. Hamma sahifa shu tartibda ishlaydi.

## Kim nimani biladi

| A'zo | Fayllar |
| --- | --- |
| Yusuf | `server.js`, `db.js`, `config.js`, `routes/`, `lib/`, `database/` |
| Abdukholik | `public/index.html`, `login.html`, `password.html`, `admin/`, `js/home.js`, `js/login.js`, `js/password.js`, `js/admin-*.js` |
| Shohzodjon | `public/student/`, `lecturer/`, `notifications.html`, `js/student-*.js`, `js/lecturer-*.js`, `js/notifications.js` |
| Najmiddin | `public/css/style.css`, `public/images/`, dizayn maketi |

`public/js/common.js`, `layout.js` va `forms.js` umumiy. Ularni frontend qiladigan ikkala a'zo ham bilishi kerak.

## Yusuf uchun: backend tartibi

O'qish ketma-ketligi: `server.js`, `db.js`, `lib/http.js`, keyin `routes/student.js`.

| Funksiya | Vazifasi |
| --- | --- |
| `query(sql, values)` | SQL bajaradi |
| `all(sql, values)`, `one(sql, values)` | Hamma qatorni yoki bitta qatorni qaytaradi |
| `transaction(work)` | Bir nechta so'rov: hammasi saqlanadi yoki hech biri |
| `requireRole('student')` | Boshqa roldagilarni to'xtatadi |
| `input(req, 'title')` | Formadan qiymat oladi |
| `throw new Fail(422, 'xabar')` | To'xtaydi, xabar foydalanuvchiga chiqadi |

`async` va `await`: baza javobini kutamiz, shu paytda server boshqa odamlarga ham javob beraveradi.

## Ustoz so'rashi mumkin bo'lgan savollar

**`$1` nima?** Qiymat uchun joy. SQL matni va qiymat alohida boradi, shuning uchun SQL injection bo'lmaydi.

**Parol qanday saqlanadi?** `scrypt` hash qilinadi. Bazada parolning o'zi yo'q, uni qayta o'qib bo'lmaydi.

**Server login qilganimni qayerdan biladi?** Session orqali. Brauzerda faqat tasodifiy raqamli cookie turadi, kimligi serverda saqlanadi.

**Nega tekshiruv ikki joyda?** Brauzerdagi tez xabar beradi, lekin uni chetlab o'tish mumkin. Server hammasini qayta tekshiradi.

**Bir xil mavzu qanday to'xtatiladi?** `topicKey()` nomdan "app", "my" kabi so'zlarni olib tashlaydi. Natija `title_key` ustunida, u UNIQUE.

**Express, pg, express-session, multer nima?** Manzillarni boshqarish, PostgreSQL'ga ulanish, loginni eslab qolish va fayl qabul qilish uchun tayyor paketlar.

## Kichik o'zgartirish so'ralsa

- Rang: `public/css/style.css` boshidagi `--blue`.
- Yangi programma: `config.js`, `programs`.
- Fayl hajmi chegarasi: `config.js`, `maxUploadMb`.
- Backend fayli o'zgarsa, serverni `Ctrl + C` bilan to'xtatib, `npm start` bilan qayta yoqish kerak.
