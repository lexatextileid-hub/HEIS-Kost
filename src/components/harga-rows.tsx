"use client";

import { DURASI, type DurasiKey } from "@/lib/konstanta";
import type { Harga } from "@/lib/tipe";

/** Baris harga per durasi: centang untuk mengaktifkan, lalu isi nominal. Terkontrol oleh induk. */
export function HargaRows({
  harga,
  onChange,
  errors,
}: {
  harga: Partial<Record<DurasiKey, string>>;
  onChange: (h: Partial<Record<DurasiKey, string>>) => void;
  errors: Record<string, string>;
}) {
  return (
    <div className="flex flex-col gap-2">
      {DURASI.map((d) => {
        const on = harga[d.key] !== undefined;
        const err = errors[`harga_${d.key}`];
        return (
          <div key={d.key}>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 w-36 shrink-0 min-h-11 text-sm">
                <input
                  type="checkbox"
                  name={`harga_on_${d.key}`}
                  checked={on}
                  className="size-5 accent-navy"
                  onChange={(e) => {
                    const n = { ...harga };
                    if (e.target.checked) n[d.key] = "";
                    else delete n[d.key];
                    onChange(n);
                  }}
                />
                {d.label}
              </label>
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-redup">Rp</span>
                <input
                  name={`harga_${d.key}`}
                  inputMode="numeric"
                  aria-label={`Harga ${d.label.toLowerCase()}`}
                  className="inp !pl-10"
                  disabled={!on}
                  value={harga[d.key] ?? ""}
                  onChange={(e) => onChange({ ...harga, [d.key]: e.target.value.replace(/\D/g, "") })}
                />
              </div>
              <span className="text-sm text-redup w-16 shrink-0">{d.satuan}</span>
            </div>
            {err && <p className="text-xs text-red-700 sm:ml-39">{err}</p>}
          </div>
        );
      })}
    </div>
  );
}

export function hargaKeTeks(h: Harga | undefined): Partial<Record<DurasiKey, string>> {
  const out: Partial<Record<DurasiKey, string>> = {};
  for (const d of DURASI) if (h?.[d.key] != null) out[d.key] = String(h[d.key]);
  return out;
}
