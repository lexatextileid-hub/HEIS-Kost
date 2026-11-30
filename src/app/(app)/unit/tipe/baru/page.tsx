import type { Metadata } from "next";
import { FormTipe } from "@/components/form-tipe";

export const metadata: Metadata = { title: "Tipe kamar baru" };

export default function TipeBaruPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-bold mb-4">Tipe kamar baru</h1>
      <div className="bg-white border border-garis rounded-xl p-5">
        <FormTipe />
      </div>
    </div>
  );
}
