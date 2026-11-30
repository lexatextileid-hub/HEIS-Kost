import type { Metadata } from "next";
import Link from "next/link";
import { tambahKost } from "@/lib/actions";
import { FormKost } from "@/components/form-kost";

export const metadata: Metadata = { title: "Tambah kost" };

export default function TambahKostPage() {
  return (
    <div className="max-w-md">
      <Link href="/unit" className="text-sm text-navy underline underline-offset-2">Kembali</Link>
      <h1 className="text-xl font-bold mt-2 mb-4">Tambah kost</h1>
      <div className="bg-white border border-garis rounded-xl p-5">
        <FormKost action={tambahKost} denganBisnis={false} tombol="Simpan kost" />
      </div>
    </div>
  );
}
