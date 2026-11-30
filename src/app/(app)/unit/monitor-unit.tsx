"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DURASI, KONDISI, STATUS } from "@/lib/konstanta";
import { rupiah } from "@/lib/format";
import type { Kamar, TipeKamar } from "@/lib/tipe";

type Filter = "" | "kosong" | "terisi" | "booking" | "perbaikan" | "nonaktif";

/** Status yang tampil: kondisi perbaikan/nonaktif mengalahkan status hunian kosong. */
export function statusTampil(k: Kamar): { kelas: string; label: string } {
  if (k.kondisi === "perbaikan") return { kelas: "s-perbaikan", label: "Perbaikan" };
  if (k.kondisi === "nonaktif" && k.status === "kosong") return { kelas: "s-nonaktif", label: "Tidak disewakan" };
  const s = STATUS.find((x) => x.key === k.status);
  return { kelas: `s-${k.status}`, label: s?.label ?? k.status };
}

function cocok(k: Kamar, f: Filter) {
  if (!f) return true;
  if (f === "perbaikan" || f === "nonaktif") return k.kondisi === f;
  return k.status === f;
}

const urutNomor = (a: string, b: string) => a.localeCompare(b, "id", { numeric: true });

export function MonitorUnit({ kost, tipe, kamar }: { kost: string; tipe: TipeKamar[]; kamar: Kamar[] }) {
  const [q, setQ] = useState("");
  const [f, setF] = useState<Filter>("");
  const [lantai, setLantai] = useState("");

  const tipeById = useMemo(() => new Map(tipe.map((t) => [t.id, t])), [tipe]);
  const daftarLantai = useMemo(() => [...new Set(kamar.map((k) => k.lantai))].sort(urutNomor), [kamar]);

  const hitung = useMemo(() => {
    const c: Record<Filter, number> = { "": kamar.length, kosong: 0, terisi: 0, booking: 0, perbaikan: 0, nonaktif: 0 };
    for (const k of kamar) {
      c[k.status as Filter]++;
      if (k.kondisi !== "normal") c[k.kondisi as Filter]++;
    }
    return c;
  }, [kamar]);

  const kelompok = useMemo(() => {
    const kata = q.trim().toLowerCase();
    const hasil = kamar
      .filter((k) => cocok(k, f))
      .filter((k) => !lantai || k.lantai === lantai)
      .filter((k) => !kata || k.nomor.toLowerCase().includes(kata))
      .sort((a, b) => urutNomor(a.nomor, b.nomor));
    const m = new Map<string, Kamar[]>();
    for (const k of hasil) m.set(k.lantai, [...(m.get(k.lantai) ?? []), k]);
    return [...m.entries()].sort((a, b) => urutNomor(a[0], b[0]));
  }, [kamar, f, lantai, q]);

  const chips: { key: Filter; label: string }[] = [
    { key: "", label: "Semua" },
    ...STATUS.map((s) => ({ key: s.key as Filter, label: s.label })),
    { key: "perbaikan", label: "Perbaikan" },
    { key: "nonaktif", label: KONDISI[2].label },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3 mb-4">
        <div className="mr-auto">
          <h1 className="text-xl font-bold">Monitor Unit</h1>
          <p className="text-sm text-redup">{kost} · {kamar.length} kamar</p>
        </div>
        {tipe.length > 0 && (
          <Link href="/unit/baru" className="btn btn-pri hidden md:inline-flex">+ Tambah kamar</Link>
        )}
      </div>

      {tipe.length === 0 ? (
        <Kosong
          judul="Buat tipe kamar dulu"
          isi="Setiap kamar memakai satu tipe, misalnya Reguler atau Premium. Harga tipe otomatis terisi saat menambah kamar."
          href="/unit/tipe/baru"
          tombol="Buat tipe kamar"
        />
      ) : kamar.length === 0 ? (
        <Kosong judul="Belum ada kamar" isi="Tambahkan kamar pertama untuk kost ini." href="/unit/baru" tombol="+ Tambah kamar" />
      ) : (
        <>
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0" role="group" aria-label="Filter status">
            {chips.map((c) => (
              <button
                key={c.key || "semua"}
                type="button"
                onClick={() => setF(c.key)}
                aria-pressed={f === c.key}
                className={`shrink-0 rounded-full border px-4 h-9 text-sm font-medium ${f === c.key ? "bg-navy border-navy text-white" : "bg-white border-[#d0d5dd] text-[#344054]"}`}
              >
                {c.label} <span className="opacity-75">{hitung[c.key]}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-2 mt-3 mb-5">
            <input
              type="search"
              className="inp flex-1"
              placeholder="Cari nomor kamar"
              aria-label="Cari nomor kamar"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            {daftarLantai.length > 1 && (
              <select className="inp !w-auto" aria-label="Filter lantai" value={lantai} onChange={(e) => setLantai(e.target.value)}>
                <option value="">Semua lantai</option>
                {daftarLantai.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            )}
          </div>

          {kelompok.length === 0 && <p className="text-redup">Tidak ada kamar yang cocok dengan filter.</p>}

          {kelompok.map(([lt, isi]) => (
            <section key={lt} className="mb-6">
              <h2 className="text-sm font-semibold text-redup mb-2">{lt} <span className="font-normal">· {isi.length} kamar</span></h2>
              <ul className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                {isi.map((k) => {
                  const st = statusTampil(k);
                  const t = tipeById.get(k.tipe_id);
                  // Tampilkan harga bulanan; jika tidak ada, harga durasi pertama yang tersedia.
                  const d = k.harga.bulanan != null ? DURASI[2] : DURASI.find((x) => k.harga[x.key] != null);
                  return (
                    <li key={k.id}>
                      <Link href={`/unit/${k.id}`} className="block bg-white border border-garis rounded-xl p-3 hover:border-navy h-full">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-lg font-bold">{k.nomor}</span>
                          <span className={`${st.kelas} rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap`}>{st.label}</span>
                        </div>
                        <div className="text-sm text-redup mt-1 truncate">{t?.nama ?? "—"} · {k.khusus}</div>
                        <div className="text-sm font-semibold mt-1">
                          {d ? <>{rupiah(k.harga[d.key])}<span className="font-normal text-redup">{d.satuan}</span></> : "—"}
                        </div>
                        {k.kondisi === "perbaikan" && k.ket_perbaikan && (
                          <div className="text-xs text-[#791f1f] mt-1 line-clamp-2">{k.ket_perbaikan}</div>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </>
      )}

      {tipe.length > 0 && (
        <Link
          href="/unit/baru"
          className="md:hidden fixed right-4 bottom-20 z-30 btn btn-pri rounded-full shadow-lg px-5 mb-[env(safe-area-inset-bottom)]"
        >
          + Kamar
        </Link>
      )}
    </div>
  );
}

function Kosong({ judul, isi, href, tombol }: { judul: string; isi: string; href: string; tombol: string }) {
  return (
    <div className="bg-white border border-dashed border-[#d0d5dd] rounded-xl p-8 text-center">
      <h2 className="font-bold text-lg">{judul}</h2>
      <p className="text-sm text-redup mt-1 mb-4 max-w-sm mx-auto">{isi}</p>
      <Link href={href} className="btn btn-pri">{tombol}</Link>
    </div>
  );
}
