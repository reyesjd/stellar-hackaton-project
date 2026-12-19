"use client";

import { useActionState, useState } from "react";
import { copToUsdc, formatCop } from "@/lib/trm";
import { donate, type DonState } from "./actions";

const QUICK = [50_000, 100_000, 200_000];

export default function DonateForm({ campaignId, origin, label, trm, blocked }: { campaignId: string; origin: "donor" | "foundation"; label: string; trm: number; blocked?: string }) {
  const [s, action, pending] = useActionState(donate.bind(null, campaignId, origin), null as DonState);
  const [amount, setAmount] = useState("");
  const n = Math.round(Number(amount));
  const valid = n > 0;
  const off = pending || !!blocked;
  return (
    <form action={action} className="space-y-4 rounded-2xl border-2 border-caribe bg-white p-5" aria-busy={pending}>
      <h2 className="text-2xl font-bold">{label}</h2>
      <fieldset disabled={off} className="space-y-3">
        <legend className="font-bold">¿Cuánto quieres donar?</legend>
        <div className="flex flex-wrap gap-2">
          {QUICK.map((q) => (
            <button type="button" key={q} onClick={() => setAmount(String(q))} aria-pressed={n === q}
              className={`btn ${n === q ? "btn-primary" : "!border-caribe bg-white !text-emerald-700"}`}>
              {formatCop(q)}
            </button>
          ))}
        </div>
        <label className="block">
          <span className="text-suave">O escribe otro monto en pesos colombianos (COP)</span>
          <input name="amountCop" type="number" inputMode="numeric" min="1" step="1" required value={amount}
            onChange={(e) => setAmount(e.target.value)} placeholder="Ej. 75000"
            className="mt-1 w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-lg" />
        </label>
        <p className="text-sm text-suave">
          {valid ? `${formatCop(n)} equivalen a unos ${copToUsdc(n, trm)} USDC` : "Tu aporte se convierte a USDC (dólar digital)"} · TRM del día: {formatCop(trm)} por dólar.
        </p>
      </fieldset>
      <button disabled={off || !valid} className="btn btn-primary w-full sm:w-auto">
        {pending ? <><span className="spinner" aria-hidden />Procesando tu donación…</> : valid ? `Donar ${formatCop(n)}` : "Donar"}
      </button>
      <p className="text-sm text-suave">Tu dinero queda protegido en custodia y solo se libera cuando la fundación aprueba la evidencia de cada hito.</p>
      {pending && <p role="status" className="text-sm font-bold">Estamos registrando tu donación. Puede tardar hasta 10 segundos; no cierres esta página.</p>}
      {(blocked || s?.error) && <p role="alert" className="rounded-xl border-2 border-bugambilia p-3 font-bold text-bugambilia">{blocked ?? s?.error}</p>}
    </form>
  );
}
