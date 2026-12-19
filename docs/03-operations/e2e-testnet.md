# Prueba E2E contra testnet (2026-12-19)

Servidor: `next build` + `next start -p 3600`. Cada paso se ejecutó invocando las Server Actions reales de la UI
(protocolo JS de Next con `Next-Action`, mismo que usa el navegador), con cookie `role`. Contrato Soroban desplegado (ESCROW_CONTRACT_ID).
Campaña de la prueba: `cmxuqjkba000fucset4x80f3a` (id on-chain 1797703999386).

| # | Paso | Resultado | Tx |
|---|------|-----------|----|
| 1 | Organización aprueba los 3 cursos (respuestas correctas desde la DB) | OK (3/3 en CourseProgress) | sin tx |
| 2 | Fundación otorga el Sello Renova; `/verificar/<ORG_PUBLIC_KEY>` = "Sello Renova verificado" | OK | [78996d03...](https://stellar.expert/explorer/testnet/tx/78996d03ea4c08b8709d653dafaba504420116d955bd3eb0fbfda1ae634c003a) |
| 3 | Organización crea campaña (1.000.000 COP, 3 hitos) y publica (create_campaign) | OK | [ead5605d...](https://stellar.expert/explorer/testnet/tx/ead5605d539a62e7b95b14eec2f0e316e0be4c4e912b9fca5f76310a260dddc8) |
| 4 | Donante dona 600.000 COP (174.1305805 USDC); certificado muestra el hash | OK | [b896c290...](https://stellar.expert/explorer/testnet/tx/b896c29008d9c02aa8a59792facff0f4ac7681f629fde792f79e285a817c2e6f) |
| 5 | Fundación aporta 400.000 COP (116.0870536 USDC) | OK | [c7aedd27...](https://stellar.expert/explorer/testnet/tx/c7aedd27585f4b923132e6ad8f9bae36d8bbe8717df8fb870256fe1658cdacbb) |
| 6 | Organización sube evidencia PNG al hito 1 (submit_evidence, sha256 6b7fa434...bcd0) | OK | [ec0e855f...](https://stellar.expert/explorer/testnet/tx/ec0e855fb45ee30c0faeab391a449c55dc916da94b65792a31964f038ab11e96) |
| 7a | Fundación aprueba hito 1 | OK | [d9d65ed2...](https://stellar.expert/explorer/testnet/tx/d9d65ed2f401e54b001789fa9d2baed20747ecb2f6a6850b6c48b00bad0303a5) |
| 7b | Fundación libera hito 1 | OK | [47c54429...](https://stellar.expert/explorer/testnet/tx/47c5442918b4b0efaa73a5d96f8229f8be38afae08277a8554bf5be79ba32756) |
| 8 | `/campanas/<id>`: recibido 290.2176341 USDC (1.000.000 COP), liberado 145.1088171 (500.000 COP = hito 1), saldo 145.1088170; sin marca de discrepancia | OK | |
| 9 | On-chain solo hay Address, i128, estado del hito y BytesN<32> (hash). El certificado indica que no se registran datos personales | OK | |
| R | `scripts/reset-demo.ts` (revoca sello y limpia DB/uploads) | OK | [365a7273...](https://stellar.expert/explorer/testnet/tx/365a72730d225f768db80eda2ef11e73a0fa51882090aa0978b7e81caa4c1bd7) (revocación) |

El hash del paso 4 es el que aparece en `/certificado/<id>`. Todas las rutas públicas y de rol respondieron 200.

## Bugs encontrados

Ningún bug de la aplicación. No se modificó código de `src/`. Observaciones sobre cómo ejercitar las acciones:

- **Envío sin JS (curl con `$ACTION_REF_*`) se cuelga.** La acción llega a ejecutarse (se escribe en la DB) pero la respuesta HTML nunca termina, en `next start` y en `next dev`. Es una limitación de ese camino (progressive enhancement con multipart por curl); el navegador usa el protocolo JS, que funciona. Se usó `Next-Action` + multipart.
- Protocolo JS por script: los campos del FormData van con prefijo `_1_<campo>` y el campo `0` (argumentos: `[...bound, "$K1"]`) debe enviarse al final, porque Next decodifica en streaming; si va primero el FormData llega vacío (el quiz salía "1 de 3").
- La campaña no guarda el hash de `create_campaign` en la DB; se recuperó vía Horizon (transacciones de la cuenta de la fundación).
- Lint: 2 warnings preexistentes (`_prev` sin usar) en `fundacion/campanas/[id]/actions.ts` y `organizacion/campanas/[id]/actions.ts`.

## Reinicio para el video

`npx tsx scripts/reset-demo.ts` (o `npm run reset:demo`): revoca el sello on-chain si existe, borra donaciones, hitos, campañas y CourseProgress,
limpia `sealTxHash`/`sealGrantedAt` y vacía `uploads/`. Las campañas on-chain previas quedan en el contrato (ids distintos).
