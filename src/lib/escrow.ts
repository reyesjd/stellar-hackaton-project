import "server-only";
import { Address, Contract, Keypair, Networks, TransactionBuilder, BASE_FEE, nativeToScVal, rpc, scValToNative, xdr } from "@stellar/stellar-sdk";

// Cliente del contrato contracts/renova-escrow. Firma en servidor con la clave del rol.
const server = () => new rpc.Server(process.env.SOROBAN_RPC_URL || "https://soroban-testnet.stellar.org");
const contract = () => new Contract(process.env.ESCROW_CONTRACT_ID!);
const key = (role: "foundation" | "donor" | "org") => Keypair.fromSecret(process.env[`${role.toUpperCase()}_SECRET`]!);

const u64 = (n: number | bigint) => nativeToScVal(BigInt(n), { type: "u64" });
const u32 = (n: number) => nativeToScVal(n, { type: "u32" });
const addr = (pk: string) => new Address(pk).toScVal();

// "12.5" -> 125000000n (7 decimales, sin float)
export function toStroops(amount: string): bigint {
  const m = amount.trim().match(/^(\d+)(?:\.(\d{1,7}))?$/);
  if (!m) throw new Error(`Monto USDC inválido: ${amount}`);
  return BigInt(m[1]) * BigInt(10000000) + BigInt((m[2] ?? "").padEnd(7, "0"));
}
const i128 = (v: bigint) => nativeToScVal(v, { type: "i128" });

async function call(role: "foundation" | "donor" | "org", method: string, ...args: xdr.ScVal[]) {
  const kp = key(role);
  const s = server();
  const acc = await s.getAccount(kp.publicKey());
  const tx = await s.prepareTransaction(
    new TransactionBuilder(acc, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET })
      .addOperation(contract().call(method, ...args))
      .setTimeout(60)
      .build(),
  );
  tx.sign(kp);
  const sent = await s.sendTransaction(tx);
  if (sent.status === "ERROR") throw new Error(`${method}: envío rechazado`);
  const done = await s.pollTransaction(sent.hash, { attempts: 30 });
  if (done.status !== "SUCCESS") throw new Error(`${method}: ${done.status} (tx ${sent.hash})`);
  return sent.hash;
}

export const createCampaignOnChain = (id: number | bigint, receiverPk: string, amountsUsdc: string[]) =>
  call("foundation", "create_campaign", u64(id), addr(receiverPk), xdr.ScVal.scvVec(amountsUsdc.map((a) => i128(toStroops(a)))));

export const fundCampaign = (id: number | bigint, fromRole: "donor" | "foundation", amountUsdc: string) =>
  call(fromRole, "fund", u64(id), addr(key(fromRole).publicKey()), i128(toStroops(amountUsdc)));

export const submitEvidenceOnChain = (id: number | bigint, index: number, hashHex: string) => {
  if (!/^[0-9a-f]{64}$/i.test(hashHex)) throw new Error("hash sha256 hex de 64 caracteres requerido");
  // ponytail: el receiver firma como ORG; con varias organizaciones, pasar el rol/clave del receiver.
  return call("org", "submit_evidence", u64(id), u32(index), nativeToScVal(Buffer.from(hashHex, "hex"), { type: "bytes" }));
};

export const approveMilestone = (id: number | bigint, index: number) => call("foundation", "approve", u64(id), u32(index));
export const rejectMilestone = (id: number | bigint, index: number) => call("foundation", "reject", u64(id), u32(index));
export const releaseMilestone = (id: number | bigint, index: number) => call("foundation", "release", u64(id), u32(index));

export type OnChainCampaign = {
  receiver: string;
  funded: bigint; // stroops (7 decimales)
  released: bigint;
  milestones: { amount: bigint; status: "Pending" | "Submitted" | "Approved" | "Rejected" | "Released"; evidence: string | null }[];
};

// Simulación de solo lectura: no firma ni envía.
export async function getCampaignOnChain(id: number | bigint): Promise<OnChainCampaign> {
  const s = server();
  const src = await s.getAccount(process.env.FOUNDATION_PUBLIC_KEY!);
  const tx = new TransactionBuilder(src, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET })
    .addOperation(contract().call("get_campaign", u64(id)))
    .setTimeout(60)
    .build();
  const sim = await s.simulateTransaction(tx);
  if (!rpc.Api.isSimulationSuccess(sim) || !sim.result) throw new Error("get_campaign: campaña no encontrada o simulación fallida");
  const c = scValToNative(sim.result.retval);
  return {
    receiver: c.receiver,
    funded: c.funded,
    released: c.released,
    milestones: c.milestones.map((m: { amount: bigint; status: [OnChainCampaign["milestones"][0]["status"]]; evidence?: Buffer | null }) => ({
      amount: m.amount,
      status: m.status[0],
      evidence: m.evidence ? Buffer.from(m.evidence).toString("hex") : null,
    })),
  };
}
