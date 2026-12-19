// TRM oficial (datos.gov.co, dataset 32sa-8pi3). Cache 1 h; si falla, último valor conocido o fallback.
const URL = "https://www.datos.gov.co/resource/32sa-8pi3.json?$order=vigenciadesde%20DESC&$limit=1";
const FALLBACK = 3445.69;

export type Trm = { valor: number; vigenciaDesde: string; fuente: string };
let last: Trm | null = null;

export async function getTrm(): Promise<Trm> {
  try {
    const res = await fetch(URL, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const [row] = await res.json();
    const valor = Number(row?.valor);
    if (!(valor > 0)) throw new Error("TRM inválida");
    return (last = { valor, vigenciaDesde: String(row.vigenciadesde).slice(0, 10), fuente: "datos.gov.co" });
  } catch {
    return last ?? { valor: FALLBACK, vigenciaDesde: "", fuente: "fallback" };
  }
}

// COP -> USDC con 7 decimales (stroops), redondeo hacia abajo, aritmética entera.
export function copToUsdc(cop: number, trm: number): string {
  const stroops = Math.floor((cop * 1e7 * 100) / Math.round(trm * 100));
  const s = String(stroops).padStart(8, "0");
  return `${s.slice(0, -7)}.${s.slice(-7)}`;
}

export const formatCop = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);
