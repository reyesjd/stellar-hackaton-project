# U3 · Habilitación — Sello Renova — Diseño

## Transacciones (firma FOUNDATION, solo servidor en `src/lib/seal.ts`)

- **Otorgar**: una transacción con `setTrustLineFlags(authorized=true)` sobre la trustline RENOVA de la org + `payment` de 1 RENOVA. Si la org ya tiene el sello, no reenvía (devuelve `null`).
- **Revocar**: `clawback` del saldo RENOVA + `setTrustLineFlags(authorized=false)`, en una transacción.
- Flags del emisor (ya activos): `AUTH_REQUIRED`, `AUTH_REVOCABLE`, `AUTH_CLAWBACK_ENABLED`. Sin ellos no se podría autorizar, revocar ni recuperar el asset.

## Verificación pública

`hasSeal(pk)` consulta Horizon: trustline RENOVA (emisor FOUNDATION) autorizada y saldo >= 1. La ruta `/verificar/[publicKey]` la ejecuta en vivo en cada visita y no muestra datos personales; enlaza a stellar.expert.

## Regla de negocio

La Server Action `otorgarSello` (`src/app/fundacion/sello/actions.ts`) exige rol `fundacion` y que la org tenga `CourseProgress.passed=true` en todos los cursos (3). Guarda `sealTxHash` y `sealGrantedAt`; revocar los limpia.

## Notas

- El rol es una cookie mock (ADR-05): la validación de rol no es seguridad real.
- `src/app/fundacion/sello/db.ts` crea un PrismaClient propio porque no existe `src/lib/db.ts`; unificar si otra unidad lo crea.
- Prueba real: `npx tsx scripts/test-seal.ts` (otorga, verifica, revoca, verifica, repite y deja la org sin sello).
