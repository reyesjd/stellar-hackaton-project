# U5 · Campañas y evidencia (lado BD/UI)

## Rutas
- `/organizacion/campanas`: lista de campañas de la org demo, estado y meta en COP y USDC (TRM actual).
- `/organizacion/campanas/nueva`: formulario (3 hitos prellenados con el caso Ritmo Reciclado). Sin `sealTxHash` muestra bloqueo con enlace a `/organizacion/cursos`; la Server Action `createCampaign` también lo valida. Valida en servidor: suma de hitos = meta, montos enteros > 0, al menos 1 hito.
- `/organizacion/campanas/[id]`: detalle, estado por hito, botón "Publicar campaña" (draft -> active) y formulario de evidencia por hito `pending`/`rejected`.
- `GET /evidencia/[hash]`: sirve el archivo por sha256 (hex de 64 caracteres; busca el Milestone por `evidenceHash`; lee solo con `basename` dentro de `uploads/`).

## TRM (`src/lib/trm.ts`)
`getTrm()` consulta datos.gov.co (`32sa-8pi3`) con `revalidate: 3600`. Si falla: último valor en memoria; si no hay, 3445.69 con fuente `fallback`. `copToUsdc` usa aritmética entera, 7 decimales, redondeo hacia abajo. Check: `npx tsx scripts/check-trm.ts`.

## Evidencia (`src/lib/evidence.ts`)
`saveEvidence(file)` guarda `uploads/<sha256>-<nombre-saneado>` (máx. 5 MB; PNG/JPEG/WebP/GIF/PDF). `uploads/` está en `.gitignore`. La acción guarda `evidencePath`, `evidenceHash`, `evidenceNote` y pasa el hito a `submitted`.

## Puntos de integración `TODO(escrow)` (`[id]/actions.ts`)
- `publishCampaign`: llamar `createCampaignOnChain(id, org.stellarPublicKey, montosUsdc)` antes de pasar a `active` y guardar el resultado en `escrowContractId`. Falta definir el id numérico on-chain (Campaign.id es cuid).
- `submitEvidence`: llamar `submitEvidenceOnChain(id, order - 1, sha256)` antes de actualizar el hito.
