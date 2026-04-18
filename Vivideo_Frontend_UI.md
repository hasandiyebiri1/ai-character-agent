# 🎨 ViralForge — Frontend UI Prompt Seti
### Vibecode ile Uçtan Uca Arayüz İnşası (Cursor / Windsurf / Claude Code)

> **Nasıl kullanılır:** Her prompt bloğunu sırasıyla IDE'ne yapıştır. Bir önceki adım tamamlanmadan sonrakine geçme. Her prompt kendi içinde bağımsız ve eksiksizdir.

---

## 🗂 PROMPT SIRASI

```
P-00 → Proje Kurulumu
P-01 → Design System & Global Stiller
P-02 → Landing Page (Ana Sayfa)
P-03 → Auth Sayfaları (Giriş / Kayıt)
P-04 → Onboarding Flow
P-05 → Dashboard Layout (Sidebar + Header)
P-06 → AI Shorts Generator Sayfası
P-07 → AI Image Lab Sayfası
P-08 → Proje Galerisi (My Projects)
P-09 → Template Marketplace
P-10 → Pricing Sayfası
P-11 → Settings & Billing Sayfası
P-12 → Job Progress & Status Bileşeni
P-13 → Video Player Modal
P-14 → Bildirim & Toast Sistemi
P-15 → Mobile Responsive & Son Dokunuşlar
```

---

## P-00 — PROJE KURULUMU

```
Next.js 14 App Router projesi oluştur. Aşağıdaki stack'i eksiksiz kur:

PAKET KURULUMU:
- tailwindcss, @tailwindcss/typography
- shadcn/ui (init yap, "new-york" style seç, slate base color)
- shadcn component ekle: button, input, label, card, dialog, 
  dropdown-menu, avatar, badge, progress, separator, sheet,
  tabs, tooltip, scroll-area, skeleton, slider, switch, textarea,
  select, popover, command
- lucide-react (icon kütüphanesi)
- framer-motion (animasyon)
- clsx, tailwind-merge (cn utility)
- next-themes (dark/light mode)
- @tanstack/react-query (server state)
- zustand (client state)
- react-hook-form + zod (form validasyon)
- axios (HTTP client)

KLASÖR YAPISI:
app/
  (auth)/
    login/page.tsx
    register/page.tsx
  (dashboard)/
    layout.tsx
    page.tsx               ← Dashboard ana
    generate/
      shorts/page.tsx
      image/page.tsx
    projects/page.tsx
    templates/page.tsx
    settings/
      page.tsx
      billing/page.tsx
  (marketing)/
    layout.tsx
    page.tsx               ← Landing page
    pricing/page.tsx
  api/
    [...route]/route.ts    ← Placeholder API routes
components/
  ui/                      ← shadcn bileşenleri (otomatik)
  layout/
    sidebar.tsx
    header.tsx
    mobile-nav.tsx
  shared/
    logo.tsx
    credit-badge.tsx
    job-progress.tsx
    video-player.tsx
    toast-provider.tsx
  generate/
    shorts-form.tsx
    image-form.tsx
    voice-selector.tsx
    background-selector.tsx
    style-selector.tsx
  landing/
    hero.tsx
    features.tsx
    pricing-teaser.tsx
    testimonials.tsx
    footer.tsx
lib/
  utils.ts
  api.ts
  store.ts               ← Zustand store
  constants.ts
hooks/
  use-credits.ts
  use-job-status.ts
  use-generate.ts
types/
  index.ts

tailwind.config.ts ve globals.css'i de oluştur.
tsconfig.json'da path alias "@/" tanımla.
layout.tsx'e ThemeProvider ve QueryClientProvider sarmalayıcıları ekle.
README.md'ye kurulum adımlarını yaz.
```

---

## P-01 — DESIGN SYSTEM & GLOBAL STİLLER

```
Bu projenin tasarım sistemini oluştur. Tema: "Dark-native, neon-accent, sinematik"
Referans estetik: Figma'nın dark UI + Runway ML'in modern creator tool hissi.

globals.css DOSYASINI TAMAMEN YENİDEN YAZ:

CSS DEĞİŞKENLERİ (light + dark):
:root {
  /* Background hierarchy */
  --bg-base: #08090a;
  --bg-elevated: #0f1012;
  --bg-overlay: #161820;
  --bg-card: #1a1c22;
  --bg-card-hover: #1f2229;

  /* Border */
  --border-subtle: rgba(255,255,255,0.06);
  --border-default: rgba(255,255,255,0.10);
  --border-strong: rgba(255,255,255,0.16);

  /* Brand accent — elektrik moru + neon yeşil */
  --accent-primary: #7c3aed;       /* Violet 600 */
  --accent-primary-glow: rgba(124,58,237,0.35);
  --accent-secondary: #10b981;     /* Emerald 500 */
  --accent-secondary-glow: rgba(16,185,129,0.25);
  --accent-danger: #ef4444;
  --accent-warning: #f59e0b;

  /* Text */
  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
  --text-muted: #475569;
  --text-disabled: #334155;

  /* Gradient */
  --gradient-brand: linear-gradient(135deg, #7c3aed 0%, #2563eb 50%, #10b981 100%);
  --gradient-card: linear-gradient(135deg, rgba(124,58,237,0.08) 0%, rgba(16,185,129,0.04) 100%);
}

TYPOGRAPHY:
- Display/Heading: "Syne" (Google Fonts) — bold, geometric, modern
- Body: "DM Sans" (Google Fonts) — clean, readable
- Mono: "JetBrains Mono" (kod parçaları, sayaçlar)
- next/font ile optimize et

TİPOGRAFİ SCALE:
.text-display { font-size: clamp(2.5rem, 6vw, 4.5rem); font-family: Syne; font-weight: 800; line-height: 1.05; letter-spacing: -0.03em; }
.text-heading-1 { font-size: clamp(1.75rem, 4vw, 2.75rem); font-family: Syne; font-weight: 700; letter-spacing: -0.02em; }
.text-heading-2 { font-size: clamp(1.25rem, 2.5vw, 1.875rem); font-family: Syne; font-weight: 600; }
.text-body-lg { font-size: 1.0625rem; font-family: "DM Sans"; line-height: 1.7; }
.text-body { font-size: 0.9375rem; font-family: "DM Sans"; line-height: 1.6; }
.text-caption { font-size: 0.8125rem; font-family: "DM Sans"; color: var(--text-secondary); }

REUSABLE UTILITY SINIFLAR (tailwind @layer components):
.card-glass {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  transition: all 0.2s ease;
}
.card-glass:hover {
  border-color: var(--border-default);
  background: var(--bg-card-hover);
}

.btn-primary {
  background: var(--accent-primary);
  box-shadow: 0 0 20px var(--accent-primary-glow);
  transition: all 0.2s;
}
.btn-primary:hover {
  box-shadow: 0 0 35px var(--accent-primary-glow);
  transform: translateY(-1px);
}

.glow-text {
  background: var(--gradient-brand);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.noise-bg::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: url("data:image/svg+xml,..."); /* SVG noise texture */
  opacity: 0.03;
  pointer-events: none;
}

SHADCN OVERRIDE:
tailwind.config.ts'de shadcn color token'larını yukarıdaki CSS değişkenleriyle eşle.
Tüm shadcn Button, Card, Input bileşenlerinin default stillerini tema ile uyumlu hale getir.

GLOBAL ANIMASYONLAR:
@keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
@keyframes pulse-glow { 0%,100% { box-shadow: 0 0 20px var(--accent-primary-glow); } 50% { box-shadow: 0 0 40px var(--accent-primary-glow); } }
@keyframes shimmer { from { background-position: -200% center; } to { background-position: 200% center; } }

components/shared/logo.tsx bileşenini oluştur:
- "ViralForge" yazısı, Syne bold
- "V" harfi öncesinde küçük neon-violet kıvılcım ikonu (Lucide Zap)
- sm/md/lg size prop'u
```

