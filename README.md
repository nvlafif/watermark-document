# Watermark Document

Aplikasi web **100% client-side & offline-first (PWA)** untuk menambahkan watermark pada dokumen penting dan privasi (seperti KTP, SIM, paspor, atau berkas PDF) langsung di browser pengguna—**tanpa mengunggah file ke server mana pun**.

## Fitur Utama

- **100% Client-Side & Privasi Terjaga** — Seluruh proses pembacaan, pemberian watermark, hingga ekspor file dijalankan di memori browser (HTML5 Canvas API). File tidak pernah dikirim atau disimpan ke server.
- **Metadata Otomatis Terhapus** — Saat gambar dirender ulang ke canvas, metadata EXIF asli (seperti lokasi GPS dan tipe perangkat) ikut terhapus.
- **Dukungan Offline (PWA)** — Setelah dibuka sekali, aplikasi dapat di-install dan digunakan kembali **100% tanpa koneksi internet** berkat `vite-plugin-pwa`.
- **Multi-Format Input & Output** — Mendukung input **JPG, PNG, dan PDF** (termasuk PDF multi-halaman) dengan opsi ekspor ke **PNG, JPG, atau PDF**.
- **Kustomisasi Lengkap** — Atur teks watermark, ukuran font, kemiringan (derajat), transparansi (*opacity*), warna teks, serta jarak antar pola watermark secara *real-time*.
- **Live Preview Interaktif** — Dilengkapi fitur **Drag & Drop**, navigasi halaman PDF, **Zoom (50%–150%)**, dan mode **Layar Penuh (Fullscreen)**.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Typography & Icons:** Poppins (`@fontsource/poppins` — dibundel lokal agar tetap offline), Lucide React
- **Pengolahan Dokumen:**
  - HTML5 `<canvas>` API (pemberian watermark & render gambar)
  - `pdfjs-dist` (membaca & merender halaman PDF secara lokal)
  - `pdf-lib` (mengekspor dokumen kembali ke format PDF)
- **Offline / PWA:** `vite-plugin-pwa` (Workbox precaching)

## Struktur Folder

```text
watermark-document/
├── public/
│   ├── icon-192.png          # Ikon PWA 192x192
│   └── icon-512.png          # Ikon PWA 512x512
├── src/
│   ├── utils/
│   │   ├── drawWatermark.ts  # Logika gambar pola watermark diagonal (Canvas)
│   │   └── pdfHelper.ts      # Pembaca input PDF & ekspor multi-halaman ke PDF
│   ├── App.tsx               # UI utama, state, navigasi & kontrol watermark
│   ├── index.css             # Konfigurasi Tailwind & custom slider
│   └── main.tsx              # Entry point & import font Poppins lokal
├── index.html
├── package.json
└── vite.config.ts            # Konfigurasi Vite, Tailwind & PWA offline
