"use client";

import { useFormStatus } from "react-dom";

export default function SubmitButton({ label, busy, disabled, danger }: { label: string; busy: string; disabled?: boolean; danger?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={disabled || pending} className={`btn ${danger ? "btn-secondary" : "btn-primary"}`}>
      {pending ? <><span className="spinner" aria-hidden />{busy}</> : label}
    </button>
  );
}