---

## P-02 — LANDING PAGE

```
app/(marketing)/page.tsx için tam landing page oluştur.
Tüm bileşenler components/landing/ altında ayrı dosyalar olsun.

HERO BÖLÜMÜ (components/landing/hero.tsx):
Layout: Full-viewport height, dikey orta hizalı
Arka plan: 
  - Derin koyu (#08090a)
  - Sol üstte diffuse violet gradient blob (position:absolute, blur:120px, opacity:0.4)
  - Sağ altta emerald blob (blur:80px, opacity:0.2)
  - Tüm ekrana hafif SVG noise overlay

İçerik (ortalanmış, max-w-4xl):
1. Üst rozet: "🚀 AI Video Platform" yazısı, pill şekli, gradient border
2. Ana başlık (text-display):
   "İçerik üret.
    Viral ol." 
   İki satır, ikinci satır "glow-text" gradyan efekti
3. Alt yazı (text-body-lg, text-secondary, max-w-xl):
   "Script yaz, AI videoyu oluştursun. TikTok, Reels, YouTube Shorts
    için 60 saniyede viral içerik. Hesap aç, ücretsiz başla."
4. CTA butonları (flex, gap-4):
   - Primary: "Ücretsiz Başla →" (btn-primary, large)
   - Ghost: "Demo İzle ▶" (border, ghost)
5. Sosyal kanıt: "✓ 14 gün ücretsiz  ✓ Kredi kartı gerekmez  ✓ Anında erişim"
   küçük text-caption satırı

Hero altında PLATFORM MOCKup bölümü:
  - Tarayıcı çerçevesi görünümlü rounded div (border, subtle shadow)
  - İçinde dashboard screenshot mockup (gerçekmiş gibi static UI)
  - Hafif 3D perspektif tilt (transform: perspective(1200px) rotateX(8deg))
  - Üzerinde "Live Preview" badge (yeşil nokta animasyonlu)

FEATURES BÖLÜMÜ (components/landing/features.tsx):
Başlık: "Tek platform, sonsuz içerik"
6 özellik kartı, 3-col grid (mobile: 1-col):
  1. ⚡ "60 Saniyede Video" — Script gir, AI videoyu oluştursun
  2. 🎙️ "50+ AI Ses" — Türkçe dahil çok dilli ses kütüphanesi
  3. 🎬 "Viral Format" — TikTok/Reels/Shorts için optimize 9:16
  4. 🖼️ "AI Görsel Lab" — Text'ten profesyonel görsel
  5. 📊 "Analitik" — Hangi içerik viral oluyor, takip et
  6. 🔗 "API Erişimi" — Growth planında tam API

Her kart: card-glass, sol üstte renkli ikon kutusu, başlık (Syne), açıklama (DM Sans)
Hover'da card hafif yukarı kalkar (transform translateY -4px)

HOW IT WORKS BÖLÜMÜ:
"3 adımda viral içerik" başlığı
Yatay adım göstergesi (1→2→3 bağlı çizgi):
  Step 1: "Konunu yaz" — Prompt textarea mockup
  Step 2: "AI üretsin" — Progress animation
  Step 3: "Paylaş" — TikTok/Instagram ikonları
Her adım arasında animasyonlu ok (framer-motion)

TESTIMONIALS BÖLÜMÜ (components/landing/testimonials.tsx):
"Creator'lar ne diyor?" başlığı
3 testimonial kartı yan yana:
  - Avatar (gradient placeholder), isim, ünvan, 5 yıldız
  - Kısa alıntı (tırnak işaretli)
  - Platform badge (TikTok / Instagram / YouTube)
Statik içerik, gerçekmiş gibi yaz (Türk isimler, Türkçe yorumlar)

PRICING TEASER (components/landing/pricing-teaser.tsx):
"Başlamak için bir sebep daha" başlığı
2 kart yan yana:
  Left — Free: "0₺/ay", özellik listesi (3 madde), "Hemen Başla" ghost button
  Right — Pro (öne çıkan, gradient border): "829₺/ay", özellik listesi (6 madde), 
  "Pro'ya Geç" primary button
Altında: "Daha fazla plan için →" pricing sayfasına link

FOOTER (components/landing/footer.tsx):
3 kolon:
  - Logo + kısa açıklama + sosyal medya ikonları
  - Ürün linkleri (Features, Pricing, Templates, API Docs)
  - Şirket linkleri (About, Blog, Privacy, Terms)
Alt bar: "© 2025 ViralForge. Tüm hakları saklıdır." + "🇹🇷 Türkiye'den 💜 ile yapıldı"

Framer-motion ile sayfa scroll'unda her bölüm fadeUp animasyonuyla girer.
```

---

## P-03 — AUTH SAYFALAR

