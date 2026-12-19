# Reto Renova · Bloque Solidario — Resumen

Fuente: documento oficial "Reto Renova - Bloque Solidario" (QuillaBlocks + Reciclando Sonrisas).

## Logística

- Fecha: sábado 19 de diciembre de 2026, 9:00 a.m. – 2:00 p.m., IDITEK (Barranquilla).
- Demos preliminares: 1:00 p.m. del sábado (no tienen que estar terminadas).
- **Entrega final: domingo 20 de diciembre, 11:59 p.m. — repositorio + video demo.**
- Ganadores: lunes 21 de diciembre. Premios: 75 / 45 / 30 USD.
- Meta colectiva: 130 commits entre todos los equipos desbloquea una donación para Reciclando Sonrisas.

## Contexto

Reciclando Sonrisas (10 años en el Atlántico) acompaña con su programa **Renova** a organizaciones comunitarias de base (grupos de barrio, colectivos ambientales, ecoturismo, artesanías) que muchas veces solo tienen Cámara de Comercio y RUT.

Necesitan **fortalecerse** y **conseguir recursos**. La fundación no puede canalizar donaciones a una organización que aún no sabe administrarlas y, como entidad vigilada, debe demostrar que cada peso donado se ejecutó.

## Reto

Construir sobre Stellar el sistema que lleve a una organización comunitaria **de la capacitación al financiamiento de sus iniciativas**, con cada donación protegida y verificable.

Caso real: un grupo de niños que bailan mientras recogen residuos necesita tambores y un equipo de sonido por $1.000.000. ¿Cómo llegan a recibir el apoyo y cómo sabe el donante que se usó para eso?

## Recorrido obligatorio

1. **Fortalecimiento** — la organización completa los módulos de Renova: marketing digital, formulación de proyectos y contabilidad.
2. **Habilitación** — al terminar, la fundación otorga el **Sello Renova** y la habilita para pedir fondos. La representación la decide el equipo.
3. **Campaña** — la organización carga su proyecto: meta, presupuesto, entregables e hitos de pago (ej. $500.000 + $250.000 + $250.000).
4. **Donación protegida** — aportes en escrow, liberados por hitos cuando la organización sube evidencia y la fundación la aprueba. Aportan la fundación o donantes externos. Todo pasa por la fundación, que emite los certificados de donación.
5. **Transparencia** — donante y fundación ven en todo momento cuánto entró, cuánto se liberó y con qué evidencia.

## Foco blockchain

Donaciones con escrow en Stellar, mediante:
- **Trustless Work** (infraestructura de escrows lista), o
- **Contrato propio en Soroban** (Rust).

## Ideas opcionales

- Sello Renova como credencial verificable on-chain.
- Donaciones desde cualquier país en dólares digitales convertidos a pesos.
- IA para revisar evidencia o ayudar a formular la campaña.
- Perfil público de impacto por organización.

## Reglas

- Ningún dato personal en la blockchain (donantes, beneficiarios, y menos niños).
- La verificación de donantes (prevención de lavado de activos) la hace la fundación; se puede asumir como paso previo.
- Todo en testnet de Stellar.
- Equipos de 1 a 4 personas.

## Criterios de evaluación

1. Que resuelva el problema real de la fundación.
2. Que blockchain tenga un uso con sentido, no decorativo.
3. Qué tan completo y funcional quedó el recorrido.
4. Creatividad y experiencia de uso.
5. Claridad del demo en video.

## Recursos

- Stellar: developers.stellar.org
- Trustless Work: docs.trustlesswork.com
- Stellar Laboratory: lab.stellar.org
- Wallet Varial (antes Freighter): varialwallet.com
