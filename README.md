# Sandikara

Website profil Sandikara — *software house* yang membuat website, aplikasi web, dan aplikasi mobile. Dibangun dengan HTML/CSS/JavaScript murni (tanpa framework) plus proxy serverless untuk asisten Gemini, sehingga `GEMINI_API_KEY` tidak pernah bocor ke browser.

## Teknologi

- **Frontend:** HTML, CSS, JavaScript (ES modules). Animasi memakai GSAP + ScrollTrigger via CDN.
- **Serverless:** Vercel Functions (`api/*.js`).
- **AI:** Google Gemini via `@google/genai` (model `gemini-3.5-flash-lite`).
- **Tooling:** Node.js `>=20`, `vercel` CLI, `node:test` untuk unit test.

## Struktur folder

```
sandikara/
├─ api/
│  ├─ chat.js          # POST /api/chat — validasi riwayat + panggil Gemini
│  └─ consult.js       # POST /api/consult — terima permintaan konsultasi
├─ styles/
│  ├─ tokens.css       # warna, font, spacing, radius, shadow
│  ├─ base.css         # reset ringan, fokus, skip-link, reduced motion
│  ├─ components.css   # tombol, pill, komponen bersama
│  ├─ layout.css       # navbar, footer, CTA
│  ├─ pages/           # gaya per halaman/section
│  │  ├─ home.css      # hero, highlights, FAQ
│  │  ├─ services.css
│  │  ├─ works.css
│  │  ├─ process.css
│  │  └─ about.css
│  ├─ chat.css         # widget chatbot (FAB, bubble, chips, input)
│  └─ responsive.css   # breakpoint 1199px / 1099px / 899px / 640px / 520px / 480px
├─ scripts/
│  ├─ core/
│  │  ├─ config.js     # konten dinamis (kontak, durasi proses, jawaban FAQ)
│  │  └─ main.js       # titik masuk, memanggil semua initializer
│  ├─ components/
│  │  ├─ layout.js     # navbar, footer, dan overlay bersama (modal, chat, FAB)
│  │  ├─ nav.js        # menu navigasi + pill aktif
│  │  ├─ faq.js        # akordeon FAQ
│  │  ├─ modal.js      # modal konsultasi/privasi + submit form
│  │  └─ chatbot.js    # UI chat, riwayat sessionStorage, prefill form
│  └─ effects/
│     └─ animations.js # animasi GSAP (menghormati prefers-reduced-motion)
├─ pages/              # halaman multi-page
│  ├─ layanan.html     # /layanan
│  ├─ karya.html       # /karya
│  ├─ proses.html      # /proses
│  └─ tentang.html     # /tentang (+ #faq)
├─ assets/
│  ├─ brand/           # aset brand di assets/brand/ (logo, icon, mascot SVG) — di-track git
│  │  ├─ sandikara-logo.svg
│  │  ├─ sandikara-logo-reversed.svg
│  │  ├─ sandikara-icon.svg
│  │  └─ sandikara-mascot.svg
│  ├─ favicon.svg
│  └─ apple-touch-icon.png
├─ tools/
│  ├─ check.mjs        # cek file wajib, sintaks, CSS/HTML
│  └─ qa.mjs           # audit aksesibilitas statis (heading, ARIA, landmark)
├─ tests/              # unit test (node:test)
├─ legacy/             # backup prototipe lama (tidak di-track git)
├─ index.html          # / (Beranda)
├─ vercel.json         # clean URLs + rewrite /layanan, /karya, /proses, /tentang
├─ .env.example
└─ package.json
```

## Rute halaman

Situs terdiri dari lima halaman statis. `vercel.json` memakai `cleanUrls` sehingga
`.html` disembunyikan dan rute bersih di-rewrite ke folder `pages/`:

| Rute | Berkas | Isi |
|------|--------|-----|
| `/` | `index.html` | Beranda (hero, highlights, teaser, CTA) |
| `/layanan` | `pages/layanan.html` | Enam layanan |
| `/karya` | `pages/karya.html` | Konsep karya |
| `/proses` | `pages/proses.html` | Empat langkah proses |
| `/tentang` | `pages/tentang.html` | Cerita, nilai, tim, dan `#faq` |

Seluruh halaman memuat stylesheet global yang sama (`styles/tokens.css`,
`base.css`, `components.css`, `layout.css`, `chat.css`, `responsive.css`) dan
satu stylesheet khusus halaman di `styles/pages/`. Navbar, footer, dan overlay
dirender oleh `scripts/components/layout.js` agar tidak diduplikasi di tiap HTML.

## Prasyarat

- Node.js 20 atau lebih baru
- npm
- Akun Google AI Studio untuk membuat API key Gemini: <https://aistudio.google.com/app/apikey>

## Menjalankan secara lokal

```bash
# 1. Pasang dependency
npm install

# 2. Siapkan environment variable
cp .env.example .env
# lalu buka .env dan isi:
# GEMINI_API_KEY=key-anda

# 3. Jalankan dev server serverless
npm run dev
```

`npm run dev` menjalankan `vercel dev`, yang menyajikan situs **dan** endpoint `api/`. Jangan memakai static file server biasa (mis. `python -m http.server`), karena `/api/chat` dan `/api/consult` tidak akan berfungsi.

`.env` **jangan pernah di-commit** (sudah di-ignore). Nilai `GEMINI_API_KEY` hanya dibaca di `api/chat.js` pada sisi server.

## Mengubah konten placeholder

Sebagian besar teks ada di markup tiap halaman (`index.html` dan `pages/*.html`). Konten yang dipakai berulang atau dinamis dipusatkan di `scripts/core/config.js`:

