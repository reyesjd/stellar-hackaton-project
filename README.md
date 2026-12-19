# Renova — de la capacitación al financiamiento, con donaciones protegidas en Stellar

Reciclando Sonrisas acompaña a organizaciones comunitarias de base que necesitan fortalecerse y conseguir recursos, pero la fundación no puede canalizar donaciones a quien aún no sabe administrarlas y, como entidad vigilada, debe demostrar que cada peso donado se ejecutó. Caso real: un grupo de niños que bailan mientras recogen residuos necesita tambores y un equipo de sonido por $1.000.000.

Renova lleva a la organización de la capacitación al financiamiento: cursos, Sello Renova verificable, campaña con hitos, donación en pesos protegida en un escrow propio (Soroban) y transparencia pública con evidencia. Todo en Stellar **testnet**. Proyecto para el reto **Bloque Solidario · Renova** (QuillaBlocks + Reciclando Sonrisas).

## Los 5 pasos del reto

| Paso | Qué hace la app | Qué va on-chain |
|---|---|---|
| 1. Fortalecimiento | La organización completa 3 cursos (marketing digital, formulación de proyectos, contabilidad) con quiz. | Nada (progreso en la base de datos). |
| 2. Habilitación | La fundación otorga el Sello Renova; `/verificar/<cuenta>` lo valida públicamente. | Asset `RENOVA` (flags AUTH_REQUIRED, AUTH_REVOCABLE, CLAWBACK) enviado a la cuenta de la organización. |
| 3. Campaña | La organización define meta en COP, presupuesto y hitos (ej. 500.000 + 250.000 + 250.000). | `create_campaign` en el contrato: id, receptor y montos de hitos. |
| 4. Donación protegida | Donante externo o fundación aporta en COP; se convierte con la TRM oficial a USDC y se emite certificado. | `fund`: USDC de testnet queda custodiado por el contrato. Evidencia: `submit_evidence` (hash sha256), `approve`, `release`. |
| 5. Transparencia | Panel público con recibido, liberado, saldo, evidencia y enlaces a cada tx; verificador de hash de archivos. | Se lee directamente del contrato (`get_campaign`) y se contrasta con la base de datos. |

## Por qué blockchain tiene sentido aquí

- **Escrow en contrato propio**: nadie, ni la organización, ni la plataforma, puede mover el dinero; solo se libera un hito aprobado por la fundación y con saldo suficiente.
- **Sello verificable**: cualquiera comprueba la habilitación de una organización sin confiar en la plataforma, y la fundación puede revocarlo.
- **Hashes de evidencia**: se registra el sha256 del archivo; después se puede demostrar que la evidencia no cambió.
- **Transparencia leída del contrato**: los totales del panel salen de la cadena; si difieren de la base de datos se marca la discrepancia.
- **Cero datos personales on-chain**: solo direcciones, montos, estados de hito y hashes. Nombres, documentos y fotos quedan fuera.

## Arquitectura

```mermaid
flowchart LR
  B[Navegador] --> N[Next.js]
  N --> DB[(Prisma / SQLite)]
  N -->|servidor, firma por rol| RPC[Soroban RPC]
  RPC --> C[Contrato renova-escrow]
  C --> SAC[SAC USDC testnet]
  N -->|sello RENOVA| H[Horizon]
  H --> A[Asset RENOVA]
  N -->|TRM| T[datos.gov.co]
```

## Contrato desplegado en testnet

