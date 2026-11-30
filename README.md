# HEIS Kost

Aplikasi pengelola kost: satu pemilik bisa punya beberapa kost. Dibangun dengan Next.js 16, TypeScript, Tailwind 4, dan Supabase (login Google, database Postgres dengan Row Level Security).

Tahap saat ini: **B1 · Fondasi + Monitor Unit**

- Masuk dengan Google
- Data usaha dan kost pertama, tambah kost, pilih kost aktif
- Tipe kamar: daftar, tambah, ubah (harga saran per durasi, deposit saran)
- Monitor Unit: daftar kamar per lantai, filter status, cari nomor, tambah dan ubah kamar
- Tampilan desktop (menu samping) dan ponsel (menu bawah), bisa dipasang sebagai aplikasi (manifest)

## Menjalankan di komputer

Butuh Node.js 20 atau lebih baru.

```bash
npm install
cp .env.example .env.local   # lalu isi nilainya
npm run dev
```

Buka http://localhost:3000.

## Menyiapkan Supabase

1. Buat proyek di https://supabase.com/dashboard.
2. Pasang struktur database: buka **SQL Editor**, tempel isi `supabase/migrations/20261201000000_b1_fondasi.sql`, lalu **Run**.
   Atau dengan Supabase CLI: `supabase link --project-ref <ref>` lalu `supabase db push`.
3. Salin **Project URL** dan **Publishable key** (Project Settings → API) ke `.env.local`.

### Login Google

1. Di Google Cloud Console → APIs & Services → Credentials, buat **OAuth client ID** jenis *Web application*.
   - Authorized redirect URI: `https://<ref>.supabase.co/auth/v1/callback`
2. Di Supabase → Authentication → Sign In / Providers → **Google**: aktifkan, isi Client ID dan Client Secret.
3. Di Supabase → Authentication → URL Configuration:
   - Site URL: alamat produksi, mis. `https://heis-kost.vercel.app`
   - Redirect URLs: `http://localhost:3000/auth/callback` dan `https://<domain-produksi>/auth/callback`

## Deploy ke Vercel

1. Import repo ini di Vercel.
2. Isi Environment Variables: `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Deploy, lalu tambahkan domain produksi ke Redirect URLs Supabase (langkah di atas).

## Struktur

```
src/
  proxy.ts                  menyegarkan sesi & mengarahkan ke /login bila belum masuk
  lib/supabase/             klien Supabase (browser, server, proxy)
  lib/data.ts               baca data (kost aktif, tipe kamar, kamar)
  lib/actions.ts            simpan data (server actions) + validasi
  app/login, app/auth       login Google, callback, keluar
  app/mulai                 data usaha dan kost pertama
  app/(app)/unit            Monitor Unit, tambah/ubah kamar, tipe kamar
  app/(app)/kost/baru       tambah kost
supabase/migrations/        struktur database + RLS
```

## Keamanan data

Setiap tabel memakai Row Level Security. Pengguna hanya bisa melihat dan mengubah data milik usaha tempat ia menjadi anggota. Kunci rahasia tidak pernah disimpan di repo; `.env*` diabaikan git.