```
app/(auth)/login/page.tsx ve app/(auth)/register/page.tsx oluştur.

LAYOUT:
2 kolon, 50/50 split (mobile: tek kolon, form üstte):
  SOL KOLON (hidden on mobile): 
    - Koyu arka plan (--bg-elevated)
    - Büyük "ViralForge" logosu üstte
    - Platform özelliklerini listeleyen animated showcase
    - Altta 3 kullanıcı testimonial (küçük, carousel)
    - Tüm kolonu kaplayan subtle gradient mesh arka plan
  
  SAĞ KOLON (form):
    - Saf koyu (#08090a) arka plan
    - Dikey ortalanmış form kartı (max-w-md, mx-auto)

GİRİŞ FORMU (login/page.tsx):
Card içeriği:
1. Logo (küçük, form üstü)
2. Başlık: "Tekrar hoş geldin" (Syne, heading-2)
3. Alt yazı: "Hesabına giriş yap" (text-caption)
4. Sosyal login butonları:
   - "Google ile devam et" (beyaz/koyu, Google logo SVG)
   - "GitHub ile devam et" (koyu, GitHub logo SVG)
   Butonlar arasında "veya" divider
5. Email input (label + icon: Mail)
6. Şifre input (label + icon: Lock + şifreyi göster/gizle toggle)
7. "Şifremi unuttum" sağa yaslı link
8. "Giriş Yap" primary submit butonu (full width)
9. Alt link: "Hesabın yok mu? Kayıt ol →"

Validasyon: react-hook-form + zod
  - Email: geçerli format
  - Şifre: min 8 karakter
  - Submit'te loading spinner butonda

KAYIT FORMU (register/page.tsx):
Aynı layout, form içeriği:
1. Başlık: "Hesap oluştur" + "14 gün ücretsiz, kredi kartı gerekmez" badge
2. Sosyal login (Google, GitHub)
3. "veya" divider
4. Ad Soyad input (icon: User)
5. Email input (icon: Mail)
6. Şifre input (icon: Lock)
7. Şifre tekrar input
8. Checkbox: "Kullanım Koşullarını ve Gizlilik Politikasını kabul ediyorum" (link'li)
9. "Hesap Oluştur" primary button (full width)
   Submit sonrası success state: konfeti animasyon + "Email doğrulama gönderildi" mesajı
10. Alt link: "Zaten hesabın var mı? Giriş yap →"

Validasyon:
  - Ad: min 2 karakter
  - Email: geçerli format
  - Şifre: min 8, 1 büyük, 1 rakam
  - Şifre tekrar: eşleşme kontrolü
  - Checkbox: zorunlu

Her iki sayfada da sağ kolonda subtle animated gradient arka plan:
  position: absolute, inset: 0
  background: radial-gradient değişen pozisyonlarda
  CSS animation ile yavaşça hareket
```

---

## P-04 — ONBOARDING FLOW

```
app/(dashboard)/onboarding/page.tsx oluştur.
Yeni kullanıcılar ilk girişte buraya yönlendirilsin (middleware ile kontrol).

LAYOUT:
Full screen, ortalanmış kart (max-w-lg)
Üstte: step indicator (1-2-3-4, progress bar)
Kart başlığı her adımda değişir

ADIM 1 — "Merhaba! Nasıl kullanacaksın?"
Başlık: "ViralForge'a hoş geldin 👋"
Alt: "Sana özel deneyim için birkaç soru:"
4 seçenek kartı (2x2 grid), tıklayınca seçilir (border glow):
  - 🎬 "TikTok/Reels içeriği" 
  - 💼 "Marka & Pazarlama"
  - 🎓 "Eğitim içerikleri"
  - 🛠️ "Ürün demoları"
Çoklu seçim mümkün (checkbox mantığı, kart görünümü)
"Devam Et →" butonu (seçim olmadan disabled)

ADIM 2 — "Ne sıklıkla içerik üretirsin?"
Başlık: "İçerik ritmin ne?"
3 büyük seçenek kartı (dikey liste):
  - "Günlük — Her gün içerik üretiyorum" (🔥 rozet)
  - "Haftalık — Haftada birkaç kez"
  - "Aylık — Ara sıra, proje bazlı"
Seçim sonrası otomatik sonraki adıma geç (0.5s delay)

ADIM 3 — "İlk videon için hazırlan"
Başlık: "Hızlı bir test yapalım"
Açıklama: "Gerçek bir video oluştur, platformu tanı"
Mini form:
  - Textarea: "Videonun konusu ne?" (placeholder: "örn: İstanbul'un 5 gizli mahallesi")
  - Stil seçici: 4 pill butonu (Viral, Eğitici, Eğlenceli, Reklam)
  - Ses seçici: 3 ses tipi (Enerjik, Sakin, Dramatik)
"İlk Videomu Oluştur ✨" primary butonu
(Bu form demo amaçlı, gerçek generation başlatmaz, sadece devam eder)

ADIM 4 — "Hazırsın!"
Konfeti animasyonu (canvas-confetti veya CSS)
Başlık: "Harika! Dashboard'un hazır 🎉"
3 hızlı ipucu (ikon + tek satır):
  - ⚡ "50 ücretsiz kredini kullanmaya başla"
  - 🎬 "Generate → Shorts'tan ilk videonu oluştur"
  - 💎 "Daha fazla içerik için Pro'ya geç"
"Dashboard'a Git →" büyük primary butonu

Geçişler framer-motion AnimatePresence ile smooth slide.
Adım geçişinde progress bar animasyonlu dolar.
localStorage'a onboarding tamamlandı flag'i yaz.
```

---

## P-05 — DASHBOARD LAYOUT

