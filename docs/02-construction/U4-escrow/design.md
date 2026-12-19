# U4 · Escrow — Diseño

Contrato `contracts/renova-escrow` (Rust, soroban-sdk 25.3.2). Un contrato para todas las campañas (ver ADR-08).

## Interfaz

| Función | Autoriza | Efecto |
|---|---|---|
| `__constructor(admin, token)` | — | admin = fundación; token = SAC de USDC |
| `create_campaign(id: u64, receiver, milestones: Vec<i128>)` | admin | crea campaña; error si existe |
| `fund(id, from, amount)` | from | transfiere USDC de `from` al contrato; suma `funded` |
| `submit_evidence(id, index, hash: BytesN<32>)` | receiver | Pending/Rejected -> Submitted; guarda solo el hash |
| `approve(id, index)` / `reject(id, index)` | admin | Submitted -> Approved / Rejected |
| `release(id, index)` | admin | Approved y `funded - released >= amount`: transfiere al receiver; -> Released |
| `get_campaign(id)` | — | receiver, hitos (amount, status, evidence), funded, released |

Eventos: `fund`, `submit`, `approve`, `reject`, `release`. Errores: `CampaignExists`, `CampaignNotFound`, `MilestoneNotFound`, `InvalidAmount`, `InvalidStatus`, `InsufficientFunds`. Montos en stroops (USDC, 7 decimales).

## Estados del hito

```mermaid
stateDiagram-v2
  [*] --> Pending
  Pending --> Submitted: submit_evidence
  Submitted --> Approved: approve
  Submitted --> Rejected: reject
  Rejected --> Submitted: submit_evidence
  Approved --> Released: release
```

## Roles
Fundación = admin (aprueba, rechaza, libera, crea campañas). Organización = receiver (sube hash). Donante o fundación = `fund`. Privacidad (ADR-04): on-chain solo direcciones, montos y hash sha256.

## Cliente
`src/lib/escrow.ts` (server-only): `createCampaignOnChain`, `fundCampaign`, `submitEvidenceOnChain`, `approveMilestone`, `rejectMilestone`, `releaseMilestone`, `getCampaignOnChain`. Variables: `ESCROW_CONTRACT_ID`, `USDC_SAC_ID`, `SOROBAN_RPC_URL` (opcional).

## Build, deploy y pruebas
```
cd contracts/renova-escrow
cargo test
cargo build --target wasm32v1-none --release   # rustup target add wasm32v1-none
cd ../.. && npx tsx scripts/get-usdc.ts        # USDC vía DEX para DONOR y FOUNDATION
npx tsx scripts/deploy-escrow.ts               # SAC (si falta) + wasm + constructor; guarda IDs en .env.local
npx tsx scripts/test-escrow.ts                 # prueba e2e real en testnet
```
No se usa stellar-cli: el deploy es con `@stellar/stellar-sdk`.

## Resultado de la construcción
- soroban-sdk 25.3.2 (`soroban-sdk = "25"`). La 30.1.0 compila los tests pero su build script exige stellar-cli v30+ para generar el wasm, y el proyecto no usa stellar-cli.
- Build: `cargo build --target wasm32v1-none --release` -> `target/wasm32v1-none/release/renova_escrow.wasm` (9277 bytes).
- `cargo test`: 6 passed, 0 failed.
- Contract id (testnet): `CBVVFFGPU3I6ASRDSTFURWEF43XY3G4UFAG5TCLEIUILT5S2E5YU5PIB` (tx deploy `76295f1c234e356faf285fe47344d152ec043825261c23f375bd6aadbf6d3d8c`).
- e2e (`scripts/test-escrow.ts`, campaña 1797703140):
  - create `9ffaa9e3a70e82d0978ce07bb147f1f034570e617e5f1928ae7a0c91d6c863d5`
  - fund `082e62731f2f76958d5d02b620c9a84c5bfe62d45ca2ecf203b05a0ff96d4b2f`
  - submit `0452ee86336a718599cfb8970d19287a6c1d87008f3c6c73719abac59375fdf4`
  - approve `80aeaa649f186e0c63d33e0daedd74bd04ac50b423ad47eaeb48bd30df374d45`
  - release `aba0a7240a9d32a33a7a1ea5fee773e0fd7622e20394fe13c4d8c82dc37b6d4c`
  - Estado final: funded 20000000, released 10000000, hito 0 Released con evidencia, hitos 1 y 2 Pending.
