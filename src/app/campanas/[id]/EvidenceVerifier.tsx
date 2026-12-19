"use client";
import { useState } from "react";

export default function EvidenceVerifier({ milestones }: { milestones: { id: string; label: string; hash: string }[] }) {
  const [sel, setSel] = useState(milestones[0]?.id ?? "");
  const [res, setRes] = useState<{ ok: boolean; hash: string } | null>(null);
  if (!milestones.length) return null;

  async function onFile(f: File | undefined) {
    if (!f) return setRes(null);
    const buf = await crypto.subtle.digest("SHA-256", await f.arrayBuffer());
    const hash = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
    setRes({ ok: hash === milestones.find((m) => m.id === sel)?.hash.toLowerCase(), hash });
  }

  return (
    <section aria-labelledby="verif" className="space-y-3 rounded-2xl border-2 border-caribe bg-white p-5">
      <h2 id="verif" className="text-2xl font-bold">Comprueba que una evidencia es auténtica</h2>
      <p className="text-suave">
        Cuando la organización sube una evidencia, se registra una huella digital del archivo. Si alguien cambiara el archivo después, la huella ya no coincidiría.
      </p>
      <ol className="list-decimal space-y-1 pl-5">
        <li>Descarga el archivo con el enlace &quot;Ver el archivo de evidencia&quot; del hito, o usa uno que te hayan enviado.</li>
        <li>Elige el hito al que corresponde.</li>
        <li>Selecciona el archivo aquí. Te diremos si es el mismo que se registró.</li>
      </ol>
      <p className="text-sm text-suave">El archivo no sale de tu dispositivo: la comprobación se hace en tu navegador.</p>
      <label className="block font-bold">Hito
        <select value={sel} onChange={(e) => { setSel(e.target.value); setRes(null); }} className="mt-1 block w-full rounded-xl border-2 border-stone-300 bg-white px-3 py-2 font-normal">
          {milestones.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
        </select>
      </label>
      <label className="block font-bold">Archivo a comprobar
        <input type="file" onChange={(e) => onFile(e.target.files?.[0])} className="mt-1 block w-full rounded-xl border-2 border-dashed border-stone-300 p-3 font-normal" />
      </label>
      {res && (
        <div role="status" className={`rounded-xl border-2 p-3 font-bold ${res.ok ? "border-reciclaje" : "border-bugambilia text-bugambilia"}`}>
          <p>{res.ok ? "\u2713 El archivo es el mismo que se registró. No fue modificado." : "El archivo no coincide con el registrado. Es distinto del que subió la organización; revisa que elegiste el hito correcto."}</p>
          <details className="mt-1 text-sm font-normal text-suave">
            <summary className="cursor-pointer font-bold">Ver huella digital calculada</summary>
            <span className="break-all">{res.hash}</span>
          </details>
        </div>
      )}
    </section>
  );
}
