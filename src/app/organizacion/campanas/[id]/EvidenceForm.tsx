"use client";

import { startTransition, useActionState, useState } from "react";
import { submitEvidence, type EvState } from "./actions";

export default function EvidenceForm({ campaignId, milestoneId, corrected }: { campaignId: string; milestoneId: string; corrected?: boolean }) {
  const [s, action, pending] = useActionState(submitEvidence.bind(null, campaignId, milestoneId), null as EvState);
  const [name, setName] = useState("");
  // Se envía con startTransition para que, si hay error, React no vacíe el archivo elegido.
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="space-y-4"
      aria-busy={pending}
    >
      <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-caribe bg-emerald-50 p-5 text-center focus-within:outline-3 focus-within:outline-mango has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-mango">
        <span className="font-display text-lg font-bold text-emerald-800">{name || "Toca aquí para elegir una foto o un PDF"}</span>
        <span className="text-sm text-suave">{name ? "Toca para cambiar el archivo" : "Facturas, fotos de lo comprado o del trabajo realizado. Máximo 5 MB."}</span>
        <input name="file" type="file" required accept="image/*,application/pdf" className="sr-only" disabled={pending}
          onChange={(e) => setName(e.target.files?.[0]?.name ?? "")} />
      </label>
      <label className="block">
        <span className="font-bold">Nota (opcional)</span>
        <textarea name="note" rows={2} disabled={pending} placeholder="Cuéntanos qué muestra esta evidencia"
          className="mt-1 w-full rounded-xl border-2 border-stone-300 bg-white px-3 py-2" />
      </label>
      <button disabled={pending} className="btn btn-primary w-full sm:w-auto">
        {pending ? <><span className="spinner" aria-hidden />Enviando evidencia…</> : corrected ? "Subir evidencia corregida" : "Enviar evidencia"}
      </button>
      {pending && <p role="status" className="text-sm text-suave">Estamos registrando tu evidencia. Puede tardar hasta 10 segundos; no cierres esta página.</p>}
      {s?.error && <p role="alert" className="rounded-xl border-2 border-bugambilia bg-white p-3 font-bold text-bugambilia">{s.error}</p>}
    </form>
  );
}
