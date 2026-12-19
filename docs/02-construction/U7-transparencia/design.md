# U7 · Transparencia — Diseño

- `/organizaciones` y `/organizaciones/[id]`: perfil público (descripción, Sello Renova + `/verificar/<pk>`, cursos x/3, campañas con barra de hitos liberados).
- `/campanas/[id]` (pública, no muestra borradores): recibido / liberado / saldo leídos on-chain con `getCampaignOnChain` (fuente de verdad), en USDC y COP (TRM `src/lib/trm.ts`). Donaciones solo con alias, "Donante anónimo" o "Fundación"; hitos con estado, hash, evidencia y txs en stellar.expert. Si on-chain y DB difieren se muestra el on-chain con una marca. Sin contrato o con error de lectura: datos de DB y aviso "Datos on-chain no disponibles".
- `readChain` (`src/app/campanas/onchain.ts`): devuelve null ante cualquier fallo.
- HU-13: `EvidenceVerifier` (cliente) calcula SHA-256 con `crypto.subtle.digest` y compara con el hash del hito elegido; el archivo no se sube.
- Privacidad: ningún dato personal; on-chain solo montos y hashes.
