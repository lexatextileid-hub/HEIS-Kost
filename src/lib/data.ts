import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import type { Kamar, Kost, TipeKamar } from "./tipe";

export const KOST_COOKIE = "heis_kost";

export async function getUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");
  return data.user;
}

/** Semua kost yang bisa diakses pengguna + kost yang sedang dipilih. */
export async function getKostAktif(): Promise<{ daftar: Kost[]; aktif: Kost }> {
  await getUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("kost")
    .select("id, bisnis_id, nama, alamat")
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  const daftar = (data ?? []) as Kost[];
  if (daftar.length === 0) redirect("/mulai");
  const pilihan = (await cookies()).get(KOST_COOKIE)?.value;
  const aktif = daftar.find((k) => k.id === pilihan) ?? daftar[0];
  return { daftar, aktif };
}

export async function getTipeKamar(kostId: string): Promise<TipeKamar[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tipe_kamar")
    .select("id, kost_id, nama, keterangan, deposit, harga, urutan")
    .eq("kost_id", kostId)
    .order("urutan")
    .order("nama");
  if (error) throw new Error(error.message);
  return (data ?? []) as TipeKamar[];
}

export async function getKamar(kostId: string): Promise<Kamar[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("kamar")
    .select("*")
    .eq("kost_id", kostId);
  if (error) throw new Error(error.message);
  return (data ?? []) as Kamar[];
}

