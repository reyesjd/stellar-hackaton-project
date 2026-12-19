# Requisitos

## Funcionales

### RF1 — Fortalecimiento (plataforma de cursos)
- RF1.1 Catálogo con 3 módulos: marketing digital, formulación de proyectos, contabilidad.
- RF1.2 Cada módulo tiene lecciones (texto y/o video embebido) y un quiz corto.
- RF1.3 Se registra el progreso por organización; un módulo queda aprobado al pasar su quiz.
- RF1.4 La fundación ve el avance de cada organización.

### RF2 — Habilitación (Sello Renova)
- RF2.1 Al aprobar los 3 módulos, la fundación puede otorgar el Sello Renova.
- RF2.2 El sello es una credencial on-chain verificable públicamente, no transferible y revocable por la fundación.
- RF2.3 Solo organizaciones con sello pueden crear campañas.

### RF3 — Campaña
- RF3.1 La organización registra: título, descripción, meta, presupuesto, entregables e hitos de pago.
- RF3.2 La suma de los hitos es igual a la meta.
- RF3.3 Al publicar, se despliega un escrow multi-release con un hito por cada pago.

### RF4 — Donación protegida
- RF4.1 El donante debe estar marcado como verificado por la fundación (KYC/AML simulado).
- RF4.2 La donación se ingresa en COP y se convierte a USDC con la TRM oficial del día.
- RF4.3 Los fondos van directamente al escrow de la campaña.
- RF4.4 La fundación también puede aportar.
- RF4.5 Se emite un certificado de donación de la fundación con: monto COP, monto USDC, TRM usada, fecha y hash de la transacción.

### RF5 — Hitos y liberación
- RF5.1 La organización sube evidencia por hito (archivo + descripción).
- RF5.2 Se calcula el `sha256` del archivo y se registra en el hito del escrow.
- RF5.3 La fundación aprueba o rechaza la evidencia.
- RF5.4 Al aprobar, se liberan los fondos del hito a la organización.

### RF6 — Transparencia
- RF6.1 Perfil público por organización: sello, cursos completados, campañas.
- RF6.2 Por campaña: total recibido, total liberado, saldo en escrow, estado de cada hito, evidencia y enlaces a las transacciones en el explorador.
- RF6.3 Cualquier persona puede verificar el hash de una evidencia contra el archivo.

### RF7 — TRM
- RF7.1 La TRM se obtiene de datos.gov.co (dataset `32sa-8pi3`), se cachea 1 hora y usa el último valor si falla.
- RF7.2 Cada donación guarda la TRM usada.

## No funcionales

- RNF1 **Privacidad**: on-chain solo direcciones, montos, hashes y títulos genéricos. Ningún dato personal de donantes, beneficiarios ni niños.
- RNF2 **Red**: solo Stellar testnet.
- RNF3 **Secretos**: claves y API keys solo en `.env` (fuera del repositorio); `.env.example` sin valores.
- RNF4 **Verificabilidad**: todo movimiento de fondos y el sello deben poder comprobarse en un explorador público (stellar.expert).
- RNF5 **Usabilidad**: interfaz en español, montos en COP visibles, flujo demostrable en menos de 5 minutos de video.
- RNF6 **Ejecución local**: el proyecto debe correr con `npm install` + `npm run dev` y un script de setup de testnet.

## Restricciones

- Entrega: domingo 20 de diciembre de 2026, 11:59 p.m.
- Escrow con Trustless Work (ver [decisions.md](decisions.md)).
