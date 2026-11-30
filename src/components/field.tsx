import type { ReactNode } from "react";

export function Field({
  label,
  wajib,
  error,
  hint,
  children,
  className = "",
}: {
  label: string;
  wajib?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      <span className="text-sm font-medium text-[#344054]">
        {label} {wajib && <em className="not-italic text-red-700">*</em>}
      </span>
      {children}
      {hint && !error && <span className="text-xs text-redup">{hint}</span>}
      {error && <span className="text-xs text-red-700">{error}</span>}
    </label>
  );
}
