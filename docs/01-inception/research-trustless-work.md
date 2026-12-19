# Investigación: Trustless Work API (para U4–U6)

Fuente: docs.trustlesswork.com (docs V1, consultadas el 2026-12-19). Existe un árbol V2 (`/trustless-work/v2-en/`) que no se revisó en detalle; confirmar versión antes de integrar.

## Base y autenticación

- Testnet: `https://dev.api.trustlesswork.com` (Swagger en `/docs`). Mainnet: `https://api.trustlesswork.com`.
- Header: `x-api-key: <API key>` + `Content-Type: application/json`.
- API key: conectar wallet en https://dapp.trustlesswork.com → completar perfil (incluye caso de uso) → Settings → API Keys → Testnet → Request API Key. Se muestra una sola vez.
- Límite: 50 solicitudes / 60 s.
- **Decisión**: llamar a la API REST solo desde el servidor (API routes de Next.js). La key vive en `.env.local` como `TRUSTLESS_WORK_API_KEY`, sin prefijo `NEXT_PUBLIC_` (el SDK de React lo sugiere, pero expone la key en el navegador).

## Flujo de firma

1. El endpoint de escritura devuelve `unsignedTransaction` (XDR sin firmar).
2. El rol correspondiente firma el XDR (passphrase de TESTNET).
3. Se envía `POST /helper/send-transaction` con `{ "signedXdr": "..." }`.

## Endpoints multi-release

| Acción | Endpoint | Body | Firma |
|---|---|---|---|
| Desplegar escrow | `POST /deployer/multi-release` | ver abajo | fundación (`signer`) |
| Fondear | `POST /escrow/multi-release/fund-escrow` | `contractId`, `signer`, `amount` (verificar) | donante o fundación |
| Subir evidencia | `POST /escrow/multi-release/change-milestone-status` | `contractId`, `milestoneIndex`, `newStatus`, `newEvidence`, `serviceProvider` | organización |
| Aprobar hito | `POST /escrow/multi-release/approve-milestone` | `contractId`, `milestoneIndex`, `approver` | fundación |
| Liberar fondos del hito | `POST /escrow/multi-release/release-milestone-funds` | `contractId`, `milestoneIndex`, `releaseSigner` | fundación |
| Consultar escrow | `GET /helper/get-escrow-by-contract-ids` | query `contractIds[]`, `isActive`, `validateOnChain` | — |
| Enviar tx firmada | `POST /helper/send-transaction` | `signedXdr` | — |

Otros (no revisados): `/helper/get-escrows-by-signer`, `/helper/get-escrows-by-role`, `/escrow/get-multiple-escrow-balance`, `/helper/set-trustline`, retiro y disputas.

## Body de despliegue (esqueleto armado a partir de las tablas; no es ejemplo oficial)

```json
{
  "signer": "G...FUNDACION",
  "engagementId": "campaign-<id>",
  "title": "Tambores y sonido - Ritmo Reciclado",
  "description": "Campaña Renova",
  "roles": {
    "approver": "G...FUNDACION",
    "serviceProvider": "G...ORG",
    "platformAddress": "G...FUNDACION",
    "releaseSigner": "G...FUNDACION",
    "disputeResolver": "G...FUNDACION"
  },
  "platformFee": 0,
  "milestones": [
    { "description": "Compra de tambores", "amount": 145.11, "receiver": "G...ORG" }
  ],
  "trustline": { "address": "<dirección USDC>", "symbol": "USDC" }
}
```

Notas:
- `receiver` va **por hito**, no en `roles`.
- `amount`: el tipo dice `number`, una tabla dice `string`. Probar contra Swagger.
- `trustline.address`: el ejemplo de la doc sugiere dirección de contrato (`C...`, Stellar Asset Contract de USDC) en lugar del emisor `G...`. Verificar en Swagger.
- `newEvidence` es un string: guardaremos `sha256:<hash>` + URL relativa del archivo.

## USDC testnet

- Emisor: `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`.
- Faucet: https://faucet.circle.com.

## SDK y wallet

- SDK oficial: `@trustless-work/escrow` (hooks de React). No lo usamos: llamamos a la REST desde el servidor para no exponer la key.
- Wallet recomendada por la doc: `@creit.tech/stellar-wallets-kit` (módulos Freighter, Albedo). Alternativa a `@stellar/freighter-api` para el donante.
