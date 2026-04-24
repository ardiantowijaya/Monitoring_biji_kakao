# TODO: Tambah Logo di Samping Kiri KakaoMonitor

## Informasi yang Dikumpulkan
- File logo: `frontend/css/img/logo.png`
- Teks "KakaoMonitor" muncul di:
  - `frontend/index.html` — navigasi landing page & footer
  - `frontend/dashboard.html` — navbar dashboard
- Saat ini di sebelah kiri teks ada emoji 🍫 yang di-styling dengan CSS

## Plan
1. **Edit `frontend/index.html`**
   - Navigasi: ganti `<div class="logo-icon">🍫</div>` dengan `<img src="css/img/logo.png" alt="Logo" class="logo-img">`
   - Footer: ganti `<div class="logo-icon">🍫</div>` dengan `<img src="css/img/logo.png" alt="Logo" class="logo-img">`
2. **Edit `frontend/dashboard.html`**
   - Ganti `<div class="brand-icon">🍫</div>` dengan `<img src="css/img/logo.png" alt="Logo" class="brand-logo-img">`
3. **Edit `frontend/css/landing.css`**
   - Tambahkan style `.logo-img { height: 44px; width: auto; border-radius: 12px; object-fit: contain; }`
4. **Edit `frontend/css/style.css`**
   - Tambahkan style `.brand-logo-img { height: 44px; width: auto; border-radius: 8px; object-fit: contain; }`

## File Dependensi yang Diedit
- `frontend/index.html`
- `frontend/dashboard.html`
- `frontend/css/style.css`
- `frontend/css/landing.css`

## Langkah Setelah Edit
- Verifikasi tampilan logo di browser (index.html dan dashboard.html)

