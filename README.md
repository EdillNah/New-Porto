# Aidil Az — Personal Portfolio

Website portofolio interaktif milik **Aidil Az** (*Computer Engineering Student, Designer, Web Development*) berbahasa Inggris yang dirancang sebagai etalase karya pilihan, proses berpikir teknis, serta eksplorasi visual berbasis WebGL dan *purposeful motion design* dengan performa tinggi.

Seluruh pengembangan repositori ini mengikuti aturan ketat pada [SKILL.md](./SKILL.md) dengan alur kerja disiplin **`spec -> plan -> implement -> verify`**.

---

## 1. About The Project & Visual Direction

### Profil Singkat
- **Pemilik:** Aidil Az (`Aidil Al Qadri Az` pada Hero lockup)
- **Role:** Computer Engineering Student, Designer, Web Development
- **Bahasa Antarmuka:** Inggris (`lang="en"`)
- **Tujuan:** Menyajikan proyek unggulan, kapabilitas rekayasa perangkat lunak, dan eksplorasi antarmuka secara jelas tanpa mengorbankan kecepatan muat maupun keterbacaan.

### Kiblat Desain: *Open Dark Editorial Minimalist*
Terinspirasi oleh estetika **Craftwork** (*Craftwork Design Skill / MCP* + filter `antislop`): Hero atmosferik berbasis WebGL yang menyatu mulus ke bidang editorial *matte dark* `#141414` yang lapang (*anti-boxy*), glassmorphism halus pada Navbar dan tombol pill, serta dukungan penuh **Night Mode** dan **Day Mode** dengan transisi gelombang melingkar (*circular wave transition*) dari tombol tema.

### Color Palette & Typography

| Token Peran | CSS Variable | Night Mode (`default`) | Day Mode (`data-theme="light"`) |
| :--- | :--- | :--- | :--- |
| **Main Canvas (`bg-canvas`)** | `--bg-base` | Matte Dark (`#141414`) | Ice Paper (`#F4F7F9`) |
| **Surface / Hover / Pills** | `--bg-surface` | Deep Ocean Slate (`#0e2838`) | Soft Sky Mist (`#E6F0F6`) |
| **Hairline Divider** | `--border-hairline` | `rgba(143, 215, 251, 0.11)` | `rgba(31, 93, 128, 0.14)` |
| **Primary Accent** | `--accent-primary` | Hero Cerulean (`#1b6d96`) | Hero Cerulean (`#1b6d96`) |
| **UI Accent Text / Highlights** | `--text-accent-ui` | Luminous Ice (`#8fd7fb`) | Deep Steel Blue (`#1F5D80`) |
| **Primary Typography** | `--text-primary` | Crisp White (`#F5F5F5`) | Deep Ink (`#111A22`) |
| **Secondary Typography** | `--text-secondary` | Cool Ash Gray (`#A8B0B8`) | Slate Gray (`#475868`) |

- **Tipografi:** `Unbounded` (display header Hero `"Aidil"` tegak + `"Al Qadri Az"` bold italic lebar, judul editorial, dan marquee), `Manrope` (body text), serta `JetBrains Mono` (indeks, label teknis, dan tag stack).

### Konsep Hero, WebGL Shader & Global Film Grain
- **1 Active WebGL `<Canvas>` (`HeroAuroraCanvas.tsx`):**
  - *Luminous Orbs:* Gelembung cahaya `#0b5377` / `#0e2838` di belakang siluet kanan dan klaster tambahan di sisi kiri, bereaksi lembut terhadap kursor & scroll, serta berhenti render saat Hero di luar viewport atau tab tidak aktif.
  - *Randomized Slender SDF ASCII:* Tekstur kode acak tipis berbasis Signed Distance Field (`0`, `1`, `A`, `E`, `X`, `S`, `7`, `4`, `C`, `8`, `+`, `:`) tanpa tanda kurung yang menyatu langsung dengan cahaya orb.
  - *Calibrated sRGB Film Grain:* Efek tekstur *film grain* halus pada ruang sRGB agar seragam di area gelap maupun terang, dilengkapi *CSS fallback* ringan untuk perangkat *low-end* / `prefers-reduced-motion`.
