# KitSwap — by Mikyle

## Menjalankan (Node.js 20.9+)
1. `npm install`
2. `cp .env.example .env.local`, lalu isi `GEMINI_API_KEY` (dari Google AI Studio). Model gambar ini butuh billing aktif.
3. `npm run dev`, buka http://localhost:3000

## Online (Vercel)
Upload ke GitHub, import di Vercel, tambahkan `GEMINI_API_KEY` di Environment Variables.

## Catatan
- Supabase tidak dipakai karena tidak ada data yang perlu disimpan.
- Tidak ada persentase progres: API tidak menyediakannya. Teks tahapan hanya animasi.
- Sebelum dibagikan ke publik, tambahkan rate limit pada `/api/swap` agar tagihan API tidak membengkak.
- Logo dan tulisan kecil hasil AI bisa tidak persis.
