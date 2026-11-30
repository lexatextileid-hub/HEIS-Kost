"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const MENU = [
  { href: "/unit", label: "Monitor Unit", ikon: IkonKamar },
  { href: "/unit/tipe", label: "Tipe kamar", ikon: IkonTag },
];

function aktif(path: string, href: string) {
  if (href === "/unit") return path === "/unit" || (path.startsWith("/unit/") && !path.startsWith("/unit/tipe"));
  return path === href || path.startsWith(href + "/");
}

export function NavUtama() {
  return (
    <Suspense fallback={<NavUtamaIsi path="" />}>
      <NavUtamaPath />
    </Suspense>
  );
}

function NavUtamaPath() {
  return <NavUtamaIsi path={usePathname()} />;
}

function NavUtamaIsi({ path }: { path: string }) {
  return (
    <nav className="px-3 flex flex-col gap-1" aria-label="Menu utama">
      {MENU.map((m) => {
        const on = aktif(path, m.href);
        return (
          <Link
            key={m.href}
            href={m.href}
            aria-current={on ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 h-11 text-[15px] ${on ? "bg-white/15 font-semibold" : "text-white/85 hover:bg-white/10"}`}
          >
            <m.ikon />
            {m.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function NavBawah() {
  return (
    <Suspense fallback={<NavBawahIsi path="" />}>
      <NavBawahPath />
    </Suspense>
  );
}

function NavBawahPath() {
  return <NavBawahIsi path={usePathname()} />;
}

function NavBawahIsi({ path }: { path: string }) {
  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-garis flex pb-[env(safe-area-inset-bottom)]"
      aria-label="Menu utama"
    >
      {MENU.map((m) => {
        const on = aktif(path, m.href);
        return (
          <Link
            key={m.href}
            href={m.href}
            aria-current={on ? "page" : undefined}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 h-16 text-xs ${on ? "text-navy font-semibold" : "text-redup"}`}
          >
            <m.ikon />
            {m.label}
          </Link>
        );
      })}
      <form action="/auth/keluar" method="post" className="flex-1">
        <button type="submit" className="w-full flex flex-col items-center justify-center gap-0.5 h-16 text-xs text-redup">
          <IkonKeluar />
          Keluar
        </button>
      </form>
    </nav>
  );
}

function IkonKamar() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 21h18M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17" />
      <path d="M14 12h.01" />
    </svg>
  );
}
function IkonTag() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" />
      <path d="M7.5 7.5h.01" />
    </svg>
  );
}
function IkonKeluar() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
    </svg>
  );
}