- Id: [`CBVVFFGPU3I6ASRDSTFURWEF43XY3G4UFAG5TCLEIUILT5S2E5YU5PIB`](https://stellar.expert/explorer/testnet/contract/CBVVFFGPU3I6ASRDSTFURWEF43XY3G4UFAG5TCLEIUILT5S2E5YU5PIB)
- Código: [contracts/renova-escrow](contracts/renova-escrow) (Rust, soroban-sdk). Diseño: [docs/02-construction/U4-escrow/design.md](docs/02-construction/U4-escrow/design.md).

| Función | Autoriza | Efecto |
|---|---|---|
| `__constructor(admin, token)` | — | admin = fundación; token = SAC de USDC |
| `create_campaign(id, receiver, milestones)` | admin | Crea la campaña con sus hitos |
| `fund(id, from, amount)` | from | Transfiere USDC de `from` al contrato |
| `submit_evidence(id, index, hash)` | receiver | Guarda solo el hash de la evidencia |
| `approve(id, index)` / `reject(id, index)` | admin | Aprueba o rechaza el hito |
| `release(id, index)` | admin | Con hito aprobado y fondos, transfiere al receptor |
| `get_campaign(id)` | — | Receptor, hitos, recibido y liberado |

## Evidencia del E2E en testnet

Prueba completa del 2026-12-19 con las Server Actions reales. Detalle en [docs/03-operations/e2e-testnet.md](docs/03-operations/e2e-testnet.md).

| Paso | Tx |
|---|---|
| Sello Renova otorgado | [78996d03...](https://stellar.expert/explorer/testnet/tx/78996d03ea4c08b8709d653dafaba504420116d955bd3eb0fbfda1ae634c003a) |
| Campaña creada (1.000.000 COP, 3 hitos) | [ead5605d...](https://stellar.expert/explorer/testnet/tx/ead5605d539a62e7b95b14eec2f0e316e0be4c4e912b9fca5f76310a260dddc8) |
| Donación de 600.000 COP (174,1305805 USDC) | [b896c290...](https://stellar.expert/explorer/testnet/tx/b896c29008d9c02aa8a59792facff0f4ac7681f629fde792f79e285a817c2e6f) |
| Aporte de la fundación 400.000 COP (116,0870536 USDC) | [c7aedd27...](https://stellar.expert/explorer/testnet/tx/c7aedd27585f4b923132e6ad8f9bae36d8bbe8717df8fb870256fe1658cdacbb) |
| Evidencia hito 1 (sha256 `6b7fa434...bcd0`) | [ec0e855f...](https://stellar.expert/explorer/testnet/tx/ec0e855fb45ee30c0faeab391a449c55dc916da94b65792a31964f038ab11e96) |
| Aprobación hito 1 | [d9d65ed2...](https://stellar.expert/explorer/testnet/tx/d9d65ed2f401e54b001789fa9d2baed20747ecb2f6a6850b6c48b00bad0303a5) |
| Liberación hito 1 (500.000 COP) | [47c54429...](https://stellar.expert/explorer/testnet/tx/47c5442918b4b0efaa73a5d96f8229f8be38afae08277a8554bf5be79ba32756) |
| Revocación del sello (reinicio de demo) | [365a7273...](https://stellar.expert/explorer/testnet/tx/365a72730d225f768db80eda2ef11e73a0fa51882090aa0978b7e81caa4c1bd7) |

Resultado: recibido 290,2176341 USDC (1.000.000 COP), liberado 145,1088171 USDC (500.000 COP), saldo 145,1088170 USDC, sin discrepancias.

## Cómo correrlo

Requisitos: Node.js 20.12 o superior e internet (friendbot y Horizon de testnet). Rust con el target `wasm32v1-none` (`rustup target add wasm32v1-none`) solo si quieres recompilar y redesplegar el contrato.

```bash
npm install
cp .env.example .env.local
npm run setup:testnet            # crea y fondea cuentas, flags y trustlines; completa .env.local
npx tsx scripts/get-usdc.ts      # USDC de testnet para donante y fundación (vía DEX)

# opcional: recompilar y desplegar tu propio contrato
cd contracts/renova-escrow && cargo build --target wasm32v1-none --release && cd ../..
npx tsx scripts/deploy-escrow.ts

npm run db:migrate
npm run db:seed
npm run dev                      # http://localhost:3000
```

`npm run reset:demo` reinicia la demo: revoca el sello on-chain, borra campañas, donaciones y progreso, y vacía `uploads/`.

## Recorrido de demo por rol

El selector de rol está en el encabezado.

| Rol | Rutas | Qué hacer |
|---|---|---|
| Organización | `/organizacion`, `/organizacion/cursos`, `/organizacion/campanas/nueva`, `/organizacion/campanas/<id>` | Aprobar los 3 cursos, crear y publicar la campaña, subir evidencia por hito. |
| Fundación | `/fundacion/sello`, `/fundacion/campanas`, `/fundacion/campanas/<id>` | Otorgar el Sello, aportar a una campaña, aprobar y liberar hitos. |
| Donante | `/donante`, `/donante/campanas/<id>`, `/certificado/<donationId>` | Donar en COP y descargar el certificado con el hash de la tx. |
| Público | `/organizaciones`, `/organizaciones/<id>`, `/verificar/<cuentaOrg>`, `/campanas/<id>` | Ver perfil de impacto, verificar el sello y el panel de transparencia con verificador de hash. |

## Decisiones y límites

- **Autenticación simulada**: selector de rol sin login real (ADR-05).
- **KYC/AML simulado**: marca "verificado por la fundación"; el reto permite asumirlo como paso previo.
- **Firma en servidor**: las transacciones se firman en el servidor con cuentas de testnet por rol. En producción cada actor firmaría con su wallet.
- **TRM**: oficial de la Superfinanciera vía datos.gov.co (caché de 1 hora, respaldo al último valor); se guarda con cada donación. El USDC es de testnet.
- **Contrato propio en lugar de Trustless Work**: la API key no estaba disponible (401). Trustless Work queda como alternativa documentada en [research-trustless-work.md](docs/01-inception/research-trustless-work.md). Ver ADR-08 en [decisions.md](docs/01-inception/decisions.md).
- El contrato no ha sido auditado.
- La campaña no guarda en la base de datos el hash de `create_campaign` (observación del E2E).

## Documentación del proceso

Desarrollado con AI-DLC (la IA propone y ejecuta, el equipo valida en cada punto de control): [docs/README.md](docs/README.md).

## Equipo

Jesús Reyes
