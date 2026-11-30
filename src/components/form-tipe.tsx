"use client";

import Link from "next/link";
import { useState } from "react";
import { simpanTipe } from "@/lib/actions";
import type { TipeKamar } from "@/lib/tipe";
import { Field } from "./field";
import { useFormAction } from "./use-form-action";
import { HargaRows, hargaKeTeks } from "./harga-rows";

export function FormTipe({ tipe }: { tipe?: TipeKamar }) {
  const { state, pending, onSubmit } = useFormAction(simpanTipe);
  const [harga, setHarga] = useState(hargaKeTeks(tipe?.harga));
  const f = state?.fields ?? {};
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {tipe && <input type="hidden" name="id" value={tipe.id} />}
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Nama tipe" wajib error={f.nama}>
          <input name="nama" className="inp" defaultValue={tipe?.nama} placeholder="VIP" />
        </Field>
        <Field label="Deposit saran" error={f.deposit}>
          <input name="deposit" inputMode="numeric" className="inp" defaultValue={tipe?.deposit ?? ""} placeholder="500000" />
        </Field>
      </div>
      <Field label="Keterangan singkat">
        <input name="keterangan" className="inp" defaultValue={tipe?.keterangan ?? ""} placeholder="KM dalam, AC 1 PK, water heater" />
      </Field>
      <div>
        <div className="text-sm font-medium text-[#344054]">Harga saran</div>
        <p className="text-xs text-redup mb-2">Opsional. Mengisi otomatis form kamar baru, dan tetap bisa diubah per kamar.</p>
        <HargaRows harga={harga} onChange={setHarga} errors={f} />
      </div>
      {state?.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <div className="flex gap-2 justify-end">
        <Link href="/unit/tipe" className="btn">Batal</Link>
        <button type="submit" className="btn btn-pri" disabled={pending}>{pending ? "Menyimpan…" : "Simpan tipe"}</button>
      </div>
    </form>
  );
}
