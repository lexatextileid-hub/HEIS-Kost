import type { Metadata } from "next";
import { Suspense } from "react";
import { getKamar, getKostAktif, getTipeKamar } from "@/lib/data";
import { MonitorUnit } from "./monitor-unit";

export const metadata: Metadata = { title: "Monitor Unit" };

export default function UnitPage() {
  return (
    <Suspense fallback={<p className="text-redup">Memuat kamar…</p>}>
      <Isi />
    </Suspense>
  );
}

async function Isi() {
  const { aktif } = await getKostAktif();
  const [tipe, kamar] = await Promise.all([getTipeKamar(aktif.id), getKamar(aktif.id)]);
  return <MonitorUnit kost={aktif.nama} tipe={tipe} kamar={kamar} />;
}
