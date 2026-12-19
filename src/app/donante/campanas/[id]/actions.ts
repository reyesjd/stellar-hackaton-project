"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/courses";
import { fundCampaign } from "@/lib/escrow";
import { getRole } from "@/lib/role";
import { copToUsdc, getTrm } from "@/lib/trm";

export type DonState = { error?: string } | null;

// origin "donor" = donación de un donante (requiere KYC); "foundation" = aporte propio (donorId null).
export async function donate(campaignId: string, origin: "donor" | "foundation", _prev: DonState, form: FormData): Promise<DonState> {
  if (!process.env.ESCROW_CONTRACT_ID) return { error: "Escrow no desplegado: falta ESCROW_CONTRACT_ID." };
  if (origin === "foundation" && (await getRole()) !== "fundacion") return { error: "Solo la fundación puede aportar." };
  const amountCop = Math.round(Number(form.get("amountCop")));
  if (!(amountCop > 0)) return { error: "Ingresa un monto en COP mayor a 0." };
  const c = await db.campaign.findUnique({ where: { id: campaignId } });
  if (!c || c.status !== "active" || !c.escrowContractId) return { error: "La campaña no está activa." };
  const donor = origin === "donor" ? await db.donor.findFirst() : null;
  if (origin === "donor" && !donor?.kycVerified) return { error: "La fundación debe verificarte antes de donar (prevención de lavado de activos)." };
  let id: string;
  try {
    const trm = await getTrm();
    const amountUsdc = copToUsdc(amountCop, trm.valor);
    const txHash = await fundCampaign(Number(c.escrowContractId), origin, amountUsdc);
    ({ id } = await db.donation.create({
      data: { campaignId, donorId: donor?.id ?? null, amountCop, amountUsdc, trm: trm.valor, txHash },
    }));
  } catch (e) {
    return { error: `No se pudo registrar la donación: ${e instanceof Error ? e.message : "error desconocido"}` };
  }
  revalidatePath("/donante");
  redirect(`/certificado/${id}`);
}