- **Global TV Film Grain (`GlobalTvGrain.tsx`):**
  - Lapisan SVG `fractalNoise` + `mix-blend-overlay` berbasis `useGSAP` di atas `bg-canvas` (`#141414` / `#F4F7F9`) sehingga tekstur TV analog Hero berlanjut mulus ke seluruh section di bawahnya tanpa menambah WebGL canvas kedua.
- **Circular Wave Theme Transition (`useTheme.ts` + `ThemeWaveOverlay.tsx`):**
  - Mengklik tombol bulat di sebelah `Contact` memicu gelombang melingkar (`document.startViewTransition` `clip-path` + cincin pendaran GSAP) tepat dari koordinat tombol sambil me-render ulang shader Hero secara sinkron via `useLayoutEffect`.

---

## 2. Content & Section Architecture

Seluruh konten UI dan data di `src/data/*.ts` disajikan dalam Bahasa Inggris dari atas ke bawah:

1. **Navbar (`Navbar.tsx`)**
   - Header glassmorphism sticky dengan tautan navigasi, tombol bulat Night ↔ Day Mode (*wave transition*), tombol CTA `Contact`, dan menu mobile responsif.
2. **Hero Section (`Hero.tsx`)**
   - Layout asimetris 2 kolom: judul 2 baris **`Aidil`** (tegak) + **`Al Qadri Az`** (*bold italic* putih), opening statement, dua tombol CTA pill (`Selected Works`, `About & Capabilities`), baris sosial `CONNECT` (Instagram, GitHub, LinkedIn), serta `HeroInteractivePortrait` WebP terkompresi (`hero-batik-base.webp` & `hero-batik-hover.webp` dengan cursor spotlight + 3D hover tilt) dan `CircularBadge` di sisi kanan.
3. **Tech Marquee Divider (`TechMarqueeDivider.tsx`)**
   - Strip 1 baris berikon 17 teknologi yang melambat halus saat di-hover kursor (terletak di antara Selected Works dan Tech Stack).
4. **About & Capabilities (`About.tsx`)**
   - Ringkasan profil Computer Engineering (Muh. Aidil Al Qadri Az, South Sulawesi, Indonesia), ketersediaan, kutipan `Developer Notto`, dan daftar kapabilitas terbuka beraksen hairline.
5. **Selected Works (`SelectedWorks.tsx`)**
   - Baris indeks interaktif (*expandable rows*) dari `src/data/projects.ts` lengkap dengan peran, tahun, stack pills, tautan GitHub, dan tantangan teknis (`ASCII Art`, `MappaService`, `Somna.ai`, `Group 02 Web Platform`).
6. **Tech Stack & Workflow (`TechStack.tsx`)**
   - Spesifikasi terbuka teknologi inti dan 4 tahap eksekusi (`Specification`, `Architecture Plan`, `Implementation`, `Verification`) dari `src/data/stack.ts`.
7. **Experience & Activities (`Experience.tsx`)**
   - Pinned Stacking Cards berbasis GSAP `ScrollTrigger` berisi 4 entri terverifikasi di `src/data/experience.ts` (`UNM`, `LPM PROFESI UNM`, `Collaborative Course Projects`, `GDGoC`) dengan indikator progres `01 / 04`.
8. **Contact & Footer (`Contact.tsx`)**
   - *Call-to-action* penutup menuju kanal kontak aktif (`aidilazis25@gmail.com`, GitHub `EdillNah`, LinkedIn `Muh Aidil Al Qadri Az`), metadata deployment (`Cloudflare Pages`), tautan `Back to top`, dan wordmark `AIDIL DEV`.

---

## 3. Tech Stack & Tooling

