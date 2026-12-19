# U5 · Donaciones — Diseño

- `/donante`: campañas activas (meta COP y USDC con TRM del día) y estado KYC del Donante Demo (`Donor.kycVerified`).
- `/donante/campanas/[id]`: formulario de donación en COP. La Server Action `donate` valida escrow desplegado, monto > 0 y KYC; convierte con `copToUsdc`; llama `fundCampaign(idOnChain, 'donor', usdc)`; crea `Donation` (donorId, amountCop, amountUsdc, trm, txHash) y redirige al certificado. Si `fundCampaign` falla no se crea `Donation`.
- Aporte de la fundación: misma acción con origen `foundation` (`fundCampaign(..., 'foundation', ...)`, `donorId = null`); formulario visible y acción permitida solo con rol `fundacion` (rol mock, ADR-05). No requiere KYC.
- `/certificado/[donationId]`: certificado imprimible (`window.print`) con id, fecha, campaña, organización, montos COP/USDC, TRM, hash con enlace a stellar.expert (testnet) y alias del donante. Sin datos personales on-chain.
- Publicación (U3/U4): `publishCampaign` usa `Date.now()` como id u64 on-chain, guardado como string en `Campaign.escrowContractId`. `submitEvidence` envía el hash con índice `Milestone.order - 1` (order es base 1) y solo actualiza la BD si la tx on-chain tuvo éxito.
- Sin `ESCROW_CONTRACT_ID` las acciones devuelven "Escrow no desplegado" sin romper la página.
