import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getKostAktif, getTipeKamar } from "@/lib/data";
import { FormTipe } from "@/components/form-tipe";

export const metadata: Metadata = { title: "Ubah tipe kamar" };

export default function TipeUbahPage({ params }: PageProps<"/unit/tipe/[id]">) {
  return (
    <div className="max-w-2xl">
      <Suspense fallback={<p className="text-redup">Memuat…</p>}>
        <Isi params={params} />
      </Suspense>
    </div>
  );
}

async function Isi({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { aktif } = await getKostAktif();
  const tipe = (await getTipeKamar(aktif.id)).find((t) => t.id === id);
  if (!tipe) notFound();
  return (
    <>
      <h1 className="text-xl font-bold mb-4">Ubah tipe {tipe.nama}</h1>
      <div className="bg-white border border-garis rounded-xl p-5">
        <FormTipe tipe={tipe} />
      </div>
    </>
  );
}
