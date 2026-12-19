"use client";

import { useActionState, useState } from "react";
import { formatCop } from "@/lib/trm";
import { createCampaign, type NewState } from "./actions";

const DEFAULTS = [
  { t: "Compra de tambores", d: "Adquisición de los tambores para el grupo.", a: 500000 },
  { t: "Equipo de sonido", d: "Compra del equipo de sonido.", a: 250000 },
  { t: "Presentación comunitaria", d: "Presentación de Ritmo Reciclado ante la comunidad.", a: 250000 },
];
const input = "mt-1 w-full rounded-xl border-2 border-stone-300 px-3 py-2";
const help = "block text-sm font-normal text-suave";

export default function NewForm() {
  const [state, action, pending] = useActionState(createCampaign, null as NewState);
  const [goal, setGoal] = useState(1000000);
  const [rows, setRows] = useState(DEFAULTS.map((r, i) => ({ ...r, k: i })));
  const sum = rows.reduce((a, r) => a + (Number(r.a) || 0), 0);
  const diff = goal - sum;
  const set = (k: number, patch: Partial<(typeof rows)[number]>) => setRows(rows.map((r) => (r.k === k ? { ...r, ...patch } : r)));
  return (
    <form action={action} className="space-y-6" aria-busy={pending}>
      <section className="space-y-4 rounded-2xl border-2 border-stone-300 bg-white p-5">
        <h2 className="text-2xl font-bold">1. Tu campaña</h2>
        <label className="block font-bold">Nombre de la campaña
          <span className={help}>Una frase corta que diga qué quieres lograr. Ejemplo: Tambores y sonido para Ritmo Reciclado.</span>
          <input name="title" required defaultValue="Tambores y sonido para Ritmo Reciclado" className={input} />
        </label>
        <label className="block font-bold">¿Para qué es este dinero?
          <span className={help}>Explica quiénes son y por qué lo necesitan. Los donantes leerán esto.</span>
          <textarea name="description" required rows={3} className={input}
            defaultValue="Dotar al grupo Ritmo Reciclado de tambores y equipo de sonido para sus presentaciones." />
        </label>
        <label className="block font-bold">Meta: cuánto necesitas en total (pesos colombianos)
          <span className={help}>Debe ser igual a la suma de los pasos de abajo. Ejemplo: 1000000 es un millón de pesos.</span>
          <input name="goalCop" type="number" inputMode="numeric" min={1} step={1} required value={goal || ""}
            onChange={(e) => setGoal(Number(e.target.value))} className={input} />
        </label>
      </section>

      <section className="space-y-4 rounded-2xl border-2 border-stone-300 bg-white p-5">
        <h2 className="text-2xl font-bold">2. En qué lo vas a gastar</h2>
        <p className="text-suave">
          Divide la meta en pasos, llamados hitos. Cada hito es una compra o actividad concreta. El dinero de cada hito se te paga cuando
          muestras la evidencia (fotos o facturas) y la fundación la aprueba.
        </p>
        {rows.map((r, i) => (
          <fieldset key={r.k} className="space-y-3 rounded-xl border-2 border-stone-300 p-4">
            <legend className="px-1 font-bold">Hito {i + 1}</legend>
            <label className="block font-bold">Qué vas a hacer o comprar
              <input name="mTitle" required value={r.t} onChange={(e) => set(r.k, { t: e.target.value })} placeholder="Ej. Compra de tambores" className={input} />
            </label>
            <label className="block font-bold">Detalle
              <span className={help}>Qué evidencia mostrarás, por ejemplo: foto de los tambores y la factura.</span>
              <input name="mDesc" required value={r.d} onChange={(e) => set(r.k, { d: e.target.value })} placeholder="Ej. Adquisición de los tambores para el grupo." className={input} />
            </label>
            <label className="block font-bold">Cuánto cuesta (pesos colombianos)
              <input name="mAmount" type="number" inputMode="numeric" min={1} step={1} required value={r.a || ""} onChange={(e) => set(r.k, { a: Number(e.target.value) })} placeholder="Ej. 500000" className={input} />
            </label>
            {rows.length > 1 && (
              <button type="button" onClick={() => setRows(rows.filter((x) => x.k !== r.k))} className="btn !border-bugambilia bg-white !text-bugambilia">
                Quitar el hito {i + 1}
              </button>
            )}
          </fieldset>
        ))}
        <button type="button" onClick={() => setRows([...rows, { t: "", d: "", a: 0, k: Date.now() }])} className="btn !border-caribe bg-white !text-emerald-700">
          Agregar otro hito
        </button>
      </section>

      <p role="status" className={`rounded-xl border-2 p-3 font-bold ${diff === 0 ? "border-reciclaje" : "border-mango bg-amber-50"}`}>
        Suma de los hitos: {formatCop(sum)} de una meta de {formatCop(goal || 0)}.{" "}
        {diff === 0 ? "\u2713 Coinciden." : diff > 0 ? `Faltan ${formatCop(diff)} para llegar a la meta.` : `Te pasas por ${formatCop(-diff)}: baja algún hito o sube la meta.`}
      </p>
      {state?.error && <p role="alert" className="rounded-xl border-2 border-bugambilia p-3 font-bold text-bugambilia">{state.error}</p>}
      <div className="space-y-2">
        <button disabled={pending || diff !== 0} className="btn btn-primary">
          {pending ? <><span className="spinner" aria-hidden />Guardando tu campaña…</> : "Guardar campaña como borrador"}
        </button>
        <p className="text-sm text-suave">Todavía no se publica: en la página siguiente podrás revisarla y publicarla.</p>
      </div>
    </form>
  );
}
