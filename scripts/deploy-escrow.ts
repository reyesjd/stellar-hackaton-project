// Compila antes: cd contracts/renova-escrow && cargo build --target wasm32v1-none --release
// Uso: npx tsx scripts/deploy-escrow.ts  (despliega SAC de USDC si falta + el escrow; guarda IDs en .env.local)
import { readFileSync, writeFileSync } from "node:fs";
import { Address, Asset, BASE_FEE, Keypair, Networks, Operation, TransactionBuilder, hash, rpc, scValToNative } from "@stellar/stellar-sdk";

const ENV = ".env.local";
process.loadEnvFile(ENV);
const WASM = "contracts/renova-escrow/target/wasm32v1-none/release/renova_escrow.wasm";
const server = new rpc.Server(process.env.SOROBAN_RPC_URL || "https://soroban-testnet.stellar.org");
const kp = Keypair.fromSecret(process.env.FOUNDATION_SECRET!);

async function send(op: ReturnType<typeof Operation.invokeHostFunction>) {
  const acc = await server.getAccount(kp.publicKey());
  const tx = await server.prepareTransaction(
    new TransactionBuilder(acc, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET }).addOperation(op).setTimeout(60).build(),
  );
  tx.sign(kp);
  const sent = await server.sendTransaction(tx);
  if (sent.status === "ERROR") throw new Error("envío rechazado");
  const done = await server.pollTransaction(sent.hash, { attempts: 40 });
  if (done.status !== "SUCCESS") throw new Error(`${done.status} (tx ${sent.hash})`);
  return { hash: sent.hash, ret: done.returnValue };
}

function saveEnv(k: string, v: string) {
  const lines = readFileSync(ENV, "utf8").split("\n").filter((l) => l && !l.startsWith(`${k}=`));
  writeFileSync(ENV, [...lines, `${k}=${v}`].join("\n") + "\n");
}

async function main() {
  const usdc = new Asset("USDC", process.env.USDC_ISSUER!);
  const sacId = usdc.contractId(Networks.TESTNET);
  try {
    await send(Operation.createStellarAssetContract({ asset: usdc }));
    console.log("SAC USDC desplegado:", sacId);
  } catch (e) {
    console.log("SAC USDC (ya existía o no se pudo desplegar):", (e as Error).message.slice(0, 120));
  }
  saveEnv("USDC_SAC_ID", sacId);

  const wasm = readFileSync(WASM);
  const up = await send(Operation.uploadContractWasm({ wasm }));
  console.log("wasm subido, tx", up.hash);
  const created = await send(
    Operation.createCustomContract({
      address: new Address(kp.publicKey()),
      wasmHash: hash(wasm),
      constructorArgs: [new Address(kp.publicKey()).toScVal(), new Address(sacId).toScVal()],
    }),
  );
  const id = scValToNative(created.ret!) as string;
  saveEnv("ESCROW_CONTRACT_ID", id);
  console.log("ESCROW_CONTRACT_ID:", id, "tx", created.hash);
}
main().catch((e) => { console.error(e); process.exit(1); });
