"use client";

import Link from "next/link";
import { useTransition } from "react";
import { pilihKost } from "@/lib/actions";

export function PilihKost({ daftar, aktifId }: { daftar: { id: string; nama: string }[]; aktifId: string }) {
  const [pending, start] = useTransition();
  const aktif = daftar.find((k) => k.id === aktifId);

  return (
    <div className="flex items-center gap-2 min-w-0 ml-auto md:ml-0">
      {daftar.length > 1 ? (
        <select
          aria-label="Pilih kost"
          className="inp !min-h-9 !w-auto max-w-[220px] font-semibold"
          value={aktifId}
          disabled={pending}
          onChange={(e) => {
            const fd = new FormData();
            fd.set("kost_id", e.target.value);
            start(() => pilihKost(fd));
          }}
        >
          {daftar.map((k) => (
            <option key={k.id} value={k.id}>{k.nama}</option>
          ))}
        </select>
      ) : (
        <span className="font-semibold truncate">{aktif?.nama}</span>
      )}
      <Link href="/kost/baru" className="text-sm text-navy underline underline-offset-2 whitespace-nowrap">+ Kost</Link>
    </div>
  );
}
