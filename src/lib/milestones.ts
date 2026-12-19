// Reglas de hitos compartidas por la UI y las Server Actions. Sin dependencias de servidor (testeable con tsx).
export type MsInput = { id: string; order: number; status: string; amountCop: number };
export type ChainState = { funded: bigint; released: bigint; milestones: { amount: bigint }[] } | null;
export type Check = { ok: true } | { ok: false; code: "campaign" | "status" | "blocked" | "chain" | "funds"; message: string };

const cop = (n: number) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

// Un hito acepta evidencia solo si: campaña activa, hitos previos liberados, hito pending/rejected
// y saldo on-chain (funded - released) >= monto del hito. Sin lectura on-chain, se bloquea.
export function canSubmitEvidence(campaign: { status: string }, milestones: MsInput[], milestoneId: string, chain: ChainState): Check {
  const m = milestones.find((x) => x.id === milestoneId);
  if (!m) return { ok: false, code: "status", message: "Hito no encontrado." };
  if (campaign.status !== "active") return { ok: false, code: "campaign", message: "La campaña debe estar publicada." };
  if (m.status !== "pending" && m.status !== "rejected") return { ok: false, code: "status", message: "Este hito no admite evidencia." };
  if (milestones.some((x) => x.order < m.order && x.status !== "released"))
    return { ok: false, code: "blocked", message: "Este hito se habilita cuando se libere el hito anterior." };
  const need = chain?.milestones[m.order - 1]?.amount;
  if (!chain || need === undefined)
    return { ok: false, code: "chain", message: "No pudimos verificar los fondos protegidos. Intenta de nuevo en unos minutos." };
  const available = chain.funded - chain.released;
  if (available < need) {
    // Se expresa en COP proporcional al monto del hito (evita depender de la TRM del día).
    const availCop = need > BigInt(0) ? Math.floor((m.amountCop * Number(available > BigInt(0) ? available : BigInt(0))) / Number(need)) : 0;
    return {
      ok: false, code: "funds",
      message: `Faltan ${cop(m.amountCop - availCop)} en donaciones para cubrir este hito (disponible: ${cop(availCop)} de ${cop(m.amountCop)}).`,
    };
  }
  return { ok: true };
}

export type StepState = "blocked" | "waiting" | "ready" | "review" | "approved" | "paid" | "rejected";
export const STEP_LABEL: Record<StepState, string> = {
  blocked: "Bloqueado", waiting: "Esperando fondos", ready: "Listo para subir evidencia", review: "En revisión",
  approved: "Aprobado, falta el pago", paid: "Pagado", rejected: "Rechazado: corregir y reenviar",
};

// Estado visible de un hito (misma regla que canSubmitEvidence para los pending/rejected).
export function stepState(campaign: { status: string }, milestones: MsInput[], m: MsInput, chain: ChainState): { state: StepState; hint?: string } {
  if (m.status === "released") return { state: "paid" };
  if (m.status === "approved") return { state: "approved" };
  if (m.status === "submitted") return { state: "review" };
  const c = canSubmitEvidence(campaign, milestones, m.id, chain);
  if (c.ok) return { state: m.status === "rejected" ? "rejected" : "ready" };
  if (c.code === "funds" || c.code === "chain") return { state: m.status === "rejected" ? "rejected" : "waiting", hint: c.message };
  return { state: "blocked", hint: c.message };
}

// Dinero en COP para la barra. Convierte stroops a COP con la proporción monto-hito COP / monto-hito on-chain
// (sin depender de la TRM del día). Sin lectura on-chain, cae a datos de la DB.
export function moneyCop(milestones: MsInput[], chain: ChainState, donatedCop: number) {
  const goal = milestones.reduce((a, m) => a + m.amountCop, 0);
  const paid = milestones.filter((m) => m.status === "released").reduce((a, m) => a + m.amountCop, 0);
  const stroops = chain?.milestones.reduce((a, m) => a + m.amount, BigInt(0)) ?? BigInt(0);
  if (!chain || stroops === BigInt(0)) return { goal, raised: donatedCop, released: paid, fromChain: false };
  const conv = (v: bigint) => Math.round((Number(v) / Number(stroops)) * goal);
  return { goal, raised: conv(chain.funded), released: conv(chain.released), fromChain: true };
}