```
app/(dashboard)/layout.tsx ve tüm layout bileşenlerini oluştur.

SIDEBAR (components/layout/sidebar.tsx):
Genişlik: 240px (collapsed: 64px)
Arka plan: --bg-elevated, sağ kenarda border-subtle
Collapse toggle: sol ok/sağ ok butonu, animasyonlu geçiş

İÇERİK:
1. Üst: Logo (collapse'da sadece ikon)
2. NAV MENÜSÜ:
   Grup 1 — "Oluştur":
     - ⚡ Shorts Üret  → /generate/shorts
     - 🖼️ Görsel Üret → /generate/image
   Grup 2 — "Kütüphane":
     - 📁 Projelerim  → /projects
     - 🎨 Template'ler → /templates
   Grup 3 — "Hesap":
     - 📊 Dashboard   → /dashboard
     - ⚙️ Ayarlar     → /settings
     - 💳 Faturalama  → /settings/billing

   Her nav item: ikon + label, active state'de sol kenar accent çizgi + bg highlight
   Hover: subtle bg değişimi + ikon scale(1.1)

3. Alt bölüm (sidebar'ın en altı):
   KREDİ KUTUSU (card-glass, compact):
     - Kredi ikonu (Zap) + "Kalan Kredi" label
     - Büyük sayı (Syne, mono font): "1,240"
     - Progress bar (kullanılan/toplam)
     - "Kredi Satın Al" küçük link butonu
   
   Kullanıcı avatarı + isim + email (collapse'da sadece avatar)

HEADER (components/layout/header.tsx):
Yükseklik: 64px, sticky top
Arka plan: --bg-base, border-bottom subtle
İçerik:
  SOL: Breadcrumb (Dashboard / Generate / Shorts)
  ORTA: Global arama butonu (⌘K shortcut göster)
  SAĞ:
    - Bildirim zili (badge ile okunmamış sayısı)
    - Plan badge: "PRO" (gradient) veya "FREE" (muted)
    - Avatar dropdown (Profile, Settings, Logout)

MOBİL NAV (components/layout/mobile-nav.tsx):
Mobile'da sidebar hidden, alt tab bar:
5 tab: Ana Sayfa | Oluştur | Projeler | Template | Profil
Orta "Oluştur" tab'ı büyük, yuvarlak, gradient (FAB benzeri)

DASHBOARD ANA SAYFA (app/(dashboard)/page.tsx):
3 bölüm:

1. KARŞILAMA BAŞLIĞI:
   "İyi günler, [İsim] 👋" (Syne, heading-1)
   "Bugün ne üreteceksin?" (text-secondary)

2. STAT KARTLARI (4-col grid, mobile 2-col):
   - 🎬 Toplam Video: "24" + "%12 bu ay" trend
   - ⚡ Kalan Kredi: "1,240" + progress
   - 👁️ Toplam İzlenme: "48.2K" (placeholder)
   - ✅ Bu Hafta: "8 içerik"
   Her kart: card-glass, ikon üst sol, sayı büyük, trend küçük

3. HIZLI BAŞLAT BÖLÜMÜ:
   Başlık: "Hızlı oluştur"
   2 büyük aksiyon kartı yan yana:
   LEFT — "Shorts Video":
     Gradient arka plan (violet → blue), 
     ikon (Video), başlık, kısa açıklama
     "Başla →" butonu
   RIGHT — "AI Görsel":
     Gradient arka plan (emerald → teal)
     ikon (Image), başlık, kısa açıklama
     "Başla →" butonu

4. SON PROJELERİM:
   Başlık + "Tümünü gör →" sağ link
   4 proje kartı yatay scroll (mobile) veya grid (desktop)
   Her kart: thumbnail, başlık, tarih, durum badge, seçenekler
```

---

## P-06 — AI SHORTS GENERATOR SAYFASI

```
app/(dashboard)/generate/shorts/page.tsx oluştur.
Bu sayfanın bileşenleri components/generate/ altında olsun.

SAYFA LAYOUT:
2 kolon split (md+):
  SOL (form, 480px sabit): Scroll edilebilir input paneli
  SAĞ (preview, flex-1): Canlı önizleme alanı

SOL PANEL — INPUT FORMU:
Panel başlığı: "⚡ Shorts Üret" + kredi maliyeti chip'i "~35 kredi"

FORM ADIM 1 — Script:
Label: "Konu / Script"
Textarea (min-h: 120px, resize vertical):
  placeholder: "örn: 'Türkiye'de bilinmeyen 5 tatil yeri ve neden gitmelisin'"
  Karakter sayacı: "0 / 500" sağ alt
Altında: "✨ AI ile script oluştur" ghost butonu (tıklayınca LLM ile doldurur)

FORM ADIM 2 — Süre:
Label: "Video Süresi"
Segment butonları: "15sn" | "30sn" | "45sn" | "60sn"
Seçili: primary background, diğerleri ghost

FORM ADIM 3 — Ses Seçimi (components/generate/voice-selector.tsx):
Label: "AI Ses"
Arama input'u (küçük, üstte)
6 ses kartı, 2-col grid:
  Her kart: isim + dil bayrağı + ses tipi (Enerjik/Sakin/Dramatik)
  Sağda ▶ play butonu (tıklayınca sample oynar)
  Seçili kart: border accent
Sesler: "Ahmet TR 🇹🇷", "Emma EN 🇬🇧", "Carlos ES 🇪🇸", "Yuki JP 🇯🇵", + 2 more

FORM ADIM 4 — Arka Plan (components/generate/background-selector.tsx):
Label: "Arka Plan"
Yatay scroll'lu thumbnail grid:
  - Minecraft Parkour (video thumbnail)
  - Subway Surfers (video thumbnail)
  - Drone Manzara (video thumbnail)
  - Neon Şehir (video thumbnail)
  - AI Generated (gradient placeholder)
  - Boş (düz renk)
Thumbnail üzerinde hover'da "Önizle" overlay

FORM ADIM 5 — Caption Stili:
Label: "Altyazı Stili"
3 seçenek (küçük preview görseli + isim):
  - "TikTok Bold" (sarı, büyük)
  - "Minimal" (beyaz, ince)
  - "Kapalı"

FORM ADIM 6 — Gelişmiş Seçenekler (Collapsible accordion):
"Gelişmiş ▼" toggle
İçinde:
  - Müzik: on/off switch + volume slider
  - Tempo: Yavaş | Normal | Hızlı
  - Aspect Ratio: 9:16 | 1:1 | 16:9 (9:16 default)

ALT: Generate Butonu:
"⚡ Video Oluştur" (full width, large, btn-primary)
Altında: "Bu işlem ~35 kredi harcayacak. Bakiye: 1,240 kredi"
Yetersiz kredide buton disabled + "Kredi satın al" linki

SAĞ PANEL — PREVIEW:
Boş state:
  Dikey telefon çerçevesi (9:16 oranında, rounded, border)
  İçinde: dashed border + "Videonun burada görünecek" + kamera ikonu
  Arka plan: hafif grid pattern

Generating state (components/generate/generating-preview.tsx):
  Telefon çerçevesi içinde:
    - Animasyonlu shimmer/skeleton
    - Ortada "AI üretiyor..." yazısı + dönen ikon
    - Alt: progress steps (Script → Ses → Video → Kurgulama → Hazır)
    Her step gelince ✓ olur, active step'te pulse animasyon

Done state:
  Video player (muted autoplay loop)
  Altında aksiyonlar:
    - "⬇ İndir" primary button
    - "🔄 Yeniden Üret" ghost
    - "📋 Kopyala Link" icon butonu
    - "📱 TikTok'ta Paylaş" emerald button

Sağ panelin üstünde: Son 3 üretimim (küçük thumbnail strip, tıklayınca preview'da açılır)
```

---

## P-07 — AI IMAGE LAB SAYFASI

