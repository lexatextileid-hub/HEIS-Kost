-- HEIS Kost · B1 Fondasi
-- Tabel: bisnis, anggota, kost, tipe_kamar, kamar + Row Level Security.
-- Satu bisnis (pemilik) bisa punya lebih dari satu kost.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tabel
-- ---------------------------------------------------------------------------

create table public.bisnis (
  id          uuid primary key default gen_random_uuid(),
  nama        text not null check (length(trim(nama)) > 0),
  logo_url    text,
  dibuat_oleh uuid not null default auth.uid() references auth.users (id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.anggota (
  bisnis_id  uuid not null references public.bisnis (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  peran      text not null default 'staf' check (peran in ('pemilik', 'admin', 'staf')),
  created_at timestamptz not null default now(),
  primary key (bisnis_id, user_id)
);
create index anggota_user_idx on public.anggota (user_id);

create table public.kost (
  id         uuid primary key default gen_random_uuid(),
  bisnis_id  uuid not null references public.bisnis (id) on delete cascade,
  nama       text not null check (length(trim(nama)) > 0),
  alamat     text,
  telepon    text,
  logo_url   text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index kost_bisnis_idx on public.kost (bisnis_id);

create table public.tipe_kamar (
  id          uuid primary key default gen_random_uuid(),
  kost_id     uuid not null references public.kost (id) on delete cascade,
  nama        text not null check (length(trim(nama)) > 0),
  keterangan  text,
  deposit     bigint check (deposit is null or deposit >= 0),
  -- harga saran per durasi: {"harian":..,"mingguan":..,"bulanan":..,"enam":..,"tahunan":..}
  harga       jsonb not null default '{}'::jsonb,
  urutan      int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (kost_id, nama)
);
create index tipe_kamar_kost_idx on public.tipe_kamar (kost_id);

create table public.kamar (
  id            uuid primary key default gen_random_uuid(),
  kost_id       uuid not null references public.kost (id) on delete cascade,
  tipe_id       uuid not null references public.tipe_kamar (id) on delete restrict,
  nomor         text not null check (length(trim(nomor)) > 0),
  lantai        text not null check (length(trim(lantai)) > 0),
  khusus        text not null default 'Campur' check (khusus in ('Campur', 'Putra', 'Putri', 'Pasutri')),
  kapasitas     int not null default 1 check (kapasitas >= 1),
  tambah_orang  bigint check (tambah_orang is null or tambah_orang >= 0),
  -- harga per durasi yang tersedia, sama bentuknya dengan tipe_kamar.harga
  harga         jsonb not null default '{}'::jsonb,
  deposit       bigint check (deposit is null or deposit >= 0),
  -- spesifikasi & fasilitas dalam kamar (ukuran, kamar mandi, AC, perabot, ...)
  spek          jsonb not null default '{}'::jsonb,
  -- biaya tambahan bulanan: {"listrik":150000,"wifi":50000,...}
  biaya         jsonb not null default '{}'::jsonb,
  -- status hunian diubah oleh alur Check-in / Booking / Check-out (tahap berikutnya)
  status        text not null default 'kosong' check (status in ('kosong', 'terisi', 'booking')),
  kondisi       text not null default 'normal' check (kondisi in ('normal', 'perbaikan', 'nonaktif')),
  ket_perbaikan text,
  catatan       text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (kost_id, nomor)
);
create index kamar_kost_idx on public.kamar (kost_id);
create index kamar_tipe_idx on public.kamar (tipe_id);

-- tipe kamar harus milik kost yang sama dengan kamarnya
create or replace function public.cek_tipe_kamar_sama_kost()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.tipe_kamar t where t.id = new.tipe_id and t.kost_id = new.kost_id
  ) then
    raise exception 'Tipe kamar bukan milik kost ini';
  end if;
  return new;
end;
$$;

create trigger kamar_cek_tipe
before insert or update of tipe_id, kost_id on public.kamar
for each row execute function public.cek_tipe_kamar_sama_kost();

-- updated_at otomatis
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger bisnis_updated_at before update on public.bisnis
for each row execute function public.set_updated_at();
create trigger kost_updated_at before update on public.kost
for each row execute function public.set_updated_at();
create trigger tipe_kamar_updated_at before update on public.tipe_kamar
for each row execute function public.set_updated_at();
create trigger kamar_updated_at before update on public.kamar
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Fungsi bantu RLS (security definer supaya tidak memicu RLS berulang)
-- ---------------------------------------------------------------------------

create or replace function public.anggota_bisnis(b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.anggota a
    where a.bisnis_id = b and a.user_id = (select auth.uid())
  );
$$;

create or replace function public.pemilik_bisnis(b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.anggota a
    where a.bisnis_id = b and a.user_id = (select auth.uid()) and a.peran = 'pemilik'
  );
$$;

create or replace function public.anggota_kost(k uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.kost ko
    join public.anggota a on a.bisnis_id = ko.bisnis_id
    where ko.id = k and a.user_id = (select auth.uid())
  );
$$;

revoke all on function public.anggota_bisnis(uuid) from public, anon;
revoke all on function public.pemilik_bisnis(uuid) from public, anon;
revoke all on function public.anggota_kost(uuid) from public, anon;
grant execute on function public.anggota_bisnis(uuid) to authenticated;
grant execute on function public.pemilik_bisnis(uuid) to authenticated;
grant execute on function public.anggota_kost(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Membuat bisnis baru + kost pertama dalam satu langkah
-- (pembuat otomatis menjadi pemilik)
-- ---------------------------------------------------------------------------

create or replace function public.buat_bisnis(nama_bisnis text, nama_kost text, alamat_kost text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  b_id uuid;
  k_id uuid;
begin
  if uid is null then
    raise exception 'Harus masuk dulu';
  end if;

  insert into public.bisnis (nama, dibuat_oleh) values (trim(nama_bisnis), uid) returning id into b_id;
  insert into public.anggota (bisnis_id, user_id, peran) values (b_id, uid, 'pemilik');
  insert into public.kost (bisnis_id, nama, alamat)
    values (b_id, trim(nama_kost), nullif(trim(coalesce(alamat_kost, '')), ''))
    returning id into k_id;

  return k_id;
end;
$$;

revoke all on function public.buat_bisnis(text, text, text) from public, anon;
grant execute on function public.buat_bisnis(text, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.bisnis     enable row level security;
alter table public.anggota    enable row level security;
alter table public.kost       enable row level security;
alter table public.tipe_kamar enable row level security;
alter table public.kamar      enable row level security;

-- bisnis: anggota boleh lihat; hanya pemilik boleh ubah. Pembuatan lewat buat_bisnis().
create policy "bisnis: anggota lihat" on public.bisnis
  for select to authenticated using (public.anggota_bisnis(id));
create policy "bisnis: pemilik ubah" on public.bisnis
  for update to authenticated using (public.pemilik_bisnis(id)) with check (public.pemilik_bisnis(id));

-- anggota: sesama anggota boleh lihat; hanya pemilik boleh kelola.
create policy "anggota: anggota lihat" on public.anggota
  for select to authenticated using (public.anggota_bisnis(bisnis_id));
create policy "anggota: pemilik tambah" on public.anggota
  for insert to authenticated with check (public.pemilik_bisnis(bisnis_id));
create policy "anggota: pemilik ubah" on public.anggota
  for update to authenticated using (public.pemilik_bisnis(bisnis_id)) with check (public.pemilik_bisnis(bisnis_id));
create policy "anggota: pemilik hapus" on public.anggota
  for delete to authenticated using (public.pemilik_bisnis(bisnis_id));

-- kost: anggota boleh lihat; pemilik boleh tambah/ubah/hapus.
create policy "kost: anggota lihat" on public.kost
  for select to authenticated using (public.anggota_bisnis(bisnis_id));
create policy "kost: pemilik tambah" on public.kost
  for insert to authenticated with check (public.pemilik_bisnis(bisnis_id));
create policy "kost: pemilik ubah" on public.kost
  for update to authenticated using (public.pemilik_bisnis(bisnis_id)) with check (public.pemilik_bisnis(bisnis_id));
create policy "kost: pemilik hapus" on public.kost
  for delete to authenticated using (public.pemilik_bisnis(bisnis_id));

-- tipe_kamar & kamar: semua anggota bisnis pemilik kost boleh lihat, tambah, ubah, hapus.
create policy "tipe_kamar: anggota lihat" on public.tipe_kamar
  for select to authenticated using (public.anggota_kost(kost_id));
create policy "tipe_kamar: anggota tambah" on public.tipe_kamar
  for insert to authenticated with check (public.anggota_kost(kost_id));
create policy "tipe_kamar: anggota ubah" on public.tipe_kamar
  for update to authenticated using (public.anggota_kost(kost_id)) with check (public.anggota_kost(kost_id));
create policy "tipe_kamar: anggota hapus" on public.tipe_kamar
  for delete to authenticated using (public.anggota_kost(kost_id));

create policy "kamar: anggota lihat" on public.kamar
  for select to authenticated using (public.anggota_kost(kost_id));
create policy "kamar: anggota tambah" on public.kamar
  for insert to authenticated with check (public.anggota_kost(kost_id));
create policy "kamar: anggota ubah" on public.kamar
  for update to authenticated using (public.anggota_kost(kost_id)) with check (public.anggota_kost(kost_id));
create policy "kamar: anggota hapus" on public.kamar
  for delete to authenticated using (public.anggota_kost(kost_id));

-- Hak tabel untuk peran authenticated (anon tidak diberi akses apa pun)
revoke all on public.bisnis, public.anggota, public.kost, public.tipe_kamar, public.kamar from anon;
grant select, update on public.bisnis to authenticated;
grant select, insert, update, delete on public.anggota, public.kost, public.tipe_kamar, public.kamar to authenticated;
