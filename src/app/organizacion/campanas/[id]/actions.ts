"use server";

import { revalidatePath } from "next/cache";
import { db, getDemoOrg } from "@/lib/courses";
import { saveEvidence } from "@/lib/evidence";
import { createCampaignOnChain, submitEvidenceOnChain } from "@/lib/escrow";
import { copToUsdc, getTrm } from "@/lib/trm";
import { readChain } from "@/app/campanas/onchain";
import { canSubmitEvidence } from "@/lib/milestones";

export type EvState = { error?: string; ok?: string } | null;

async function ownCampaign(id: string) {
  const org = await getDemoOrg();
  return db.campaign.findFirst({ where: { id, organizationId: org.id }, include: { milestones: { orderBy: { order: "asc" } } } });
}

const NO_ESCROW = "Escrow no desplegado: falta ESCROW_CONTRACT_ID.";

export async function publishCampaign(id: string, _prev: EvState): Promise<EvState> {
  if (!process.env.ESCROW_CONTRACT_ID) return { error: NO_ESCROW };
  const org = await getDemoOrg();
  const c = await ownCampaign(id);
  if (!c || c.status !== "draft") return { error: "La campaña no está en borrador." };
  if (!org.sealTxHash) return { error: "La organización necesita el Sello Renova para publicar." };
  const receiver = org.stellarPublicKey || process.env.ORG_PUBLIC_KEY;
  if (!receiver) return { error: "La organización no tiene llave pública Stellar." };
  const onChainId = Date.now(); // u64 on-chain
  try {
    const trm = await getTrm();
    await createCampaignOnChain(onChainId, receiver, c.milestones.map((m) => copToUsdc(m.amountCop, trm.valor)));
  } catch (e) {
    return { error: `No se pudo publicar on-chain: ${e instanceof Error ? e.message : "error desconocido"}` };
  }
  await db.campaign.update({ where: { id }, data: { status: "active", escrowContractId: String(onChainId) } });
  revalidatePath(`/organizacion/campanas/${id}`);
  revalidatePath("/organizacion/campanas");
  return { ok: "Campaña publicada." };
}

export async function submitEvidence(campaignId: string, milestoneId: string, _prev: EvState, form: FormData): Promise<EvState> {
  const c = await ownCampaign(campaignId);
  const m = c?.milestones.find((x) => x.id === milestoneId);
  if (!c || !m) return { error: "Hito no encontrado." };
  if (!process.env.ESCROW_CONTRACT_ID) return { error: NO_ESCROW };
  // Validación en servidor (misma regla que la UI): campaña activa, hitos previos liberados, fondos on-chain suficientes.
  const check = canSubmitEvidence(c, c.milestones, m.id, await readChain(c.escrowContractId));
  if (!check.ok) return { error: check.message };
  const file = form.get("file");
  const note = String(form.get("note") ?? "").trim();
  if (!(file instanceof File)) return { error: "Selecciona un archivo." };
  try {
    const { path, sha256 } = await saveEvidence(file);
    if (!c.escrowContractId) return { error: "La campaña no tiene id on-chain." };
    // order se guarda base 1 al crear la campaña; el contrato usa índice base 0. Si falla on-chain, no se toca la BD.
    await submitEvidenceOnChain(Number(c.escrowContractId), m.order - 1, sha256);
    await db.milestone.update({
      where: { id: m.id },
      data: { evidencePath: path, evidenceHash: sha256, evidenceNote: note, status: "submitted", rejectionReason: null },
    });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "No se pudo guardar la evidencia." };
  }
  revalidatePath(`/organizacion/campanas/${campaignId}`);
  return { ok: "Evidencia enviada." };
}