```
app/(dashboard)/generate/image/page.tsx oluştur.

LAYOUT:
Sol panel (420px): Input form
Sağ panel (flex-1): Görsel sonuçları galeri grid

SOL PANEL:
Başlık: "🖼️ Görsel Üret" + "~5 kredi" chip

FORM:
1. MOD SEÇİCİ (Tab bar):
   [Text → Görsel] [Görsel → Görsel] [Stil Transferi]
   
   MOD 1 — Text → Görsel:
     - Prompt textarea (türkçe ve ingilizce kabul)
     - Negatif prompt accordion (gelişmiş)
   
   MOD 2 — Görsel → Görsel:
     - Upload alanı (drag & drop, dashed border, ikon)
     - "veya URL yapıştır" input
     - Strength slider: "Orijinale sadık ←→ Serbest" (0.3 - 0.9)
   
   MOD 3 — Stil Transferi:
     - İçerik görseli upload
     - Stil referansı upload
     - Stil gücü slider

2. MODEL SEÇİCİ:
   Dropdown (shadcn Select):
     - FLUX Dev (Hızlı, Kaliteli) — önerilen badge
     - FLUX Pro (En yüksek kalite)
     - SDXL (Yaratıcı)
     - Anime Style (Özel)

3. BOYUT:
   Pill grid: Square | Portrait | Landscape | Custom
   Custom seçilince: genişlik x yükseklik input

4. ADET: 
   Sayı seçici (1-4), daha fazlası premium badge

5. KALİTE:
   Slider: Draft | Standard | HD | Ultra

6. "✨ Görsel Oluştur" butonu (full width)
   "4 görsel × 5 kredi = 20 kredi"

SAĞ PANEL — SONUÇ GALERİSİ:
Masonry grid (2-col default, hover'da 3-col toggle)

Her görsel kartı:
  - Görsel (hover'da aksiyonlar overlay olarak çıkar)
  - Overlay butonları: ⬇ İndir | 🔍 Büyüt | 🎨 Stile uygula | ⭐ Kaydet
  - Altında: model adı + boyut (küçük text)

Boş state: 
  Büyük dashed alan + "Görsellerini burada göreceksin"
  Örnek görseller (placeholder blur'd)

Generating state:
  Görsel slotları shimmer skeleton ile dolar
  Her slot ayrı ayrı gelince reveal animasyonu (scale + fade)

Sağ üst köşe: Görüntüleme modu toggle (Grid | Masonry | Slideshow)
```

---

## P-08 — PROJE GALERİSİ

```
app/(dashboard)/projects/page.tsx oluştur.

SAYFA BAŞLIĞI:
"📁 Projelerim" (heading-1)
Alt: "24 proje · 1.2 GB kullanıldı" (text-secondary)

FİLTRE & ARAMA BARI:
Yatay, sticky:
  SOL: Arama input (placeholder: "Proje ara...")
  ORTA: Filtre pill'leri:
    [Tümü] [Video] [Görsel] [Bu Hafta] [Bu Ay]
    Seçili pill: accent background
  SAĞ: Sıralama dropdown (En yeni | En eski | İsim A-Z)
       Görünüm toggle: Grid ⊞ | Liste ☰

PROJE KARTLARI (Grid modu, 3-col, mobile 1-col):

Her kart (card-glass):
  ÜST: Thumbnail alanı (16:9 veya 9:16 oranında)
    Video projesi: Video player (hover'da oynar, autoplay muted)
    Görsel projesi: Statik görsel
    Processing: Shimmer + "İşleniyor..." overlay
    Failed: Kırmızı overlay + hata ikonu
    
  SAĞDA (thumbnail üstünde): Tip badge (VIDEO | GÖRSEL)
    
  ALT: 
    Proje başlığı (Syne, medium, truncate 1 line)
    "2 saat önce · 35 kredi harcandı" (text-caption)
    
  HOVER'DA: 
    Kart hafif yukarı kalkar
    Thumbnail'de aksiyonlar görünür:
      ▶ İzle | ⬇ İndir | 🔄 Yeniden üret | ⋯ Daha fazla
    "Daha fazla" dropdown: Yeniden adlandır, Kopyala, Sil

BOŞ STATE:
  Ortalanmış, büyük illüstrasyon (SVG, soyut video/kamera şekilleri)
  "Henüz proje yok"
  "İlk videonu oluşturmak için →" butonu

SİLME CONFIRM:
  shadcn AlertDialog kullan
  "Bu projeyi silmek istediğinden emin misin?" 
  İkincil: "Bu işlem geri alınamaz, [proje adı] kalıcı silinecek."

PAGİNASYON:
  Sayfa altında: ← Önceki | 1 2 3 ... 8 | Sonraki →
  "24 projeden 1-12 gösteriliyor" info text

LİSTE MODU:
  Tablo yapısı (shadcn Table yok, custom):
    Thumbnail (64px) | Başlık | Tip | Tarih | Kredi | Durum | Aksiyonlar
    Satır hover: subtle bg
```

---

## P-09 — TEMPLATE MARKETPLACE

```
app/(dashboard)/templates/page.tsx oluştur.

SAYFA BAŞLIĞI:
"🎨 Template'ler"
Alt: "Hızlı başlamak için hazır şablonlar"

KATEGORİ FİLTRELERİ (yatay scroll, mobile uyumlu):
[Tümü] [🔥 Trend] [🎬 Viral] [💼 Marka] [🎓 Eğitim] [😂 Komedi] [📢 Reklam]
Her kategori bir pill, seçili: accent

TEMPLATE GRID (3-col, mobile 1-col):
Her template kartı (card-glass):
  ÜST: Preview thumbnail (9:16 oranında, hover'da loop video)
  ÜST SAĞ: "PRO" lock icon (free template değilse)
  ÜST SOL: Kategori badge

  ALT:
    Template adı (bold)
    Kısa açıklama (1 satır, truncate)
    "👁 2.4K kullanım  ⭐ 4.8" stat satırı
    
  CTA:
    Free: "Bu Template'i Kullan →" primary ghost
    Pro: "🔒 Pro ile Aç" muted + lock ikon

FEATURED (üstte tam genişlik banner):
  "Bu haftanın en çok kullanılan template'i" label
  Büyük landscape kart (gradient arka plan)
  Preview video (autoplay loop)
  Sağda: isim, açıklama, kullanım sayısı, CTA

TEMPLATE DETAY MODAL:
  shadcn Dialog, geniş (max-w-2xl)
  Sol: Büyük preview video/görsel
  Sağ:
    - Template adı (heading)
    - Açıklama
    - Kategoriler (tags)
    - "Gerekli kredi: 35"
    - Beklenen süre: "~45 saniye"
    - "Template'i Özelleştir" primary button
    - Altında: "Bu template'i kullananlar" (mini avatar listesi + sayı)

TEMPLATE KULLANMA AKIŞI:
  Template seçildiğinde Shorts Generator sayfasına redirect et,
  URL param ile template ID geç (?template=xyz)
  Form o template'in default değerleriyle pre-fill edilmiş gelsin
```

---

## P-10 — PRİCİNG SAYFASI

