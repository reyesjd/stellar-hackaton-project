# Decisiones de arquitectura (ADR)

## Stack

| Capa | Elección | Motivo |
|---|---|---|
| App | Next.js (App Router) + TypeScript | Front y API routes en un solo proyecto |
| UI | Tailwind CSS | Rápido, sin librería de componentes |
| DB | SQLite + Prisma | Cero infraestructura; schema y seed rápidos |
| Archivos de evidencia | Carpeta `uploads/` local + `sha256` (`node:crypto`) | Solo el hash va on-chain |
| Escrow | Trustless Work API REST (multi-release) vía `fetch` | Escrow con hitos listo para usar |
| Stellar | `@stellar/stellar-sdk` | Sello, cuentas, lectura de saldos y transacciones |
| Wallet | Varial (antes Freighter) con `@stellar/freighter-api` | Firma del donante en el navegador |
| IA (opcional) | Claude API | Revisión de evidencia frente al entregable |

---

## ADR-01 · Escrow con Trustless Work — Reemplazado por ADR-08
- **Decisión**: usar el escrow multi-release de Trustless Work, un hito por pago.
- **Alternativa**: contrato propio en Soroban (Rust).
- **Motivo**: el tiempo es corto; permite enfocarse en el recorrido completo, que es un criterio de evaluación.
- **Roles en el escrow**: fundación = approver, release signer, dispute resolver y plataforma; organización = service provider y `receiver` de cada hito (en multi-release, `receiver` va por hito).
- **Integración**: API REST llamada solo desde el servidor; la API key nunca llega al navegador. Detalle de endpoints en [research-trustless-work.md](research-trustless-work.md).

## ADR-02 · Sello Renova como asset Stellar
- **Decisión**: asset `RENOVA` emitido por la cuenta de la fundación con flags `AUTH_REQUIRED`, `AUTH_REVOCABLE` y `AUTH_CLAWBACK_ENABLED`. La organización agrega la trustline, la fundación la autoriza y le envía 1 RENOVA.
- **Motivo**: es verificable públicamente, no se puede transferir sin autorización de la fundación y la fundación puede revocarlo. No requiere contrato.
- **Alternativa**: token o credencial en Soroban (descartado por tiempo).

## ADR-03 · Moneda: USDC con conversión por TRM
- **Decisión**: el escrow maneja USDC de testnet; la interfaz muestra COP usando la TRM oficial.
- **Fuente**: `https://www.datos.gov.co/resource/32sa-8pi3.json?$order=vigenciadesde DESC&$limit=1` (Superfinanciera; público, sin API key).
- **Reglas**: cache de 1 hora, último valor como respaldo, TRM guardada en cada donación.
- **Referencia**: TRM del 19 al 21 de diciembre de 2026 = 3.445,69 COP/USD. Meta de 1.000.000 COP ≈ 290,22 USDC.

## ADR-04 · Privacidad: datos personales fuera de la cadena
- **Decisión**: on-chain solo direcciones, montos, hashes `sha256` y títulos genéricos. Nombres, documentos y fotos quedan en la base de datos local.
- **Motivo**: regla del reto; protección de niños beneficiarios.

## ADR-05 · Autenticación simulada
- **Decisión**: selector de rol (Fundación / Organización / Donante) sin login real. KYC/AML como marca de "verificado por la fundación".
- **Motivo**: el reto permite asumir la verificación como paso previo; el foco es el flujo.

## ADR-06 · Firmas de transacciones
- **Decisión**: la fundación firma en el servidor con su clave de testnet guardada en `.env`; el donante firma con su wallet.
- **Respaldo**: si la wallet falla en el demo, el donante también firma en el servidor con una cuenta de testnet.

## ADR-07 · Capacitación habilita, no paga
- **Decisión**: completar los cursos otorga el Sello Renova, que habilita crear campañas. Los hitos del escrow son entregables del proyecto (compras, evidencia), no de los cursos.
- **Motivo**: así lo define el documento del reto (pasos 1–2 antes de 3–5).

## ADR-08 · Escrow propio en Soroban (reemplaza ADR-01)
- **Decisión**: contrato propio `contracts/renova-escrow` (Rust, Soroban), un solo contrato multi-campaña, con USDC (SAC de testnet).
- **Motivo**: la API key de Trustless Work no está disponible (la API responde 401). Un contrato propio es la opción 2 del reto ("escriban el contrato inteligente del escrow en Rust y conéctenlo a su aplicación") y da más sentido a la blockchain.
- **Alternativa documentada**: Trustless Work, ver [research-trustless-work.md](research-trustless-work.md).
- **Integración**: `src/lib/escrow.ts` (solo servidor) firma con la clave del rol y envía por Soroban RPC. Detalle en [U4-escrow/design.md](../02-construction/U4-escrow/design.md).
