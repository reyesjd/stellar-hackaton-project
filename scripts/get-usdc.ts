// Consigue USDC de testnet para DONOR y FOUNDATION vía DEX (XLM -> USDC). Uso: npx tsx scripts/get-usdc.ts
import { Asset, BASE_FEE, Horizon, Keypair, Networks, Operation, TransactionBuilder } from "@stellar/stellar-sdk";

process.loadEnvFile(".env.local");
const horizon = new Horizon.Server(process.env.HORIZON_URL || "https://horizon-testnet.stellar.org");
const usdc = new Asset("USDC", process.env.USDC_ISSUER!);
const XLM_IN = "200";

const balance = async (pk: string) =>
  (await horizon.loadAccount(pk)).balances.find(
    (b) => "asset_code" in b && b.asset_code === "USDC" && b.asset_issuer === usdc.issuer,
  )?.balance ?? null;

async function swap(name: string, secret: string) {
  const kp = Keypair.fromSecret(secret);
  const paths = await horizon.strictSendPaths(Asset.native(), XLM_IN, [usdc]).call();
  if (!paths.records.length) throw new Error("sin ruta XLM->USDC en el DEX");
  const best = Math.max(...paths.records.map((r) => Number(r.destination_amount)));
  const destMin = (best * 0.5).toFixed(7); // slippage holgado
  const acc = await horizon.loadAccount(kp.publicKey());
  const b = new TransactionBuilder(acc, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET });
  if ((await balance(kp.publicKey())) === null) b.addOperation(Operation.changeTrust({ asset: usdc }));
  b.addOperation(
    Operation.pathPaymentStrictSend({
      sendAsset: Asset.native(),
      sendAmount: XLM_IN,
      destination: kp.publicKey(),
      destAsset: usdc,
      destMin,
    }),
  );
  const tx = b.setTimeout(60).build();
  tx.sign(kp);
  const r = await horizon.submitTransaction(tx);
  console.log(`${name}: ${XLM_IN} XLM -> ~${best.toFixed(2)} USDC (tx ${r.hash})`);
}

async function main() {
  for (const n of ["DONOR", "FOUNDATION"] as const) {
    try {
      await swap(n, process.env[`${n}_SECRET`]!);
    } catch (e) {
      const d = (e as { response?: { data?: { extras?: { result_codes?: unknown } } } }).response?.data?.extras?.result_codes;
      console.error(`${n}: FALLO`, d ? JSON.stringify(d) : (e as Error).message);
    }
    console.log(`${n} USDC:`, await balance(process.env[`${n}_PUBLIC_KEY`]!));
  }
}
main();
