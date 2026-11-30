import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginGoogle } from "./login-google";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <main className="min-h-screen grid place-items-center px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3 mb-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" width={44} height={44} className="rounded-xl" />
          <div>
            <div className="text-xl font-bold text-navy">HEIS Kost</div>
            <div className="text-sm text-redup">Kelola kamar, penghuni, dan keuangan kost</div>
          </div>
        </div>
        <div className="bg-white border border-garis rounded-xl p-6">
          <h1 className="text-lg font-bold mb-1">Masuk</h1>
          <p className="text-sm text-redup mb-5">Gunakan akun Google Anda.</p>
          <Suspense fallback={<div className="h-11" />}>
            <LoginGoogle />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