```
app/(marketing)/pricing/page.tsx oluştur.

SAYFA BAŞLIĞI (ortalanmış):
"Senin için doğru plan" (text-display)
Alt: "İstediğin zaman iptal et. Kredi kartı gerekmez."

FAT TOGGLE: Aylık / Yıllık
  Pill toggle butonu, Yıllık seçilince "%20 indir" badge belirir
  Toggle state'e göre tüm fiyatlar animasyonla değişir

PLAN KARTLARI (4-col, tablet 2-col, mobile 1-col):

PLAN 1 — Free:
  Başlık: "Free"
  Fiyat: "$0" + "/ay"
  Alt: "Başlamak için mükemmel"
  ---divider---
  Özellik listesi (✓ ikonlu):
    ✓ 50 kredi/ay
    ✓ Maks 30sn video
    ✓ 720p kalite
    ✗ Watermark kaldırma (muted, strikethrough)
    ✗ API erişimi (muted)
  ---
  CTA: "Ücretsiz Başla" (ghost button, full width)

PLAN 2 — Starter:
  Başlık: "Starter"
  Fiyat: "$12" (yıllık: "$9.6") + "/ay"
  Alt: "Düzenli creator'lar için"
  ---
  Özellikler:
    ✓ 500 kredi/ay
    ✓ Maks 60sn video
    ✓ 1080p kalite  
    ✓ Watermark yok
    ✗ API erişimi
  ---
  CTA: "Starter'a Geç" (outline button)

PLAN 3 — Pro (EN POPÜLER — ÖNE ÇIKAN):
  Kart: gradient border (violet), hafif scale-up (transform scale-105)
  Rozet: "En Popüler" (üst orta, gradient pill)
  Başlık: "Pro"
  Fiyat: "$29" (yıllık: "$23.2") + "/ay"
  Alt: "Büyüyen creator'lar için"
  ---
  Özellikler:
    ✓ 2.000 kredi/ay
    ✓ Maks 3dk video
    ✓ 4K kalite
    ✓ Watermark yok
    ✓ Öncelikli render
    ✓ Tüm sesler & template'ler
  ---
  CTA: "Pro'ya Geç" (btn-primary, full width)

PLAN 4 — Growth:
  Başlık: "Growth"
  Fiyat: "$79" (yıllık: "$63") + "/ay"
  Alt: "Ajanslar & power user'lar"
  ---
  Özellikler:
    ✓ 8.000 kredi/ay
    ✓ Maks 10dk video
    ✓ API erişimi
    ✓ Bulk generation
    ✓ Öncelikli destek
    ✓ Custom brand kit
  ---
  CTA: "Growth'a Geç" (outline)

ENTERPRISE BANT:
Tam genişlik, koyu arka plan, yatay düzen:
  Sol: "Kurumsal çözüm mü arıyorsun?"
  Alt: "Özel fiyat, SLA, white-label ve daha fazlası"
  Sağ: "Bizimle İletişime Geç →" button

KREDİ KARŞILAŞTIRMA TABLOSU:
Açılır accordion altında tam özellik tablosu
Satır başlıkları: özellik, sütun başlıkları: plan adları
✓ ✗ ve sayısal değerler

SSS BÖLÜMÜ:
Accordion listesi, 6 soru:
  - "Kredi nedir, nasıl çalışır?"
  - "Kalan krediler ertesi ay devir eder mi?"
  - "İstediğim zaman iptal edebilir miyim?"
  - "Enterprise fiyatlar nasıl belirleniyor?"
  - "Hangi ödeme yöntemlerini kabul ediyorsunuz?"
  - "Ücretsiz plan ne kadar sürer?"

Sayfanın altı: Sosyal kanıt logoları (TikTok, Instagram, YouTube ikonları) 
"10.000+ creator bu platformu kullanıyor"
```

---

## P-11 — SETTINGS & BİLLİNG SAYFASI

```
app/(dashboard)/settings/page.tsx ve app/(dashboard)/settings/billing/page.tsx oluştur.

SETTINGS LAYOUT:
Sol: Mini sidebar (Settings nav: Profil | Bildirimler | API | Faturalama)
Sağ: İçerik alanı

PROFİL SAYFASI (settings/page.tsx):
Bölüm 1 — Avatar:
  Büyük avatar (80px), "Değiştir" butonu overlay
  Dosya upload (jpg/png, maks 2MB) + drag & drop

Bölüm 2 — Kişisel Bilgiler (form):
  Ad Soyad (input)
  Email (input, değiştirme butonu ayrı akışı açar)
  Kullanıcı adı (input, @ prefix, availability check)
  "Değişiklikleri Kaydet" primary button

Bölüm 3 — Şifre:
  Mevcut şifre, Yeni şifre, Tekrar
  "Şifreyi Güncelle" button

Bölüm 4 — Hesap Silme (tehlike zonu):
  Kırmızı kenarlıklı kart
  "Hesabını sil" başlığı + açıklama
  "Hesabı Sil" red/destructive button → confirm dialog

BİLDİRİM SAYFASI:
Toggle listesi (shadcn Switch):
  - Email: "Video hazır olduğunda" ✓
  - Email: "Kredi azaldığında (<%20)" ✓
  - Email: "Haftalık özet" ✗
  - Push: "Video hazır" ✓
  - Push: "Kampanya & indirimler" ✗

API SAYFASI:
Başlık: "API Anahtarın"
Kart içinde:
  - Masked API key (****...****) + "Göster" toggle + "Kopyala" butonu
  - "Yeni Anahtar Oluştur" danger button (eskiyi geçersiz kılar, uyarı dialog)
  - API docs linki
  - Aylık API kullanım grafiği (basit bar chart)

FATURALAMA SAYFASI (settings/billing/page.tsx):
Bölüm 1 — Mevcut Plan:
  card-glass, gradient left border
  Plan adı (büyük, Syne) + özellikler özeti
  "Yenileme: 15 Mayıs 2025" + "İptal Et" link
  "Plan Değiştir" primary button → Pricing sayfasına git

Bölüm 2 — Kredi Yönetimi:
  Kalan kredi göstergesi (büyük sayı + progress bar)
  Aylık limit: "500'den 240 kredi kullandın"
  "Ek Kredi Satın Al" butonu:
    Modal açılır, seçenekler:
    - 500 kredi — $5
    - 2.000 kredi — $15
    - 5.000 kredi — $30
    Her seçenek kart, seçili kart highlight

Bölüm 3 — Ödeme Yöntemi:
  Kart bilgisi (masked: **** **** **** 4242, Visa logo)
  "Kart Değiştir" butonu → Stripe portal redirect
  "Fatura Detayı İndir" link

Bölüm 4 — Fatura Geçmişi:
  Tablo: Tarih | Açıklama | Tutar | Durum | PDF
  Son 6 fatura, "Tümünü Gör" link
  Her satır satın alma türüne göre ikon (plan yenileme vs kredi satın alma)
```

