"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/courses";
import { approveMilestone, rejectMilestone, releaseMilestone } from "@/lib/escrow";
import { getRole } from "@/lib/role";

export type ReviewState = { error: string } | null;
type Act = "approve" | "reject" | "release";

export async function review(act: Act, milestoneId: string, _prev: ReviewState, form?: FormData): Promise<ReviewState> {
  if ((await getRole()) !== "fundacion") return { error: "Solo la fundación puede revisar hitos." };
  const reason = act === "reject" ? String(form?.get("reason") ?? "").trim() : "";
  if (act === "reject" && (reason.length < 10 || reason.length > 500)) return { error: "Escribe el motivo del rechazo (entre 10 y 500 caracteres) para que la organización sepa qué corregir." };
  const m = await db.milestone.findUnique({ where: { id: milestoneId }, include: { campaign: true } });
  if (!m) return { error: "Hito no encontrado." };
  const cid = m.campaign.escrowContractId;
  if (!process.env.ESCROW_CONTRACT_ID || !cid || !/^\d+$/.test(cid)) return { error: "Campaña sin escrow on-chain disponible." };
  const need = act === "release" ? "approved" : "submitted";
  if (m.status !== need) return { error: `El hito debe estar en estado ${need}.` };
  const index = m.order - 1; // Milestone.order es base 1; el contrato usa base 0
  try {
    if (act === "approve") {
      const tx = await approveMilestone(BigInt(cid), index);
      await db.milestone.update({ where: { id: m.id }, data: { status: "approved", approveTxHash: tx, rejectionReason: null } });
    } else if (act === "reject") {
      await rejectMilestone(BigInt(cid), index);
      await db.milestone.update({ where: { id: m.id }, data: { status: "rejected", rejectionReason: reason } });
    } else {
      const tx = await releaseMilestone(BigInt(cid), index);
      await db.milestone.update({ where: { id: m.id }, data: { status: "released", releaseTxHash: tx } });
    }
  } catch (e) {
    return { error: `Falló la operación on-chain: ${e instanceof Error ? e.message : "error"}` };
  }
  revalidatePath(`/fundacion/campanas/${m.campaignId}`);
  return null;
}
