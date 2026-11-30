export function rupiah(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "—";
  const s = "Rp " + Math.abs(Math.round(n)).toLocaleString("id-ID");
  return n < 0 ? "−" + s : s;
}
