"use client";

import type { FormState } from "@/lib/actions";
import { Field } from "./field";
import { useFormAction } from "./use-form-action";

export function FormKost({
  action,
  denganBisnis,
  tombol,
}: {
  action: (s: FormState, fd: FormData) => Promise<FormState>;
  denganBisnis: boolean;
  tombol: string;
}) {
  const { state, pending, onSubmit } = useFormAction(action);
  const f = state?.fields ?? {};
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      {denganBisnis && (
        <Field label="Nama usaha" wajib error={f.nama_bisnis} hint="Muncul di menu dan ikon aplikasi.">
          <input name="nama_bisnis" className="inp" placeholder="HEIS Group" autoComplete="organization" />
        </Field>
      )}
      <Field label="Nama kost" wajib error={f.nama_kost}>
        <input name="nama_kost" className="inp" placeholder="Kost Melati" />
      </Field>
      <Field label="Alamat">
        <textarea name="alamat" rows={2} className="inp" placeholder="Jl. Kenari 12, Bogor" />
      </Field>
      {state?.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <button type="submit" className="btn btn-pri" disabled={pending}>
        {pending ? "Menyimpan…" : tombol}
      </button>
    </form>
  );
}