---

## P-12 — JOB PROGRESS & STATUS BİLEŞENİ

```
components/shared/job-progress.tsx bileşenini oluştur.
Bu bileşen hem modal hem inline kullanılabilsin (variant prop: 'modal' | 'inline' | 'toast').

MODAL VARIANT:
shadcn Dialog içinde, kapatılamaz (closeable: false, generating sırasında)

BAŞLIK: "Video oluşturuluyor..." (Syne)
Alt: "Tahmini süre: ~45 saniye"

GÖRSEL ALAN (9:16 telefon çerçevesi, ortada):
  Generating: Animated gradient mesh arka plan + merkeze spinning halka
  Done: Video thumbnail fade-in + play butonu

ADIM GÖSTERGESI (dikey timeline):
5 adım, her biri ikon + label + durum:

Step 1: 📝 "Script hazırlanıyor"
Step 2: 🎙️ "Ses sentezleniyor"  
Step 3: 🎬 "Video üretiliyor"
Step 4: ✂️ "Kurgu & kaptiyonlama"
Step 5: ☁️ "Sunucuya yükleniyor"

Durum stilleri:
  Pending: muted, ikon gri
  Active: accent rengi, ikon pulse animasyon, spinner badge
  Done: yeşil ✓, ikon yeşil, satır strike yok ama opacity düşük

Global progress bar (tüm adımlar % hesabı):
  Animasyonlu fill, gradient (violet → emerald)
  Altında: "3/5 adım tamamlandı"

Done state'e geçişte:
  Tüm adımlar yeşile döner (staggered, 0.1s arayla)
  Konfeti benzeri particle burst (CSS, basit)
  Başlık: "✅ Videon hazır!"
  2 buton: "⬇ İndir" + "🔄 Yeniden Üret"

INLINE VARIANT:
  Yatay, dar kart versiyonu (proje listesinde kullanılır)
  Thumbnail placeholder | Adım adları text | % progress

TOAST VARIANT:
  Sağ alt köşe notification
  Küçük: ikon + "İşleniyor..." + progress bar
  Done'da: yeşil ✓ + "Video hazır! Görüntüle →"

Polling logic: useJobStatus hook ile 3 saniyede bir GET /api/jobs/:id/status
WebSocket varsa socket üzerinden real-time güncelle
```

---

## P-13 — VİDEO PLAYER MODAL

```
components/shared/video-player.tsx bileşenini oluştur.

KULLANIM:
<VideoPlayer 
  src="..." 
  thumbnail="..."
  title="..."
  variant="modal" | "inline" | "card"
/>

MODAL VARIANT (shadcn Dialog):
  Tam ekran overlay, dark
  Orta: video alanı (max 390px genişlik, 9:16 oranında)
  Telefon çerçevesi efekti (rounded 40px, border 2px)
  
  KONTROLLER (kustomize):
  - Oynat/Durdur (orta büyük buton, fade)
  - Alt bar: progress bar (tıklanabilir scrubber)
  - Sol: süre "0:23 / 0:45"
  - Sağ: ses toggle, tam ekran, indirme butonu
  
  Sağ üst: X kapat
  
  Alt aksiyonlar (modal altında, video dışında):
    "⬇ MP4 İndir" | "🔗 Link Kopyala" | "📱 Paylaş" | "🔄 Yeniden Üret"

INLINE VARIANT:
  Sayfada yerleşik, thumbnail üzerine tıklayınca oynar
  Kontroller hover'da görünür

CARD VARIANT:
  Proje kartlarında kullanılan mini player
  Hover'da autoplay muted loop
  Ses açma butonu overlay'de

PAYLAŞIM PANELI:
  "Paylaş" tıklayınca alt drawer (mobile) veya popover (desktop):
  - TikTok butonu (TikTok rengi)
  - Instagram Reels butonu
  - YouTube Shorts butonu
  - WhatsApp butonu
  - Link kopyala input
```

---

## P-14 — BİLDİRİM & TOAST SİSTEMİ

```
components/shared/toast-provider.tsx ve global bildirim sistemi oluştur.

TOAST SİSTEMİ:
shadcn/sonner veya react-hot-toast kullan (sağ alt köşe)
Tüm toast türleri için wrapper fonksiyonlar:

lib/toast.ts dosyası:
  notify.success(message)  → yeşil, ✓ ikon
  notify.error(message)    → kırmızı, ✗ ikon
  notify.info(message)     → mavi, ℹ ikon
  notify.loading(message)  → spinner + progress
  notify.job(jobId)        → özel job status toast (P-12 toast variant)

ÖZEL TOAST TASARIMI:
  Arka plan: --bg-card, blur(8px) backdrop
  Sol kenarda: 4px renkli çizgi (type'a göre)
  İkon + başlık + açıklama
  Sağ üst: X kapat
  Alt: progress bar (auto-dismiss countdown)

BİLDİRİM PANELİ (header'daki zil):
  Tıklayınca Popover açılır (max-h: 400px, scroll)
  Başlık: "Bildirimler" + "Tümünü okundu işaretle" link
  
  Bildirim listesi:
    Her bildirim: ikon + başlık + alt yazı + zaman damgası
    Okunmamış: sol accent border + hafif bg highlight
    Okunmuş: normal
    
  Tipler:
    🎬 "Videon hazır!" → projeye link
    ⚡ "Kredin azalıyor (%15 kaldı)" → billing'e link
    🎉 "Pro planına geçtin!" → konfirmation
    ⚠️ "İşlem başarısız oldu" → yeniden dene link
  
  Alt: "Tüm bildirimlere bak →" link

GLOBAL STATE:
  Zustand store'a notifications array ekle
  useNotifications hook: { notifications, markRead, markAllRead, clear }
```

---

## P-15 — MOBİL RESPONSIVE & SON DOKUNUŞLAR

