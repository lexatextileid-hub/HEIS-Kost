import { Suspense } from "react";
import { getKostAktif, getUser } from "@/lib/data";
import { NavUtama, NavBawah } from "./nav";
import { PilihKost } from "./pilih-kost";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden md:flex md:flex-col w-60 shrink-0 bg-navy text-white sticky top-0 h-screen">
        <div className="flex items-center gap-2 px-5 h-16 font-bold text-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" width={28} height={28} className="rounded-md ring-1 ring-white/30" />
          HEIS Kost
        </div>
        <NavUtama />
        <div className="mt-auto p-4 border-t border-white/15 text-sm">
          <Suspense fallback={<div className="h-5" />}>
            <Akun />
          </Suspense>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-garis sticky top-0 z-20">
          <div className="flex items-center gap-3 px-4 md:px-8 h-14">
            <span className="md:hidden font-bold text-navy">HEIS Kost</span>
            <Suspense fallback={<div className="h-9 w-40 rounded bg-latar" />}>
              <KostAktif />
            </Suspense>
          </div>
        </header>
        <main className="flex-1 px-4 md:px-8 py-5 pb-28 md:pb-10 max-w-6xl w-full">{children}</main>
      </div>

      <NavBawah />
    </div>
  );
}

async function KostAktif() {
  const { daftar, aktif } = await getKostAktif();
  return <PilihKost daftar={daftar.map((k) => ({ id: k.id, nama: k.nama }))} aktifId={aktif.id} />;
}

async function Akun() {
  const user = await getUser();
  return (
    <>
      <div className="truncate text-white/80" title={user.email ?? ""}>{user.email}</div>
      <form action="/auth/keluar" method="post">
        <button className="mt-2 text-white underline underline-offset-2" type="submit">Keluar</button>
      </form>
    </>
  );
}
