# Renova — Documentación del proceso (AI-DLC)

Proyecto para el reto **Bloque Solidario · Renova** (QuillaBlocks + Reciclando Sonrisas), sobre Stellar testnet.

Seguimos el **AI-DLC (AI-Driven Development Lifecycle)**: la IA propone y ejecuta, el equipo humano valida en cada punto de control. Tres fases:

| Fase | Objetivo | Carpeta | Estado |
|---|---|---|---|
| Inception | Entender el problema: intención, requisitos, historias, unidades de trabajo, decisiones | [01-inception/](01-inception/) | Aprobado |
| Construction | Por unidad: diseño de dominio, diseño lógico, código y pruebas | [02-construction/](02-construction/) | Completado (U1–U7) |
| Operations | Despliegue de la demo, video y entrega | [03-operations/](03-operations/) | En curso — U8 |

## Índice

- [00-reto/reto-renova.md](00-reto/reto-renova.md) — Resumen del documento oficial del reto.
- [01-inception/intent.md](01-inception/intent.md) — Intención del proyecto.
- [01-inception/requirements.md](01-inception/requirements.md) — Requisitos funcionales y no funcionales.
- [01-inception/user-stories.md](01-inception/user-stories.md) — Historias de usuario por rol.
- [01-inception/units-of-work.md](01-inception/units-of-work.md) — Unidades de trabajo, orden y dependencias.
- [01-inception/decisions.md](01-inception/decisions.md) — Decisiones de arquitectura (ADR) y stack.
- [02-construction/U1-base/design.md](02-construction/U1-base/design.md) — U1 Base técnica.
- [02-construction/U2-cursos/design.md](02-construction/U2-cursos/design.md) — U2 Cursos.
- [02-construction/U3-sello/design.md](02-construction/U3-sello/design.md) — U3 Sello Renova.
- [02-construction/U4-escrow/design.md](02-construction/U4-escrow/design.md) — U4 Escrow en Soroban.
- [02-construction/U5-campanas/design.md](02-construction/U5-campanas/design.md) — U5 Campañas.
- [02-construction/U5-donaciones/design.md](02-construction/U5-donaciones/design.md) — U5 Donaciones.
- [02-construction/U6-hitos/design.md](02-construction/U6-hitos/design.md) — U6 Evidencia y liberación por hitos.
- [02-construction/U7-transparencia/design.md](02-construction/U7-transparencia/design.md) — U7 Transparencia.
- [03-operations/e2e-testnet.md](03-operations/e2e-testnet.md) — Prueba E2E en testnet con hashes.
- [03-operations/guion-video.md](03-operations/guion-video.md) — Guion del video demo.

## Bitácora

| Fecha | Evento |
|---|---|
| 2026-12-19 | Análisis del reto. Aclarado: la capacitación habilita el Sello Renova; los hitos del escrow son del proyecto, no de los cursos. |
| 2026-12-19 | TRM oficial vía datos.gov.co (3.445,69 COP/USD, vigente 19–21 dic). |
| 2026-12-19 | Stack definido (ver decisions.md). Inicio de la fase Inception. |
| 2026-12-19 | Inception aprobado. Inicia Construction con U1 (base técnica): scaffold, Prisma/SQLite, seed, setup de testnet. Ver [U1-base/design.md](02-construction/U1-base/design.md). |
| 2026-12-19 | Cambio a escrow propio en Soroban por falta de API key de Trustless Work (ADR-08). |
| 2026-12-19 | Contrato `renova-escrow` desplegado en testnet (`CBVVFFGP...5PIB`). |
| 2026-12-19 | Prueba E2E en testnet OK; ver [e2e-testnet.md](03-operations/e2e-testnet.md). |

## Puntos de control humano

Antes de pasar de fase, el equipo valida:
1. Fin de Inception: requisitos, historias y unidades aprobados.
2. Cada unidad de Construction: diseño aprobado antes del código; demo funcional antes de cerrar la unidad.
3. Operations: recorrido end-to-end probado antes de grabar el video.