- `config.contacts` — `workingHours`, `email`, `whatsapp`. Elemen dengan atribut `data-config="email"` / `data-config="whatsapp"` / `data-config="workingHours"` akan terisi otomatis (link `mailto:` dan `wa.me` dibuat dari nilai ini).
- `config.processDurations` — daftar durasi tiap langkah proses. Elemen dengan `data-duration="0"`, `data-duration="1"`, dst. mengambil nilai sesuai indeks.
- `config.faqAnswers` — daftar jawaban FAQ, berurutan sesuai urutan item FAQ di `pages/tentang.html`.

Setelah mengubah `scripts/core/config.js`, cukup reload halaman (tidak perlu build step).

## Skrip

| Perintah | Fungsi |
|----------|--------|
| `npm run dev` | Menjalankan situs + API via `vercel dev`. |
| `npm run check` | Cek file wajib (termasuk `vercel.json` dan 5 halaman), sintaks JS, keseimbangan CSS, serta larangan inline `style` dan `public/`. |
| `npm test` | Menjalankan seluruh unit test `node:test`. |
| `npm run qa` | Audit aksesibilitas statis pada `index.html` dan semua `pages/*.html`. |
| `npm run verify` | `check` + `test` + `qa` sekaligus. |

## Endpoint serverless

- `POST /api/consult` — validasi isian form konsultasi dan mengembalikan status diterima.
- `POST /api/chat` — memvalidasi riwayat percakapan (maksimal 20 pesan, 4.000 karakter/pesan, 16.000 karakter total), memanggil Gemini dengan instruksi sistem Sandikara, dan mengembalikan `{ ok: true, reply }`.
  - `503` bila `GEMINI_API_KEY` tidak ada.
  - `502` bila Gemini gagal atau membalas kosong.
  - `400` bila payload tidak valid.

Frontend menangani kegagalan dengan pesan ramah dan mengarahkan pengguna ke tombol **"Langsung isi form"**.

## Deployment

### Vercel (disarankan)

1. Import repo ke Vercel.
2. Set environment variable `GEMINI_API_KEY` di **Project Settings → Environment Variables** (Production, Preview, dan Development sesuai kebutuhan).
3. Deploy. Tidak ada build step khusus; `api/` otomatis menjadi serverless function dan file statis disajikan apa adanya. Jangan membuat folder `public/` di root karena Vercel memperlakukannya sebagai static root dan halaman utama akan 404; aset brand disimpan di `assets/brand/`.

Atau lewat CLI:

```bash
npm i -g vercel
vercel
vercel env add GEMINI_API_KEY
vercel --prod
```

### Netlify

Situs statis bisa langsung di-deploy, tetapi `api/*.js` memakai signature handler Vercel (`export default (request, response)`). Untuk Netlify Functions, buat adaptor tipis di `netlify/functions/` (mis. `chat.mjs`) yang memanggil logika dari `api/chat.js`, lalu arahkan `/api/chat` ke fungsi tersebut via `netlify.toml` redirect. Set `GEMINI_API_KEY` di **Site settings → Environment variables**.

### Cloudflare Pages/Workers

Situs statis bisa di-deploy ke Pages. Endpoint `api/` perlu diporting ke Cloudflare Workers/Pages Functions (request/response Web API, bukan Node `req`/`res`), dengan `GEMINI_API_KEY` disimpan sebagai secret (`wrangler secret put GEMINI_API_KEY`). Logika validasi dan panggilan Gemini di `api/chat.js` dapat dipakai ulang; yang berubah hanya lapisan adaptor HTTP.

> Catatan: Jangan pernah menaruh `GEMINI_API_KEY` di kode frontend, file yang di-commit, atau variabel yang di-inline ke bundle browser.

## QA manual

Unit test dan audit statis tidak menggantikan uji di browser. Sebelum rilis, jalankan `npm run dev` lalu periksa kelima rute (`/`, `/layanan`, `/karya`, `/proses`, `/tentang`):

**Viewport** — 375px, 640px, 900px, 1280px:

- Tidak ada scroll horizontal; layout section, grid, dan footer rapi.
- Menu mobile (`.mn`) membuka/menutup navigasi dan `aria-expanded` berubah.

**Alur pengguna:**

- Navigasi (`Layanan`, `Karya`, `Proses`, `Tentang`) membuka rute yang benar dan tautan aktif tersorot.
- FAQ: hanya satu item terbuka; klik item lain menutup yang sebelumnya.
- Modal konsultasi: validasi field, submit sukses, dan modal privasi.
- Chatbot: sapaan + chip `Web`/`Mobile`/`Keduanya`, kirim teks, indikator mengetik, balasan multi-turn, dan tombol **"Langsung isi form"** mengisi ringkasan + jenis layanan.

**Aksesibilitas:**

- Tab dari awal halaman memunculkan skip link **"Lewati ke konten utama"**.
- Seluruh kontrol dapat dicapai & dioperasikan dengan keyboard (Tab/Shift+Tab, Enter/Space, Escape menutup modal/chat).
- Fokus terkunci di dalam modal saat terbuka dan kembali ke pemicu saat ditutup.
- Aktifkan **prefers-reduced-motion** di OS lalu pastikan animasi non-esensial tidak berjalan.
- Lighthouse (Chrome DevTools) pada mode desktop & mobile: target Accessibility ≥ 95, tidak ada error di Console.

**Logika serverless (butuh `.env`):**

- Chat multi-turn berfungsi normal.
- Hapus sementara `GEMINI_API_KEY` → chat menampilkan fallback ramah, bukan crash.
- `git status` tetap bersih: `.env` dan `legacy/` tidak ikut ter-track.
