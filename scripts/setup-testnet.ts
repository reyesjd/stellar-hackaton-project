import { readFileSync, writeFileSync, existsSync } from "node:fs";
import {
  Asset,
  AuthClawbackEnabledFlag,
  AuthRequiredFlag,
  AuthRevocableFlag,
  BASE_FEE,
  Horizon,
  Keypair,
  Networks,
  Operation,
  TransactionBuilder,
} from "@stellar/stellar-sdk";

const ENV_FILE = ".env.local";
const HORIZON_URL = "https://horizon-testnet.stellar.org";
// Emisor de USDC (Circle) en testnet. VERIFICAR contra la documentación de Trustless Work
// (docs.trustlesswork.com) antes de usarlo en el escrow; se puede cambiar con USDC_ISSUER.
const DEFAULT_USDC_ISSUER = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";

// --- .env.local: lectura y actualización simple (KEY=VALUE por línea) ---
const env: Record<string, string> = {};
if (existsSync(ENV_FILE)) {
  for (const line of readFileSync(ENV_FILE, "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2];
  }
}
const save = () =>
  writeFileSync(ENV_FILE, Object.entries(env).map(([k, v]) => `${k}=${v}`).join("\n") + "\n");

const horizon = new Horizon.Server(env.HORIZON_URL || HORIZON_URL);
const usdcIssuer = process.env.USDC_ISSUER || env.USDC_ISSUER || DEFAULT_USDC_ISSUER;

// Reutiliza la clave si ya está en .env.local; si no, genera una nueva.
function keypair(name: "FOUNDATION" | "ORG" | "DONOR") {
  const secret = env[`${name}_SECRET`];
  const kp = secret ? Keypair.fromSecret(secret) : Keypair.random();
  env[`${name}_SECRET`] = kp.secret();
  env[`${name}_PUBLIC_KEY`] = kp.publicKey();
  return kp;
}

const link = (pk: string) => `https://stellar.expert/explorer/testnet/account/${pk}`;
const log = (ok: boolean, msg: string) => console.log(`${ok ? "OK   " : "FALLO"} ${msg}`);

async function loadOrNull(pk: string) {
  try {
    return await horizon.loadAccount(pk);
  } catch {
    return null;
  }
}

async function fund(name: string, kp: Keypair) {
  if (await loadOrNull(kp.publicKey())) return log(true, `${name}: cuenta ya existe`);
  const res = await fetch(`https://friendbot.stellar.org?addr=${kp.publicKey()}`);
  log(res.ok, `${name}: friendbot (HTTP ${res.status})`);
}

async function submit(kp: Keypair, op: ReturnType<typeof Operation.setOptions>) {
  const acc = await horizon.loadAccount(kp.publicKey());
  const tx = new TransactionBuilder(acc, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET })
    .addOperation(op)
    .setTimeout(60)
    .build();
  tx.sign(kp);
  return horizon.submitTransaction(tx);
}

async function trustline(name: string, kp: Keypair, asset: Asset) {
  const label = `${name}: trustline ${asset.code}`;
  try {
    await submit(kp, Operation.changeTrust({ asset }));
    log(true, label);
  } catch (e: unknown) {
    const codes = (e as { response?: { data?: { extras?: { result_codes?: unknown } } } }).response?.data?.extras
      ?.result_codes;
    log(false, `${label} ${codes ? JSON.stringify(codes) : (e as Error).message}`);
  }
}

async function main() {
  const foundation = keypair("FOUNDATION");
  const org = keypair("ORG");
  const donor = keypair("DONOR");
  Object.assign(env, {
    USDC_ISSUER: usdcIssuer,
    STELLAR_NETWORK: "testnet",
    HORIZON_URL: env.HORIZON_URL || HORIZON_URL,
  });
  save(); // guarda claves antes de tocar la red para no perderlas

  for (const [n, kp] of [["FOUNDATION", foundation], ["ORG", org], ["DONOR", donor]] as const) await fund(n, kp);

  // Flags del emisor RENOVA (se activan una sola vez).
  const wanted = { auth_required: true, auth_revocable: true, auth_clawback_enabled: true };
  try {
    const f = (await horizon.loadAccount(foundation.publicKey())).flags;
    if (f.auth_required && f.auth_revocable && f.auth_clawback_enabled) {
      log(true, "FOUNDATION: flags ya activos");
    } else {
      await submit(
        foundation,
        Operation.setOptions({ setFlags: AuthRequiredFlag | AuthRevocableFlag | AuthClawbackEnabledFlag }),
      );
      log(true, `FOUNDATION: flags ${Object.keys(wanted).join(", ")}`);
    }
  } catch (e) {
    log(false, `FOUNDATION: flags ${(e as Error).message}`);
  }

  const usdc = new Asset("USDC", usdcIssuer);
  const renova = new Asset("RENOVA", foundation.publicKey());
  await trustline("ORG", org, usdc);
  await trustline("DONOR", donor, usdc);
  await trustline("ORG", org, renova);

  console.log("\nCuentas (testnet):");
  for (const [n, kp] of [["FOUNDATION", foundation], ["ORG", org], ["DONOR", donor]] as const)
    console.log(`  ${n}: ${kp.publicKey()}\n    ${link(kp.publicKey())}`);
  console.log(`\nClaves secretas guardadas en ${ENV_FILE} (no se imprimen). USDC de prueba: https://faucet.circle.com`);
}

main().catch((e) => {
  console.error("Error:", (e as Error).message);
  process.exit(1);
});
