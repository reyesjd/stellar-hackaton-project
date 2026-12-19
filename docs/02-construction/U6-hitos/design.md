# U6 · Revisión de hitos — Diseño

- `/fundacion/campanas`: campañas `active` con conteo de hitos por revisar y por liberar.
- `/fundacion/campanas/[id]`: por hito `submitted` muestra evidencia (`/evidencia/<hash>`), nota y hash, con Aprobar / Rechazar; por `approved`, Liberar fondos.
- Server Action `review` (`actions.ts`): exige cookie `role=fundacion`, valida el estado del hito, llama `approveMilestone` / `rejectMilestone` / `releaseMilestone` (índice contrato = `Milestone.order - 1`, el order es base 1) y solo si la tx on-chain tiene éxito actualiza la DB (`status`, `approveTxHash`, `releaseTxHash`). Si falla, la DB no cambia y se muestra el error.
- Sin `ESCROW_CONTRACT_ID` o sin lectura on-chain se muestra "Datos on-chain no disponibles" y las acciones devuelven error.
- Glue: columna Sello en `/fundacion`, SealBadge en `/organizacion`, navegación por rol en el layout; Prisma unificado en `db` de `src/lib/courses.ts`.

## Motivo de rechazo
- `Milestone.rejectionReason` (String?, migración `milestone_rejection_reason`, aditiva). Al pulsar Rechazar, la fundación debe escribir el motivo (10–500 caracteres, textarea obligatoria con ejemplos).
- `review("reject")` valida el motivo antes de llamar on-chain y guarda `status=rejected` + `rejectionReason` solo si la tx tuvo éxito. Aprobar y `submitEvidence` ponen `rejectionReason = null`.
- `MilestoneSteps` recibe `reason` y, en estado Rechazado, lo muestra en un recuadro "Motivo del rechazo" (org y fundación). La org ve el botón "Subir evidencia corregida".
