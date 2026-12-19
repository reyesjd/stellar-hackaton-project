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
