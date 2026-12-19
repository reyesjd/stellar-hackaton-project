import "server-only";
import { Horizon } from "@stellar/stellar-sdk";

export type Balances = { xlm: string; usdc: string; renova: string | null };

// Saldos en vivo desde Horizon. Devuelve null si Horizon falla o la cuenta no existe.
export async function getBalances(publicKey: string): Promise<Balances | null> {
  try {
    const acc = await new Horizon.Server(process.env.HORIZON_URL || "https://horizon-testnet.stellar.org").loadAccount(publicKey);
    const find = (code: string, issuer?: string) =>
      acc.balances.find((b) => "asset_code" in b && b.asset_code === code && (!issuer || b.asset_issuer === issuer))?.balance;
    const fmt = (v?: string) => (v ? parseFloat(v).toLocaleString("es-CO", { maximumFractionDigits: 2 }) : "0");
    const native = acc.balances.find((b) => b.asset_type === "native")?.balance;
    const renova = find("RENOVA", process.env.FOUNDATION_PUBLIC_KEY);
    return { xlm: fmt(native), usdc: fmt(find("USDC", process.env.USDC_ISSUER)), renova: renova ? fmt(renova) : null };
  } catch {
    return null;
  }
}
