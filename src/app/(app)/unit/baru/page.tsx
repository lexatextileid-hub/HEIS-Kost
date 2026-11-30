import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getKamar, getKostAktif, getTipeKamar } from "@/lib/data";
import { FormKamar } from "@/components/form-kamar";

export const metadata: Metadata = { title: "Tambah kamar" };

export default function KamarBaruPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-xl font-bold mb-4">Tambah kamar</h1>
      <Suspense fallback={<p className="text-redup">Memuat…</p>}>
        <Isi />
      </Suspense>
    </div>
  );
}

async function Isi() {
  const { aktif } = await getKostAktif();
  const [tipe, kamar] = await Promise.all([getTipeKamar(aktif.id), getKamar(aktif.id)]);
  if (tipe.length === 0) redirect("/unit/tipe/baru");
  const lantai = [...new Set(kamar.map((k) => k.lantai))].sort((a, b) => a.localeCompare(b, "id", { numeric: true }));
  return <FormKamar tipe={tipe} daftarLantai={lantai} />;
}
