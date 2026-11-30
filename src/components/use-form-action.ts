"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import type { FormState } from "@/lib/actions";

/**
 * Seperti useActionState, tetapi isian form tidak dikosongkan setelah kirim.
 * (Form action bawaan React 19 me-reset input; di sini isian tetap ada saat ada error.)
 */
export function useFormAction(action: (s: FormState, fd: FormData) => Promise<FormState>) {
  const [state, dispatch, pending] = useActionState(action, null);
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  }
  return { state, pending, onSubmit };
}
