"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { simpanKamar } from "@/lib/actions";
import { BIAYA, ELEK_DEF, KHUSUS, KONDISI, PERABOT_DEF, SPEK_PILIHAN, STATUS, type SpekSelectKey } from "@/lib/konstanta";
import type { Kamar, TipeKamar } from "@/lib/tipe";
import { Field } from "./field";
import { useFormAction } from "./use-form-action";
import { HargaRows, hargaKeTeks } from "./harga-rows";

const SPEK_LABEL: Record<SpekSelectKey, string> = {
  jendela: "Jendela",
  km: "Kamar mandi",
  kloset: "Kloset",
  airPanas: "Air panas",
  ac: "Pendingin",
  daya: "Daya listrik",
  sistemListrik: "Sistem listrik",
  internet: "Internet",
  kasur: "Kasur",
};

function Bagian({ judul, hint, children }: { judul: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="bg-white border border-garis rounded-xl p-4 md:p-5">
      <legend className="px-1 font-bold text-navy">{judul}</legend>
      {hint && <p className="text-xs text-redup mb-3">{hint}</p>}
      {children}
    </fieldset>
  );
}

function Centang({ nama, daftar, awal }: { nama: "perabot" | "elek"; daftar: string[]; awal: string[] }) {
  const [item, setItem] = useState(() => [...new Set([...daftar, ...awal])]);
  const [baru, setBaru] = useState("");
  return (
    <div>
      <div className="flex flex-wrap gap-x-4">
        {item.map((p) => (
          <label key={p} className="flex items-center gap-2 min-h-11 text-sm">
            <input type="checkbox" name={nama} value={p} defaultChecked={awal.includes(p)} className="size-5 accent-navy" />
            {p}
          </label>
        ))}
      </div>
      <div className="flex gap-2 mt-1">
        <input
          className="inp flex-1"
          placeholder={nama === "perabot" ? "Tambah lainnya, mis. Sofa" : "Tambah lainnya, mis. Microwave"}
          aria-label={nama === "perabot" ? "Perabot lain" : "Elektronik lain"}
          value={baru}
          onChange={(e) => setBaru(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.preventDefault();
          }}
        />
        <button
          type="button"
          className="btn"
          onClick={() => {
            const v = baru.trim();
            if (v && !item.includes(v)) setItem([...item, v]);
            setBaru("");
          }}
        >
          Tambah
        </button>
      </div>
    </div>
  );
}

