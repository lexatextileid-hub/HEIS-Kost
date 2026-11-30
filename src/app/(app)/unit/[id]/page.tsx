import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getKamar, getKostAktif, getTipeKamar } from "@/lib/data";
import { FormKamar } from "@/components/form-kamar";

export const metadata: Metadata = { title: "Ubah kamar" };

export default function KamarUbahPage({ params }: PageProps<"/unit/[id]">) {
  return (
    <div className="max-w-3xl">
      <Suspense fallback={<p className="text-redup">Memuat…</p>}>
        <Isi params={params} />
      </Suspense>
    </div>
  );
}

async function Isi({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { aktif } = await getKostAktif();
  const [tipe, semua] = await Promise.all([getTipeKamar(aktif.id), getKamar(aktif.id)]);
  const kamar = semua.find((k) => k.id === id);
  if (!kamar) notFound();
  const lantai = [...new Set(semua.map((k) => k.lantai))].sort((a, b) => a.localeCompare(b, "id", { numeric: true }));
  return (
    <>
      <h1 className="text-xl font-bold mb-4">Ubah kamar {kamar.nomor}</h1>
      <FormKamar tipe={tipe} kamar={kamar} daftarLantai={lantai} />
    </>
  );
}