```
Tüm sayfaları mobile-first responsive yap. Aşağıdaki breakpoint'leri kullan:
sm: 640px, md: 768px, lg: 1024px, xl: 1280px

GENEL MOBİL KURALLAR:
- Tüm grid'ler: mobile 1-col, tablet 2-col, desktop 3-col+
- Sidebar: mobile'da hidden, alt tab bar ile replace (P-05'teki mobil nav)
- Dialog/Modal'lar: mobile'da full-screen drawer (bottom sheet)
- Tablo'lar: mobile'da card listesine dönüşür
- Font size'lar: clamp() ile fluid typography
- Touch target minimum 44x44px (WCAG)
- Tüm hover efektleri @media (hover: hover) ile wrap et

LANDING PAGE MOBİL:
  Hero: tek kolon, daha küçük mockup, CTA butonları dikey stack
  Features: 1-col grid
  Pricing teaser: stacked kartlar, scroll
  Footer: stacked, ortalanmış

DASHBOARD MOBİL:
  Header: hamburger menu → sheet açılır (shadcn Sheet)
  Alt tab bar (5 sekme) — fixed bottom
  Stat kartlar: 2-col grid
  Hızlı başlat: stacked

GENERATE MOBİL:
  Split layout → tek kolon:
    Form önce (scroll ile aşağı)
    Preview aşağıda (aspect-ratio 9:16 korunarak)
  Voice selector: full-screen modal olur
  Background selector: full-screen modal olur

SKELETON LOADING STATES:
  Tüm data-fetch bekleyen alanlarda Skeleton ekle (shadcn Skeleton)
  Proje galerisi: 6 skeleton kart
  Dashboard stats: 4 skeleton kart
  Template grid: 9 skeleton kart

ACCESSIBILITY:
  - Tüm interactive elementlerde aria-label
  - Keyboard navigation test et (Tab, Enter, Space, Escape)
  - Focus visible ring her elementte (tailwind ring-offset-2)
  - Color contrast WCAG AA minimum
  - Loading state'lerde aria-busy + role="status"

PERFORMANS:
  - Tüm görseller next/image ile (lazy loading, WebP)
  - Dinamik import: Video player, ağır modal'lar
  - Route'lara loading.tsx ekle (skeleton)
  - error.tsx ekle (her route)

SON DOKUNUŞLAR:
  - 404 sayfası: komik illüstrasyon + "Ana Sayfaya Dön"
  - Empty state'ler tutarlı illüstrasyonlarla (SVG, tema rengi)
  - Tüm formlar success state'e sahip (animasyonlu)
  - Buton loading state'leri (disabled + spinner, tüm submit butonlarda)
  - Scroll to top butonu (uzun sayfalarda, sağ alt, floating)
  - Çok ziyaret edilen sayfalarda route prefetch
  - Dark mode tam çalışıyor (next-themes, sistem tercihine göre default)
```

---

## 🔧 YARDIMCI PROMPT'LAR

### Zustand Store Kurulumu
```
lib/store.ts dosyasını oluştur. Zustand ile global state:

SLICES:
1. authSlice: user, plan, isLoading, setUser, logout
2. creditsSlice: balance, used, limit, refresh(), deduct(amount)
3. generateSlice: 
   currentJob: { id, status, progress, steps, outputUrl }
   history: Job[]
   setJob(), updateJob(), clearJob()
4. uiSlice: 
   sidebarOpen, sidebarCollapsed
   activeModal: null | 'video-player' | 'upgrade' | 'confirm-delete'
   modalData: any
   openModal(), closeModal()
5. notificationsSlice:
   items: Notification[]
   unreadCount
   addNotification(), markRead(), markAllRead()

TypeScript interface'leri types/index.ts'e yaz.
Tüm state'i localStorage'a persist et (zustand/middleware persist).
DevTools middleware ekle (development'ta).
```

### API Client Kurulumu
```
lib/api.ts dosyasını oluştur. Axios instance:

- baseURL: process.env.NEXT_PUBLIC_API_URL
- Authorization header: Bearer token (Clerk'ten)
- Request interceptor: token refresh
- Response interceptor: 
  401 → logout + login'e yönlendir
  402 → "Yetersiz kredi" modal aç (upgrade prompt)
  429 → "Rate limit" toast
  500 → Sentry'ye log + error toast
- Retry logic: 3 deneme, 1sn bekleme (network hatalarında)

Typed endpoint fonksiyonları:
  api.generate.shorts(params)
  api.generate.image(params)
  api.jobs.getStatus(jobId)
  api.projects.list(filters)
  api.projects.delete(id)
  api.credits.getBalance()
  api.user.getProfile()
  api.user.updateProfile(data)
```

### Hooks Kurulumu
```
Aşağıdaki custom hook'ları oluştur:

hooks/use-generate.ts:
  const { generate, isLoading, job, error } = useGenerate()
  - generate(params) → POST isteği at, job ID al, polling başlat
  - isLoading: boolean
  - job: current job state (Zustand'dan)
  - error: string | null

hooks/use-job-status.ts:
  const { job, isPolling } = useJobStatus(jobId)
  - 3 saniyede bir GET /api/jobs/:id/status
  - done veya failed gelince polling durdur
  - Toast tetikle

hooks/use-credits.ts:
  const { balance, used, limit, percentage, isLow } = useCredits()
  - isLow: balance < limit * 0.2 (uyarı threshold)
  - Sayfa yüklenince auto-fetch

hooks/use-keyboard.ts:
  useKeyboard({ 'cmd+k': openSearch, 'esc': closeModal })
  Global keyboard shortcut yönetimi
```

---

## 📋 COMPONENT CHECKLIST

Her bileşen tamamlandıkça işaretle:

```
LAYOUT
[ ] Logo bileşeni (sm/md/lg variant)
[ ] Sidebar (collapsed/expanded, mobile-hidden)
[ ] Header (breadcrumb, search, notif, avatar)
[ ] Mobile bottom nav
[ ] Page wrapper (fade-in animasyon)

AUTH
[ ] Login sayfası
[ ] Register sayfası
[ ] Onboarding flow (4 adım)

MARKETING
[ ] Landing hero
[ ] Features grid
[ ] How it works
[ ] Testimonials
[ ] Pricing teaser
[ ] Footer
[ ] Pricing sayfası (tam)

DASHBOARD
[ ] Dashboard ana sayfa (stats + hızlı başlat)
[ ] Shorts generator (form + preview)
[ ] Image lab (form + gallery)
[ ] Proje galerisi (grid + liste + filtre)
[ ] Template marketplace

SETTINGS
[ ] Profil settings
[ ] Bildirim settings
[ ] API key sayfası
[ ] Billing sayfası (plan + kredi + geçmiş)

SHARED
[ ] Job progress (modal/inline/toast)
[ ] Video player (modal/inline/card)
[ ] Credit badge
[ ] Toast/notification sistemi
[ ] Notification panel (popover)
[ ] Empty state bileşeni
[ ] Error boundary
[ ] Loading skeleton'lar
[ ] 404 sayfası

MOBILE
[ ] Responsive test (320px / 375px / 768px / 1280px)
[ ] Touch target kontrolü
[ ] Bottom sheet (dialog mobile variant)
[ ] Dark mode testi
```

---

*Bu prompt seti ViralForge platformunun tam frontend katmanını kapsar.*
*Her prompt bağımsız çalışır; sırayla uygula, bileşenler birbirini import eder.*
