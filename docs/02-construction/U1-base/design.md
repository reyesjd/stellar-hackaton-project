# U1 · Base técnica — Diseño

## Modelo de datos

```mermaid
erDiagram
  Organization ||--o{ CourseProgress : tiene
  Course ||--o{ CourseProgress : registra
  Course ||--o{ Lesson : contiene
  Course ||--o{ QuizQuestion : evalua
  Organization ||--o{ Campaign : crea
  Campaign ||--o{ Milestone : tiene
  Campaign ||--o{ Donation : recibe
  Donor |o--o{ Donation : aporta
  Organization { string name string stellarPublicKey string sealTxHash datetime sealGrantedAt }
  Course { string slug int order }
  Campaign { int goalCop string escrowContractId string status }
  Milestone { int order int amountCop string status string evidenceHash string approveTxHash string releaseTxHash }
  Donation { int amountCop string amountUsdc float trm string txHash }
  Donor { string alias bool kycVerified string stellarPublicKey }
```

Convenciones: montos COP como `Int`; USDC como `String` decimal (SQLite no tiene Decimal); `status` como `String` con valores documentados en el schema; `QuizQuestion.options` es un JSON string. `Donation.donorId` nulo indica aporte de la fundación. En la base solo hay alias genéricos y nada de esto va on-chain (ADR-04).

## Cuentas testnet

| Cuenta | Rol |
|---|---|
| FOUNDATION | Emisora del asset RENOVA (flags `AUTH_REQUIRED`, `AUTH_REVOCABLE`, `AUTH_CLAWBACK_ENABLED`) y firmante de la fundación |
| ORG | Organización "Ritmo Reciclado": trustline a USDC y a RENOVA |
| DONOR | Donante demo: trustline a USDC |

La autorización de la trustline RENOVA y el envío del sello se hacen en U3.

## Setup

```bash
npm run setup:testnet
```

Genera las claves (o reutiliza las de `.env.local`), fondea con friendbot, activa los flags y crea las trustlines. Es idempotente. Escribe las claves en `.env.local` (ignorado por git) e imprime solo las públicas con enlace a stellar.expert. Luego `npm run db:seed` toma `ORG_PUBLIC_KEY` y `DONOR_PUBLIC_KEY`.

El USDC de testnet se pide en https://faucet.circle.com.

## Decisiones de implementación

- Next.js 16 con `src/`, App Router y Tailwind 4. Se quitaron `cacheComponents` y `partialPrefetching` de `next.config.ts` (venían activos en el scaffold): con ellos, leer la cookie `role` en el layout obliga a envolver todo en Suspense y la app es dinámica por naturaleza.
- Prisma 6 (no 7/8): la 7 exige adaptador de driver extra para SQLite, fuera de las dependencias acordadas.
- Rol mock: cookie `role` escrita desde el cliente; `getRole()` en `src/lib/role.ts` la lee en el servidor (por defecto `donante`).
- Emisor USDC por defecto: el de Circle en testnet; **pendiente verificar** contra la documentación de Trustless Work. Configurable con `USDC_ISSUER`.
- El seed carga `.env.local` con `process.loadEnvFile` y reemplaza lecciones y preguntas de cada curso en cada corrida.
- Los ids de Prisma son `cuid`; la clave pública de la organización queda `""` si no hay `ORG_PUBLIC_KEY`.
