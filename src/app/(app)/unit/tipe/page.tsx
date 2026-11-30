import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getKamar, getKostAktif, getTipeKamar } from "@/lib/data";
import { DURASI } from "@/lib/konstanta";
import { rupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Tipe kamar" };

export default function TipePage() {
  return (
    <div>
      <div className="flex items-end gap-3 mb-4">
        <div className="mr-auto">
          <h1 className="text-xl font-bold">Tipe kamar</h1>
          <p className="text-sm text-redup">Misalnya Reguler, Premium, VIP, atau Kamar Pasutri.</p>
        </div>
        <Link href="/unit/tipe/baru" className="btn btn-pri">+ Tipe</Link>
      </div>
      <Suspense fallback={<p className="text-redup">Memuat…</p>}>
        <Daftar />
      </Suspense>
    </div>
  );
}

async function Daftar() {
  const { aktif } = await getKostAktif();
  const [tipe, kamar] = await Promise.all([getTipeKamar(aktif.id), getKamar(aktif.id)]);
  if (tipe.length === 0) return <p className="text-redup">Belum ada tipe kamar di {aktif.nama}.</p>;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {tipe.map((t) => {
        const jml = kamar.filter((k) => k.tipe_id === t.id).length;
        return (
          <li key={t.id}>
            <Link href={`/unit/tipe/${t.id}`} className="block bg-white border border-garis rounded-xl p-4 hover:border-navy">
              <div className="flex justify-between gap-2">
                <span className="font-bold">{t.nama}</span>
                <span className="text-sm text-redup">{jml} kamar</span>
              </div>
              {t.keterangan && <p className="text-sm text-redup mt-1">{t.keterangan}</p>}
              <dl className="text-sm mt-2 grid grid-cols-[auto_1fr] gap-x-3">
                {DURASI.filter((d) => t.harga[d.key] != null).map((d) => (
                  <div key={d.key} className="contents">
                    <dt className="text-redup">{d.label}</dt>
                    <dd className="font-semibold">{rupiah(t.harga[d.key])}</dd>
                  </div>
                ))}
                {t.deposit != null && (
                  <>
                    <dt className="text-redup">Deposit</dt>
                    <dd className="font-semibold">{rupiah(t.deposit)}</dd>
                  </>
                )}
              </dl>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
