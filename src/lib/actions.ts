"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { createClient } from "./supabase/server";
import { KOST_COOKIE, getKostAktif } from "./data";
import { BIAYA, DURASI, KHUSUS, KONDISI, SPEK_PILIHAN } from "./konstanta";
import type { Harga, Spek } from "./tipe";

export type FormState = { error?: string; fields?: Record<string, string> } | null;

const COOKIE_OPT = { path: "/", sameSite: "lax" as const, maxAge: 60 * 60 * 24 * 365 };

function teks(fd: FormData, k: string): string {
  return String(fd.get(k) ?? "").trim();
}

/** Angka bulat ≥ 0, atau null jika kosong. NaN jika tidak valid. */
function angka(fd: FormData, k: string): number | null {
  const s = teks(fd, k).replace(/[.\s]/g, "");
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : NaN;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ---------------------------------------------------------------------------
// Bisnis & kost
// ---------------------------------------------------------------------------

export async function buatBisnis(_: FormState, fd: FormData): Promise<FormState> {
  const namaBisnis = teks(fd, "nama_bisnis");
  const namaKost = teks(fd, "nama_kost");
  const alamat = teks(fd, "alamat");
  const fields: Record<string, string> = {};
  if (!namaBisnis) fields.nama_bisnis = "Nama usaha wajib diisi.";
  if (!namaKost) fields.nama_kost = "Nama kost wajib diisi.";
  if (Object.keys(fields).length) return { fields };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("buat_bisnis", {
    nama_bisnis: namaBisnis,
    nama_kost: namaKost,
    alamat_kost: alamat || null,
  });
  if (error) return { error: "Gagal menyimpan: " + error.message };

  (await cookies()).set(KOST_COOKIE, String(data), COOKIE_OPT);
  redirect("/unit");
}

export async function tambahKost(_: FormState, fd: FormData): Promise<FormState> {
  const nama = teks(fd, "nama_kost");
  const alamat = teks(fd, "alamat");
  if (!nama) return { fields: { nama_kost: "Nama kost wajib diisi." } };

  const { aktif } = await getKostAktif();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("kost")
    .insert({ bisnis_id: aktif.bisnis_id, nama, alamat: alamat || null })
    .select("id")
    .single();
  if (error) return { error: "Gagal menyimpan: " + error.message };

  (await cookies()).set(KOST_COOKIE, data.id, COOKIE_OPT);
  redirect("/unit");
}

export async function pilihKost(fd: FormData) {
  const id = teks(fd, "kost_id");
  if (!UUID.test(id)) return;
  const { daftar } = await getKostAktif();
  if (!daftar.some((k) => k.id === id)) return;
  (await cookies()).set(KOST_COOKIE, id, COOKIE_OPT);
  refresh();
}

// ---------------------------------------------------------------------------
// Tipe kamar
// ---------------------------------------------------------------------------

function bacaHarga(fd: FormData, fields: Record<string, string>): Harga {
  const harga: Harga = {};
  for (const d of DURASI) {
    if (fd.get(`harga_on_${d.key}`) !== "on") continue;
    const n = angka(fd, `harga_${d.key}`);
    if (n === null || Number.isNaN(n) || n <= 0) {
      fields[`harga_${d.key}`] = `Isi harga ${d.label.toLowerCase()} atau matikan centangnya.`;
    } else {
      harga[d.key] = n;
    }
  }
  return harga;
}

export async function simpanTipe(_: FormState, fd: FormData): Promise<FormState> {
  const id = teks(fd, "id");
  const nama = teks(fd, "nama");
  const keterangan = teks(fd, "keterangan");
  const fields: Record<string, string> = {};
  if (!nama) fields.nama = "Nama tipe wajib diisi.";
  const deposit = angka(fd, "deposit");
  if (Number.isNaN(deposit)) fields.deposit = "Deposit harus angka.";
  const harga = bacaHarga(fd, fields);
  if (Object.keys(fields).length) return { fields };

  const { aktif } = await getKostAktif();
  const supabase = await createClient();
  const row = { nama, keterangan: keterangan || null, deposit, harga };
  const { error } = id
    ? await supabase.from("tipe_kamar").update(row).eq("id", id).eq("kost_id", aktif.id)
    : await supabase.from("tipe_kamar").insert({ ...row, kost_id: aktif.id });
  if (error) {
    if (error.code === "23505") return { fields: { nama: "Nama tipe ini sudah ada." } };
    return { error: "Gagal menyimpan: " + error.message };
  }
  redirect("/unit/tipe");
}

// ---------------------------------------------------------------------------
// Kamar
// ---------------------------------------------------------------------------

export async function simpanKamar(_: FormState, fd: FormData): Promise<FormState> {
  const id = teks(fd, "id");
  const fields: Record<string, string> = {};

  const nomor = teks(fd, "nomor");
  const tipe_id = teks(fd, "tipe_id");
  const lantai = teks(fd, "lantai");
  const khusus = teks(fd, "khusus") || "Campur";
  const kondisi = teks(fd, "kondisi") || "normal";

  if (!nomor) fields.nomor = "Nomor kamar wajib diisi.";
  if (!UUID.test(tipe_id)) fields.tipe_id = "Pilih tipe kamar.";
  if (!lantai) fields.lantai = "Lantai / blok wajib diisi.";
  if (!(KHUSUS as readonly string[]).includes(khusus)) fields.khusus = "Pilihan tidak dikenal.";
  if (!KONDISI.some((k) => k.key === kondisi)) fields.kondisi = "Pilihan tidak dikenal.";

  const kapasitas = angka(fd, "kapasitas") ?? 1;
  if (Number.isNaN(kapasitas) || kapasitas < 1) fields.kapasitas = "Minimal 1 orang.";
  const tambah_orang = angka(fd, "tambah_orang");
  if (Number.isNaN(tambah_orang)) fields.tambah_orang = "Harus angka.";
  const deposit = angka(fd, "deposit");
  if (Number.isNaN(deposit)) fields.deposit = "Harus angka.";

  const harga = bacaHarga(fd, fields);
  if (!Object.keys(harga).length && !Object.keys(fields).some((k) => k.startsWith("harga_"))) {
    fields.harga = "Minimal satu harga wajib diisi.";
  }

  const biaya: Record<string, number> = {};
  for (const b of BIAYA) {
    if (fd.get(`biaya_on_${b.key}`) !== "on") continue;
    const n = angka(fd, `biaya_${b.key}`);
    if (n === null || Number.isNaN(n)) fields[`biaya_${b.key}`] = `Isi nominal ${b.label.toLowerCase()} atau matikan.`;
    else biaya[b.key] = n;
  }

  const spek: Spek = {};
  for (const k of ["pjg", "lbr"] as const) {
    const s = teks(fd, k).replace(",", ".");
    if (s === "") continue;
    const n = Number(s);
    if (!Number.isFinite(n) || n <= 0) fields[k] = "Harus angka, mis. 3.5";
    else spek[k] = n;
  }
  for (const k of Object.keys(SPEK_PILIHAN) as (keyof typeof SPEK_PILIHAN)[]) {
    const v = teks(fd, k);
    const ok = (SPEK_PILIHAN[k] as readonly (readonly [string, string])[]).some(([val]) => val === v);
    if (v && ok) spek[k] = v;
  }
  const perabot = fd.getAll("perabot").map(String).map((s) => s.trim()).filter(Boolean);
  const elek = fd.getAll("elek").map(String).map((s) => s.trim()).filter(Boolean);
  if (perabot.length) spek.perabot = [...new Set(perabot)];
  if (elek.length) spek.elek = [...new Set(elek)];

  if (Object.keys(fields).length) return { error: "Periksa isian yang ditandai.", fields };

  const { aktif } = await getKostAktif();
  const supabase = await createClient();
  const row = {
    nomor,
    tipe_id,
    lantai,
    khusus,
    kapasitas,
    tambah_orang,
    harga,
    deposit,
    spek,
    biaya,
    kondisi,
    ket_perbaikan: kondisi === "perbaikan" ? teks(fd, "ket_perbaikan") || null : null,
    catatan: teks(fd, "catatan") || null,
  };

  const { error } = id
    ? await supabase.from("kamar").update(row).eq("id", id).eq("kost_id", aktif.id)
    : await supabase.from("kamar").insert({ ...row, kost_id: aktif.id });

  if (error) {
    if (error.code === "23505") return { error: "Periksa isian yang ditandai.", fields: { nomor: `Kamar ${nomor} sudah ada.` } };
    return { error: "Gagal menyimpan: " + error.message };
  }
  redirect("/unit");
}
