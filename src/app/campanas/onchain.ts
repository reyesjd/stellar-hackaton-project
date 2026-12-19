import "server-only";
import { getCampaignOnChain, type OnChainCampaign } from "@/lib/escrow";

export const EXPLORER = "https://stellar.expert/explorer/testnet";
export const usdc = (stroops: bigint) => {
  const s = stroops.toString().padStart(8, "0");
  return `${s.slice(0, -7)}.${s.slice(-7)}`;
};

// null si no hay contrato, la campaña no está publicada o la lectura falla (la UI cae a la DB).
export async function readChain(escrowContractId: string | null): Promise<OnChainCampaign | null> {
  if (!process.env.ESCROW_CONTRACT_ID || !escrowContractId || !/^\d+$/.test(escrowContractId)) return null;
  try {
    return await getCampaignOnChain(BigInt(escrowContractId));
  } catch {
    return null;
  }
}
