import type { Metadata } from "next";
import { buatBisnis } from "@/lib/actions";
import { FormKost } from "@/components/form-kost";

export const metadata: Metadata = { title: "Mulai" };

export default function MulaiPage() {
  return (
    <main className="min-h-screen grid place-items-center px-5 py-10">
      <div className="w-full max-w-md bg-white border border-garis rounded-xl p-6">
        <h1 className="text-lg font-bold mb-1">Data usaha dan kost pertama</h1>
        <p className="text-sm text-redup mb-5">Kost lain bisa ditambahkan nanti.</p>
        <FormKost action={buatBisnis} denganBisnis tombol="Simpan dan lanjut" />
      </div>
    </main>
  );
}