| Kategori | Teknologi | Peran & Batasan |
| :--- | :--- | :--- |
| **Core Build & UI** | Vite, React 19, TypeScript | Bundler cepat; TypeScript `"strict": true` (`any` dilarang). |
| **Styling** | Tailwind CSS v4 | Utility-first styling; custom CSS hanya di `src/index.css` untuk variabel tema, Lenis, dan View Transitions. |
| **3D & Shaders** | `three`, `@react-three/fiber`, `@react-three/drei` | Rendering WebGL & custom GLSL shader pada Hero Canvas. |
| **Motion & Scroll** | `gsap`, `@gsap/react`, `lenis` | Animasi terlingkup via `useGSAP`, `ScrollTrigger`, dan *smooth scroll* (`framer-motion` dilarang). |
| **Icons** | `lucide-react` | Ikon antarmuka minimalis (+ SVG inline bersih untuk ikon sosial). |
| **Data Layer** | TypeScript Modules (`src/data/*.ts`) | Data statis bertipe ketat (tanpa backend, database, atau CMS eksternal). |
| **Lint & QA** | `oxlint`, Playwright (`webapp-testing`) | Linting cepat serta verifikasi otomatis desktop/tablet/mobile dan zero console error. |
| **Deployment** | Cloudflare Pages | Hosting statis untuk hasil build Vite (`dist/` + `public/_redirects`). |

---

## 4. Folder Structure

```text
PortofolioVibe/
├── public/                     # Aset statis publik (favicon AJ & _redirects Cloudflare)
├── src/
│   ├── assets/
│   │   └── images/             # Aset gambar lokal (hero-silhouette.png & sumber asli)
│   ├── components/
│   │   ├── canvas/             # Khusus Three.js / R3F (HeroAuroraCanvas.tsx)
│   │   ├── sections/           # Section halaman (Hero, About, SelectedWorks, TechStack, Experience, Contact)
│   │   └── ui/                 # Primitif UI (Navbar, HeroMarqueeDivider, GlobalTvGrain, ThemeWaveOverlay, CircularBadge, InteractiveLink, SectionHeader, SocialIcons)
│   ├── data/                   # Data statis bertipe ketat (site.ts, projects.ts, stack.ts, experience.ts)
│   ├── hooks/                  # Custom hooks (useLenis, useTheme, useEditorialReveal, useDeviceCapability, useTypewriter)
│   ├── App.tsx                 # Root layout & orkestrasi global overlays + sections
│   ├── main.tsx                # Entry point React
│   └── index.css               # Tailwind v4 config bridge, Night/Light CSS variables, Lenis & View Transition rules
├── tests/
│   └── verify_portfolio.py     # Suite verifikasi Playwright (Desktop, Tablet, Mobile)
├── SKILL.md                    # Guardrails wajib proyek (stack, desain, performa, anti-halusinasi)
├── README.md                   # Blueprint & dokumentasi proyek
├── index.html
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── vite.config.ts
```

---

## 5. Design, Motion & Performance Standards

- **Single WebGL Budget:** Maksimal **1 active WebGL `<Canvas>`** per viewport dengan fallback CSS ringan dan kontrol DPR `[1, 1.5]`.
- **Strict Lifecycle Cleanup:** Seluruh animasi GSAP dibungkus `useGSAP` + `gsap.matchMedia()` dengan `scope` jelas; `PlaneGeometry` dan `ShaderMaterial` Three.js di-`dispose()` saat *unmount*.
- **Responsiveness & Zero-Error QA:** Seluruh perubahan besar diverifikasi melalui `npx tsc --noEmit`, `npm run lint`, `npm run build`, serta [tests/verify_portfolio.py](./tests/verify_portfolio.py) pada viewport **Desktop (`1440x900`)**, **Tablet (`768x1024`)**, dan **Mobile (`390x844`)**.
- **Anti-Hallucination Discipline:** Jangan mengarang informasi pribadi, studi kasus proyek, atau tautan yang belum terverifikasi di `src/data/*.ts`.

---

## 6. Getting Started (Local Development)

Prasyarat: **Node.js** (disarankan LTS v20+) dan **npm**.

```bash
# 1. Clone repositori
git clone https://github.com/EdillNah/<nama-repo>.git
cd PortofolioVibe

# 2. Instal dependensi
npm install

# 3. Jalankan development server
npm run dev

# 4. Cek tipe TypeScript dan lint
npx tsc --noEmit
npm run lint

# 5. Build untuk produksi (termasuk tsc -b)
npm run build

# 6. Preview hasil build produksi secara lokal
npm run preview
```
