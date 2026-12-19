import "server-only";
import { Asset, BASE_FEE, Horizon, Keypair, Networks, Operation, TransactionBuilder } from "@stellar/stellar-sdk";

const horizon = () => new Horizon.Server(process.env.HORIZON_URL || "https://horizon-testnet.stellar.org");
const foundation = () => Keypair.fromSecret(process.env.FOUNDATION_SECRET!); // solo servidor
const renova = () => new Asset("RENOVA", process.env.FOUNDATION_PUBLIC_KEY!);

async function renovaBalance(pk: string) {
  try {
    const acc = await horizon().loadAccount(pk);
    const b = acc.balances.find(
      (x) => x.asset_type !== "native" && "asset_code" in x && x.asset_code === "RENOVA" && x.asset_issuer === process.env.FOUNDATION_PUBLIC_KEY,
    );
    return b && "is_authorized" in b ? { authorized: !!b.is_authorized, balance: parseFloat(b.balance) } : null;
  } catch {
    return null; // cuenta inexistente o sin trustline
  }
}

export async function hasSeal(pk: string) {
  const b = await renovaBalance(pk);
  return !!b && b.authorized && b.balance >= 1;
}

async function submit(ops: ReturnType<typeof Operation.payment>[]) {
  const kp = foundation();
  const acc = await horizon().loadAccount(kp.publicKey());
  const b = new TransactionBuilder(acc, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET });
  ops.forEach((o) => b.addOperation(o));
  const tx = b.setTimeout(60).build();
  tx.sign(kp);
  return (await horizon().submitTransaction(tx)).hash;
}

// Devuelve el hash, o null si la org ya tenía el sello (no reenvía).
export async function grantSeal(orgPublicKey: string) {
  if (await hasSeal(orgPublicKey)) return null;
  return submit([
    Operation.setTrustLineFlags({ trustor: orgPublicKey, asset: renova(), flags: { authorized: true } }) as never,
    Operation.payment({ destination: orgPublicKey, asset: renova(), amount: "1" }),
  ]);
}

export async function revokeSeal(orgPublicKey: string) {
  const b = await renovaBalance(orgPublicKey);
  const ops = [];
  if (b && b.balance > 0) ops.push(Operation.clawback({ asset: renova(), from: orgPublicKey, amount: b.balance.toFixed(7) }));
  ops.push(Operation.setTrustLineFlags({ trustor: orgPublicKey, asset: renova(), flags: { authorized: false } }));
  return submit(ops as never);
}