export function FormKamar({ tipe, kamar, daftarLantai }: { tipe: TipeKamar[]; kamar?: Kamar; daftarLantai: string[] }) {
  const { state, pending, onSubmit } = useFormAction(simpanKamar);
  const f = state?.fields ?? {};

  const tipeAwal = kamar ? tipe.find((t) => t.id === kamar.tipe_id) : tipe[0];
  const [tipeId, setTipeId] = useState(tipeAwal?.id ?? "");
  const [harga, setHarga] = useState(hargaKeTeks(kamar ? kamar.harga : tipeAwal?.harga));
  const [deposit, setDeposit] = useState(String((kamar ? kamar.deposit : tipeAwal?.deposit) ?? ""));
  const [kondisi, setKondisi] = useState(kamar?.kondisi ?? "normal");
  const [biayaOn, setBiayaOn] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(BIAYA.map((b) => [b.key, kamar?.biaya[b.key] != null])),
  );
  const spek = kamar?.spek ?? {};
  const status = STATUS.find((s) => s.key === (kamar?.status ?? "kosong"));

  function gantiTipe(id: string) {
    setTipeId(id);
    // Sama seperti prototipe: kamar baru mengambil harga & deposit saran dari tipe.
    if (!kamar) {
      const t = tipe.find((x) => x.id === id);
      setHarga(hargaKeTeks(t?.harga));
      setDeposit(String(t?.deposit ?? ""));
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {kamar && <input type="hidden" name="id" value={kamar.id} />}

      <Bagian judul="1 · Identitas kamar">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Nomor / nama kamar" wajib error={f.nomor}>
            <input name="nomor" className="inp" defaultValue={kamar?.nomor} placeholder="107" />
          </Field>
          <Field label="Tipe kamar" wajib error={f.tipe_id} hint={kamar ? undefined : "Harga dan deposit terisi dari tipe."}>
            <select name="tipe_id" className="inp" value={tipeId} onChange={(e) => gantiTipe(e.target.value)}>
              {tipe.map((t) => <option key={t.id} value={t.id}>{t.nama}</option>)}
            </select>
          </Field>
          <Field label="Lantai / blok" wajib error={f.lantai}>
            <input name="lantai" className="inp" list="daftar-lantai" defaultValue={kamar?.lantai ?? daftarLantai.at(-1)} placeholder="Lantai 1" />
          </Field>
          <datalist id="daftar-lantai">{daftarLantai.map((l) => <option key={l} value={l} />)}</datalist>
          <Field label="Khusus penghuni" error={f.khusus}>
            <select name="khusus" className="inp" defaultValue={kamar?.khusus ?? "Campur"}>
              {KHUSUS.map((k) => <option key={k}>{k}</option>)}
            </select>
          </Field>
          <Field label="Kapasitas (orang)" error={f.kapasitas}>
            <input name="kapasitas" type="number" min={1} className="inp" defaultValue={kamar?.kapasitas ?? 1} />
          </Field>
          <Field label="Tambahan per orang" error={f.tambah_orang}>
            <input name="tambah_orang" inputMode="numeric" className="inp" defaultValue={kamar?.tambah_orang ?? ""} placeholder="300000" />
          </Field>
        </div>
      </Bagian>

      <Bagian judul="2 · Harga sewa" hint="Centang durasi yang tersedia untuk kamar ini. Minimal satu harga wajib diisi.">
        <HargaRows harga={harga} onChange={setHarga} errors={f} />
        {f.harga && <p className="text-xs text-red-700 mt-1">{f.harga}</p>}
        <Field label="Deposit" error={f.deposit} className="mt-4 max-w-64">
          <input name="deposit" inputMode="numeric" className="inp" value={deposit} onChange={(e) => setDeposit(e.target.value.replace(/\D/g, ""))} placeholder="500000" />
        </Field>
      </Bagian>

      <Bagian
        judul="3 · Spesifikasi & fasilitas dalam kamar"
        hint="Hanya yang ada di dalam kamar. Fasilitas umum (dapur, ruang cuci, jemuran, CCTV) diatur terpisah."
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <Field label="Panjang (m)" error={f.pjg}>
            <input name="pjg" inputMode="decimal" className="inp" defaultValue={spek.pjg ?? ""} placeholder="3" />
          </Field>
          <Field label="Lebar (m)" error={f.lbr}>
            <input name="lbr" inputMode="decimal" className="inp" defaultValue={spek.lbr ?? ""} placeholder="3.5" />
          </Field>
          {(Object.keys(SPEK_PILIHAN) as SpekSelectKey[]).map((k) => (
            <Field key={k} label={SPEK_LABEL[k]}>
              <select name={k} className="inp" defaultValue={spek[k] ?? SPEK_PILIHAN[k][0][0]}>
                {SPEK_PILIHAN[k].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
          ))}
        </div>
        <div className="text-sm font-medium text-[#344054] mt-5">Perabot</div>
        <Centang nama="perabot" daftar={PERABOT_DEF} awal={spek.perabot ?? []} />
        <div className="text-sm font-medium text-[#344054] mt-5">Elektronik</div>
        <Centang nama="elek" daftar={ELEK_DEF} awal={spek.elek ?? []} />
      </Bagian>

      <Bagian judul="4 · Biaya tambahan bulanan" hint="Nyalakan yang berlaku untuk kamar ini.">
        <div className="flex flex-col gap-2">
          {BIAYA.map((b) => (
            <div key={b.key}>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 w-44 shrink-0 min-h-11 text-sm">
                  <input
                    type="checkbox"
                    name={`biaya_on_${b.key}`}
                    checked={biayaOn[b.key]}
                    onChange={(e) => setBiayaOn({ ...biayaOn, [b.key]: e.target.checked })}
                    className="size-5 accent-navy"
                  />
                  {b.label}
                </label>
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-redup">Rp</span>
                  <input
                    name={`biaya_${b.key}`}
                    inputMode="numeric"
                    aria-label={`Biaya ${b.label.toLowerCase()}`}
                    className="inp !pl-10"
                    disabled={!biayaOn[b.key]}
                    defaultValue={kamar?.biaya[b.key] ?? ""}
                    placeholder={String(b.contoh)}
                  />
                </div>
              </div>
              {f[`biaya_${b.key}`] && <p className="text-xs text-red-700">{f[`biaya_${b.key}`]}</p>}
            </div>
          ))}
        </div>
      </Bagian>

      <Bagian judul="5 · Kondisi kamar" hint="Status hunian (kosong, terisi, booking) berubah otomatis lewat Check-in, Booking, dan Check-out.">
        <p className="text-sm mb-3">
          Status hunian: <span className={`s-${kamar?.status ?? "kosong"} rounded-full px-2 py-0.5 text-xs font-semibold`}>{status?.label}</span>
        </p>
        <div className="flex flex-wrap gap-x-5" role="radiogroup" aria-label="Kondisi kamar">
          {KONDISI.map((k) => (
            <label key={k.key} className="flex items-center gap-2 min-h-11 text-sm">
              <input type="radio" name="kondisi" value={k.key} checked={kondisi === k.key} onChange={() => setKondisi(k.key)} className="size-5 accent-navy" />
              {k.label}
            </label>
          ))}
        </div>
        {kondisi === "perbaikan" && (
          <Field label="Keterangan perbaikan" className="mt-2">
            <input name="ket_perbaikan" className="inp" defaultValue={kamar?.ket_perbaikan ?? ""} placeholder="AC bocor, Pak Darto, estimasi 2 hari" />
          </Field>
        )}
      </Bagian>

      <Bagian judul="6 · Catatan internal">
        <textarea name="catatan" rows={3} className="inp" aria-label="Catatan internal" defaultValue={kamar?.catatan ?? ""} placeholder="Kunci cadangan di laci 3" />
      </Bagian>

      {state?.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <div className="flex gap-2 justify-end sticky bottom-16 md:bottom-0 bg-latar/95 py-3 -mx-4 px-4 md:mx-0 md:px-0">
        <Link href="/unit" className="btn">Batal</Link>
        <button type="submit" className="btn btn-pri" disabled={pending}>{pending ? "Menyimpan…" : "Simpan kamar"}</button>
      </div>
    </form>
  );
}
