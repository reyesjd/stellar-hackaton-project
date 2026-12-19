import type { ReactNode } from "react";
import { STEP_LABEL, type StepState } from "@/lib/milestones";
import { formatCop } from "@/lib/trm";

export type StepItem = {
  id: string; order: number; title: string; description: string; amountCop: number;
  state: StepState; hint?: string; reason?: string | null; // reason: motivo de rechazo
  current: boolean;
  body?: ReactNode; // acción principal (solo el hito actual)
  proof?: { sha256?: string | null; links: { label: string; href: string }[] };
};

const TONE: Record<StepState, { box: string; dot: string; badge: string; glyph: string }> = {
  blocked: { box: "border-stone-300 bg-crema-claro/60", dot: "bg-stone-300 text-tinta", badge: "bg-stone-300 text-tinta", glyph: "" },
  waiting: { box: "border-mango bg-amber-50", dot: "bg-mango text-tinta", badge: "bg-mango text-tinta", glyph: "" },
  ready: { box: "border-mango bg-crema-claro", dot: "bg-mango text-tinta", badge: "bg-mango text-tinta", glyph: "" },
  review: { box: "border-mango bg-amber-50", dot: "bg-mango text-tinta", badge: "bg-mango text-tinta", glyph: "" },
  approved: { box: "border-reciclaje bg-crema-claro", dot: "bg-reciclaje text-white", badge: "bg-reciclaje text-white", glyph: "" },
  paid: { box: "border-reciclaje bg-crema-claro", dot: "bg-reciclaje text-white", badge: "bg-reciclaje text-white", glyph: "\u2713" },
  rejected: { box: "border-bugambilia bg-crema-claro", dot: "bg-bugambilia text-white", badge: "bg-bugambilia text-white", glyph: "!" },
};

// Línea de pasos vertical. El hito actual se expande y es el único que muestra acción principal.
export default function MilestoneSteps({ items }: { items: StepItem[] }) {
  return (
    <ol className="relative space-y-3">
      {items.map((m, i) => {
        const t = TONE[m.state];
        return (
          <li key={m.id} className="relative flex gap-4" aria-current={m.current ? "step" : undefined}>
            {i < items.length - 1 && <span aria-hidden className="absolute left-5 top-10 -bottom-3 w-0.5 bg-stone-300" />}
            <span aria-hidden className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-lg font-bold ${t.dot} ${m.current ? "ring-4 ring-mango/40" : ""}`}>
              {t.glyph || m.order}
            </span>
            <div className={`min-w-0 flex-1 rounded-3xl border-2 ${t.box} ${m.current ? "p-5" : "px-4 py-3"}`}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h3 className={`font-bold text-tinta ${m.current ? "text-xl" : "text-base"}`}>{m.title}</h3>
                <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${t.badge}`}>{STEP_LABEL[m.state]}</span>
                <span className="ml-auto font-bold text-tinta">{formatCop(m.amountCop)}</span>
              </div>
              {m.current && <p className="mt-2 text-suave">{m.description}</p>}
              {m.state === "rejected" && m.reason && (
                <div className="mt-2 rounded-xl border-2 border-bugambilia bg-white p-3 text-sm text-tinta">
                  <p className="font-bold text-bugambilia">Motivo del rechazo</p>
                  <p className="mt-1 whitespace-pre-line">{m.reason}</p>
                </div>
              )}
              {m.hint && <p className="mt-2 text-sm text-tinta">{m.hint}</p>}
              {m.current && m.body && <div className="mt-4">{m.body}</div>}
              {m.proof && (m.proof.sha256 || m.proof.links.length > 0) && (
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer font-bold text-emerald-700">Ver comprobante en la blockchain</summary>
                  <div className="mt-2 space-y-1 text-suave">
                    {m.proof.sha256 && <p className="break-all">Huella digital del archivo (sha256): <code>{m.proof.sha256}</code></p>}
                    {m.proof.links.map((l) => (
                      <p key={l.href}><a href={l.href} target="_blank" rel="noreferrer" className="font-bold text-emerald-700 underline">{l.label}</a></p>
                    ))}
                  </div>
                </details>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
